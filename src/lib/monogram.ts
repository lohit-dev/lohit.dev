// Two-letter codes for each tool, and the small pixel letters the chips line up into.
export const codes: Record<string, string> = {
  Go: 'GO',
  Rust: 'RS',
  TypeScript: 'TS',
  JavaScript: 'JS',
  SQL: 'SQ',
  MCP: 'MC',
  Swagger: 'SW',
  'Node.js': 'NO',
  Express: 'EX',
  WebSockets: 'WS',
  'REST APIs': 'RA',
  PostgreSQL: 'PG',
  MySQL: 'MY',
  MongoDB: 'MG',
  Redis: 'RD',
  Docker: 'DK',
  'Docker Compose': 'DC',
  Make: 'MK',
  AWS: 'AW',
  Gitea: 'GT',
  React: 'RE',
  'Next.js': 'NX',
  Tailwind: 'TW',
  'React Native': 'RN',
  Expo: 'XP',
};

// Each letter is five rows of three squares.
const font: Record<string, string[]> = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  C: ['###', '#..', '#..', '#..', '###'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  G: ['###', '#..', '#.#', '#.#', '###'],
  J: ['..#', '..#', '..#', '#.#', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
  M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  P: ['###', '#.#', '###', '#..', '#..'],
  Q: ['###', '#.#', '#.#', '###', '..#'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['###', '#..', '###', '..#', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  W: ['#.#', '#.#', '###', '###', '#.#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
};

// The places of the squares that spell a two letter code, counted from the middle.
export function squares(code: string) {
  const places: { x: number; y: number }[] = [];
  for (let letter = 0; letter < code.length; letter++) {
    const rows = font[code[letter]];
    for (let y = 0; y < rows.length; y++) {
      for (let x = 0; x < 3; x++) {
        // Each letter is 3 wide with a gap of 1 after it.
        if (rows[y][x] === '#') places.push({ x: letter * 4 + x - 3, y: y - 2 });
      }
    }
  }
  return places;
}
