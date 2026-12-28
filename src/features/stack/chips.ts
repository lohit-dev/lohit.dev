// How the stack's chips move. Each chip has a place in the layout (its home), and x and y say
// how far it has moved from there. vx and vy are its speed.
export type Point = { x: number; y: number };
export type Chip = { node: HTMLElement; x: number; y: number; vx: number; vy: number };

// The middle of a chip's home.
function home(chip: Chip) {
  return {
    x: chip.node.offsetLeft + chip.node.offsetWidth / 2,
    y: chip.node.offsetTop + chip.node.offsetHeight / 2,
  };
}

// The chip whose home is under the pointer. Using the home, not where the chip is now,
// means reaching for a chip always brings it back under the cursor.
export function chipAt(chips: Chip[], pointer: Point) {
  for (const chip of chips) {
    const middle = home(chip);
    const insideX = Math.abs(pointer.x - middle.x) <= chip.node.offsetWidth / 2 + 5;
    const insideY = Math.abs(pointer.y - middle.y) <= chip.node.offsetHeight / 2 + 5;
    if (insideX && insideY) return chip;
  }
  return null;
}

// Pulls a chip towards a target like a spring. A higher stiffness is faster, a lower damping stops sooner.
export function spring(chip: Chip, target: Point, stiffness: number, damping: number) {
  chip.vx = (chip.vx + (target.x - chip.x) * stiffness) * damping;
  chip.vy = (chip.vy + (target.y - chip.y) * stiffness) * damping;
  chip.x += chip.vx;
  chip.y += chip.vy;
}

// The x and y that put the middle of a chip on a point.
export function offsetTo(chip: Chip, point: Point) {
  const middle = home(chip);
  return { x: point.x - middle.x, y: point.y - middle.y };
}

// Chips close to the one being pointed at lean a few pixels away from it.
export function lean(chip: Chip, aimed: Chip | null) {
  if (!aimed || chip === aimed) return { x: 0, y: 0 };
  const dx = home(chip).x - home(aimed).x;
  const dy = home(chip).y - home(aimed).y;
  const distance = Math.hypot(dx, dy) || 1;
  const push = Math.max(0, 1 - distance / 130) * 9;
  return { x: (dx / distance) * push, y: (dy / distance) * push };
}

// Bounces a chip off the sides of the tray.
export function keepInside(chip: Chip, tray: HTMLElement) {
  const left = 4 - chip.node.offsetLeft;
  const right = tray.clientWidth - chip.node.offsetLeft - chip.node.offsetWidth - 4;
  const top = 4 - chip.node.offsetTop;
  const bottom = tray.clientHeight - chip.node.offsetTop - chip.node.offsetHeight - 4;
  if (chip.x < left || chip.x > right) {
    chip.x = Math.min(right, Math.max(left, chip.x));
    chip.vx *= -0.5;
  }
  if (chip.y < top || chip.y > bottom) {
    chip.y = Math.min(bottom, Math.max(top, chip.y));
    chip.vy *= -0.5;
  }
}

// Moves a chip sideways or up and down, and gives it a little speed that way.
function shove(chip: Chip, dx: number, dy: number) {
  chip.x += dx;
  chip.y += dy;
  chip.vx += dx * 0.2;
  chip.vy += dy * 0.2;
}

// Pushes apart any two chips that overlap, along whichever direction overlaps less.
// Fixed chips are being held or pointed at, so only the other one gives way.
export function separate(chips: Chip[], fixed: (Chip | null)[]) {
  for (let i = 0; i < chips.length; i++) {
    for (let j = i + 1; j < chips.length; j++) {
      const a = chips[i];
      const b = chips[j];
      const dx = home(b).x + b.x - (home(a).x + a.x);
      const dy = home(b).y + b.y - (home(a).y + a.y);
      const overlapX = (a.node.offsetWidth + b.node.offsetWidth) / 2 - Math.abs(dx);
      const overlapY = (a.node.offsetHeight + b.node.offsetHeight) / 2 - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) continue;

      // Each chip takes half of the overlap, in opposite directions.
      let pushX = 0;
      let pushY = 0;
      if (overlapX < overlapY) pushX = (overlapX / 2) * Math.sign(dx || 1);
      if (overlapX >= overlapY) pushY = (overlapY / 2) * Math.sign(dy || 1);
      if (!fixed.includes(a)) shove(a, -pushX, -pushY);
      if (!fixed.includes(b)) shove(b, pushX, pushY);
    }
  }
}

// How far a chip is from its home.
export function away(chip: Chip) {
  return Math.abs(chip.x) + Math.abs(chip.y);
}

// Draws the chip where it now is, and says whether it is still moving.
export function paint(chip: Chip, held: boolean) {
  const moving = held || Math.abs(chip.vx) + Math.abs(chip.vy) > 0.05 || away(chip) > 0.3;
  // A chip at home gets no transform at all, so nothing is left to repaint behind it.
  chip.node.style.transform = '';
  if (moving) chip.node.style.transform = 'translate3d(' + chip.x.toFixed(2) + 'px,' + chip.y.toFixed(2) + 'px,0)';
  return moving;
}
