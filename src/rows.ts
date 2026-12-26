// Splits chips into rows that narrow towards the bottom, like a funnel, and never leaves one on its own.
export function funnel(widths: number[], room: number, gap: number) {
  const count = widths.length;
  const wide = (from: number, to: number) => widths.slice(from, to).reduce((sum, w) => sum + w + gap, -gap);
  let fewest = 1, used = -gap;
  for (const w of widths) {
    if (used + w + gap > room) { fewest += 1; used = -gap; }
    used += w + gap;
  }

  for (let rows = fewest; rows <= count / 2; rows++) {
    const total = wide(0, count) - gap * (rows - 1);
    // Ideal widths step down evenly, the last about half the first.
    const target = Array.from({ length: rows }, (_, i) => (total / rows) * (1.33 - (0.66 * i) / Math.max(1, rows - 1)));
    const seen = new Map<string, [number, number[]]>();
    function best(from: number, row: number, limit: number): [number, number[]] {
      if (row === rows) return [from === count ? 0 : Infinity, []];
      const key = from + ',' + row + ',' + limit;
      const known = seen.get(key);
      if (known) return known;
      let found: [number, number[]] = [Infinity, []];
      for (let to = from + 2; to <= count; to++) {
        const width = wide(from, to);
        if (width > Math.min(room, limit)) break;
        const [cost, rest] = best(to, row + 1, width);
        const sum = cost + (width - target[row]) ** 2;
        if (sum < found[0]) found = [sum, [to - from, ...rest]];
      }
      seen.set(key, found);
      return found;
    }
    const [cost, sizes] = best(0, 0, room);
    if (cost < Infinity) return sizes;
  }
  return [count];
}
