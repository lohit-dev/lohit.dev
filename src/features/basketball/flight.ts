import { step, STEP, type Ball, type Court, type Hit } from './physics';

// How the throw has gone so far.
export type Shot = { scored: boolean; clean: boolean; banked: boolean };

type Listener = {
  // Every frame, with how far the ball has moved and turned since the last one.
  move: (dx: number, dy: number, degrees: number) => void;
  // When the ball goes in, or runs into something hard enough to hear.
  hit: (kind: Hit, force: number, shot: Shot) => void;
  // When the throw is over.
  end: (shot: Shot) => void;
};

// Animates a thrown ball. Returns a function that stops it.
export function fly(ball: Ball, court: () => Court, on: Listener) {
  const shot: Shot = { scored: false, clean: true, banked: false };
  let last = performance.now();
  // Time waiting to be simulated, and time simulated so far, both in seconds.
  let owed = 0;
  let age = 0;
  let bounces = 0;
  let frame = 0;
  let shown = { x: ball.x, y: ball.y };

  function note(kind: Hit, force: number) {
    if (kind === 'basket') shot.scored = true;
    else if (force < 90) return;
    if (kind === 'rim' || kind === 'board') shot.clean = false;
    if (kind === 'board') shot.banked = true;
    if (kind === 'floor') bounces += 1;
    on.hit(kind, force, shot);
  }

  function tick(now: number) {
    owed = Math.min(0.05, owed + (now - last) / 1000);
    last = now;
    // Read the hoop every frame, so scrolling mid-shot keeps the rim where it is drawn.
    const ring = court();
    let turned = 0;
    // Small fixed steps, so a fast ball can't pass through the rim on a slow frame.
    while (owed >= STEP) {
      for (const [kind, force] of step(ball, ring, shot.scored)) note(kind, force);
      turned += (ball.vx / ball.r) * STEP * (180 / Math.PI);
      owed -= STEP;
      age += STEP;
    }
    on.move(ball.x - shown.x, ball.y - shown.y, turned);
    shown = { x: ball.x, y: ball.y };
    if (age < 3.5 && bounces < 3) frame = requestAnimationFrame(tick);
    else on.end(shot);
  }

  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
