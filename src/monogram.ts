// Two-letter codes for each tool, and the small pixel letters the chips line up into.
export const codes: Record<string, string> = {
  Go: 'GO', Rust: 'RS', TypeScript: 'TS', JavaScript: 'JS', SQL: 'SQ', MCP: 'MC', Swagger: 'SW', 'Node.js': 'NO', Express: 'EX', WebSockets: 'WS',
  'REST APIs': 'RA', PostgreSQL: 'PG', MySQL: 'MY', MongoDB: 'MG', Redis: 'RD', Docker: 'DK', 'Docker Compose': 'DC', Make: 'MK', AWS: 'AW', Gitea: 'GT',
  React: 'RE', 'Next.js': 'NX', Tailwind: 'TW', 'React Native': 'RN', Expo: 'XP',
};

// Each letter is five rows of three; a row is the three squares read as a binary number.
const font: Record<string, number[]> = {
  A: [2, 5, 7, 5, 5], C: [7, 4, 4, 4, 7], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], G: [7, 4, 5, 5, 7], J: [1, 1, 1, 5, 7],
  K: [5, 5, 6, 5, 5], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [7, 5, 5, 5, 7], P: [7, 5, 7, 4, 4], Q: [7, 5, 5, 7, 1],
  R: [6, 5, 6, 5, 5], S: [7, 4, 7, 1, 7], T: [7, 2, 2, 2, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2],
};

// Grid places for a code, measured in squares from the middle.
export function squares(code: string) {
  const points: { x: number; y: number }[] = [];
  [...code].forEach((letter, i) => font[letter].forEach((bits, row) => {
    for (let column = 0; column < 3; column++) if (bits & (4 >> column)) points.push({ x: i * 4 + column - 3, y: row - 2 });
  }));
  return points;
}
