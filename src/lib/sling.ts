export type Point = { x: number; y: number };

export const REACH = 170;
const POWER = 10;

// The throw is the pull, reversed: like a slingshot, and capped so it can't leave the planet.
export function launch(pull: Point) {
  const length = Math.hypot(pull.x, pull.y),
    scale = Math.min(1, REACH / (length || 1)) * POWER;
  return { x: -pull.x * scale, y: -pull.y * scale };
}
