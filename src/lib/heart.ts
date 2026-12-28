// A heart on a small grid. # is a square that a chip goes to.
// o is also part of the heart, but there are two fewer chips than squares, so blank squares fill those.
const rows = ['.##.##.', '#####o#', '#####o#', '.#####.', '..###..', '...#...'];

// The places of one kind of square, counted from the middle of the grid.
function placesOf(mark: string) {
  const places: { x: number; y: number }[] = [];
  for (let y = 0; y < rows.length; y++) {
    for (let x = 0; x < rows[y].length; x++) {
      if (rows[y][x] === mark) places.push({ x: x - 3, y: y - 2.5 });
    }
  }
  return places;
}

export const heartCells = placesOf('#');
export const extraCells = placesOf('o');
