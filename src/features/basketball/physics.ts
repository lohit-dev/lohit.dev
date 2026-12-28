// The ball's physics, kept apart from the page so it can be checked on its own.
export const GRAVITY = 1900;
export const STEP = 1 / 240;

export type Ball = { x: number; y: number; vx: number; vy: number; r: number };
// Positions of the rim and board on screen: the hoop is seen from the side, board on the right.
export type Court = {
  width: number;
  floor: number;
  rimLeft: number;
  rimY: number;
  boardX: number;
  boardTop: number;
  boardBottom: number;
};
export type Hit = 'rim' | 'board' | 'floor' | 'wall' | 'basket';

// Push the ball out of a point it has run into, and reflect the part of its speed aimed at it.
function collide(ball: Ball, px: number, py: number, thickness: number, bounce: number) {
  const dx = ball.x - px,
    dy = ball.y - py,
    d = Math.hypot(dx, dy),
    reach = ball.r + thickness;
  if (d >= reach || d === 0) return 0;
  const nx = dx / d,
    ny = dy / d,
    into = ball.vx * nx + ball.vy * ny;
  ball.x = px + nx * reach;
  ball.y = py + ny * reach;
  if (into >= 0) return 0;
  ball.vx -= (1 + bounce) * into * nx;
  ball.vy -= (1 + bounce) * into * ny;
  return -into;
}

export function step(ball: Ball, court: Court, scored: boolean) {
  const hits: [Hit, number][] = [];
  const before = ball.y;
  ball.x += ball.vx * STEP;
  ball.y += ball.vy * STEP + (GRAVITY * STEP * STEP) / 2;
  ball.vy += GRAVITY * STEP;

  // A basket is the centre dropping through the ring from above.
  if (!scored && before < court.rimY && ball.y >= court.rimY && ball.x > court.rimLeft && ball.x < court.boardX) {
    hits.push(['basket', ball.vy]);
    ball.vx *= 0.25;
  }
  const rim = collide(ball, court.rimLeft, court.rimY, 3, 0.62);
  if (rim) hits.push(['rim', rim]);
  const board = collide(ball, court.boardX, Math.min(court.boardBottom, Math.max(court.boardTop, ball.y)), 3, 0.72);
  if (board) hits.push(['board', board]);

  if ((ball.x - ball.r < 0 && ball.vx < 0) || (ball.x + ball.r > court.width && ball.vx > 0)) {
    hits.push(['wall', Math.abs(ball.vx)]);
    ball.vx *= -0.7;
  }
  if (ball.y + ball.r > court.floor && ball.vy > 0) {
    hits.push(['floor', ball.vy]);
    ball.y = court.floor - ball.r;
    ball.vy *= -0.62;
    ball.vx *= 0.82;
  }
  return hits;
}

// Where the hoop hangs, as distances from the hero's top right corner.
export type Spot = { right: number; top: number };

// A new place for the next go, far enough from the last one that the move can be seen.
export function nextSpot(from: Spot, width: number): Spot {
  let to = from;
  for (let tries = 0; tries < 8 && Math.hypot(to.right - from.right, to.top - from.top) < 40; tries++)
    to = { right: 4 + Math.random() * Math.min(150, width * 0.18), top: 4 + Math.random() * 36 };
  return to;
}

// Read off the drawing itself, so the physics matches what is on screen.
export function courtAround(hoop: HTMLElement): Court {
  const net = hoop.querySelector('svg')!.getBoundingClientRect();
  return {
    width: document.documentElement.clientWidth,
    floor: innerHeight - 6,
    rimLeft: net.left + 8,
    rimY: net.top + 46,
    boardX: net.left + 96,
    boardTop: net.top - 10,
    boardBottom: net.top + 56,
  };
}
