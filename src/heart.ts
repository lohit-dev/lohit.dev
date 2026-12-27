// A solid heart on a small grid. x and y are counted in squares from the middle.
const rows = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const cells = rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [{ x: x - 3, y: y - 2.5 }] : [])));
const spare = [9, 16];

export const heartCells = cells.filter((_, i) => !spare.includes(i));
export const extraCells = spare.map((i) => cells[i]);
