import { away, chipAt, keepInside, lean, offsetTo, paint, separate, spring, type Chip, type Point } from './chips';
import { extraCells, heartCells } from './heart';
import { prefersStill } from '../../lib/media';
import { codes, squares } from './pixelLetters';
import { buzz, thud } from '../../lib/sound';

// Runs the stack's tray. Chips can be pointed at, thrown and tapped. Tapping one makes all the chips
// spell its two letter code and leaves it coloured. Colour every chip and they make a heart.
export class Tray {
  private el: HTMLElement;
  private onShape: (shape: string | null) => void;
  private still = prefersStill();
  private chips: Chip[];
  private blanks: HTMLElement[];

  private pointer: Point | null = null;
  private held: Chip | null = null;
  private aimed: Chip | null = null;
  // Where on the held chip the pointer grabbed it, and where the press began.
  private grab = { x: 0, y: 0 };
  private pressedAt = { x: 0, y: 0 };

  // The shape on show: a code like "GO", "heart", or null for none.
  private shape: string | null = null;
  private letters: Point[] = [];
  private settling = false;

  private frame = 0;
  private shapeTimer = 0;
  private throwTimer = 0;
  private listeners: [string, EventListener][];

  constructor(el: HTMLElement, onShape: (shape: string | null) => void) {
    this.el = el;
    this.onShape = onShape;
    this.chips = [...el.querySelectorAll<HTMLElement>('li.chip')].map((node) => ({ node, x: 0, y: 0, vx: 0, vy: 0 }));
    this.blanks = [...el.querySelectorAll<HTMLElement>('li.extra')];

    this.listeners = [
      ['pointerdown', this.down as EventListener],
      ['pointermove', this.move as EventListener],
      ['pointerup', this.up as EventListener],
      ['pointercancel', this.up as EventListener],
      ['pointerleave', this.leave],
    ];
    // Without motion there is nothing to drag, only to click.
    if (this.still) this.listeners = [['click', this.click]];
    for (const [type, listener] of this.listeners) el.addEventListener(type, listener);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.shapeTimer);
    clearTimeout(this.throwTimer);
    for (const [type, listener] of this.listeners) this.el.removeEventListener(type, listener);
  }

  // A tap or Enter on a chip.
  press(node: HTMLElement) {
    if (this.shape) return;
    buzz(10);
    if (!node.classList.contains('key')) node.classList.add('lit');
    this.show(node.textContent!);
  }

  // Where a square of a shape is on the page, with the shape in the middle of the tray.
  private spot(cell: Point) {
    const size = Math.min(36, (this.el.clientWidth - 24) / 7);
    return { x: this.el.clientWidth / 2 + cell.x * size, y: this.el.clientHeight / 2 - 24 + cell.y * size };
  }

  // The square that the i-th chip goes to.
  private place(i: number) {
    if (this.shape === 'heart') return this.spot(heartCells[i]);
    // A letter has fewer squares than there are chips, so the rest wait behind the last one.
    return this.spot(this.letters[Math.min(i, this.letters.length - 1)]);
  }

  private show(next: string | null) {
    clearTimeout(this.shapeTimer);
    // Leaving the heart starts the colouring again.
    if (this.shape === 'heart') this.chips.forEach((c) => c.node.classList.remove('lit'));
    this.shape = next;

    const isWord = next !== null && next !== 'heart';
    this.letters = [];
    if (isWord) this.letters = squares(codes[next]);
    this.chips.forEach((c, i) => c.node.classList.toggle('spare', isWord && i >= this.letters.length));
    this.blanks.forEach((node, i) => {
      const to = this.spot(extraCells[i]);
      node.style.left = to.x + 'px';
      node.style.top = to.y + 'px';
    });
    this.el.classList.toggle('heart', next === 'heart');
    this.el.classList.toggle('word', isWord);
    this.onShape(next);

    if (next === 'heart') buzz([30, 60, 30, 60, 60]);
    if (this.still) this.jump();

    // On the way home chips pass through each other, or they would jam in the wrong places.
    if (next === null) this.settling = true;
    if (next === 'heart') this.shapeTimer = window.setTimeout(() => this.finish(), 6000);
    if (isWord) this.shapeTimer = window.setTimeout(() => this.finish(), 2600);
    this.wake();
  }

  // Ends a shape. If the last tap coloured the final chip the heart comes next, otherwise everything goes home.
  private finish() {
    const allColoured = this.chips.every((c) => c.node.matches('.key, .lit'));
    if (this.shape !== 'heart' && allColoured) return this.show('heart');
    this.show(null);
  }

  // Without motion, chips are put straight into the shape and straight back.
  private jump() {
    this.chips.forEach((c, i) => {
      c.node.style.transform = '';
      if (!this.shape) return;
      const to = offsetTo(c, this.place(i));
      c.node.style.transform = 'translate(' + to.x + 'px,' + to.y + 'px)';
    });
  }

  private aim(next: Chip | null) {
    if (next === this.aimed) return;
    this.aimed?.node.classList.remove('near');
    next?.node.classList.add('near');
    this.aimed = next;
  }

  // Moves one chip for this frame.
  private moveChip(chip: Chip, i: number) {
    if (this.shape) return spring(chip, offsetTo(chip, this.place(i)), 0.028, 0.82);

    if (chip === this.held && this.pointer) {
      const x = this.pointer.x - this.grab.x - chip.node.offsetLeft;
      const y = this.pointer.y - this.grab.y - chip.node.offsetTop;
      // Remember the speed of the hand, so letting go throws the chip.
      chip.vx = x - chip.x;
      chip.vy = y - chip.y;
      chip.x = x;
      chip.y = y;
    } else {
      spring(chip, lean(chip, this.aimed), 0.05, 0.8);
    }
    keepInside(chip, this.el);
  }

  // One animation frame.
  private step = () => {
    let target: Chip | null = null;
    if (!this.shape && !this.held && this.pointer) target = chipAt(this.chips, this.pointer);
    this.aim(target);

    this.chips.forEach((chip, i) => this.moveChip(chip, i));
    if (!this.shape && !this.settling) separate(this.chips, [this.held, this.aimed]);

    let moving = this.held !== null;
    for (const chip of this.chips) {
      if (paint(chip, chip === this.held)) moving = true;
    }
    if (this.settling && !this.shape && this.chips.every((c) => away(c) < 0.6)) this.settling = false;

    // Sleep once everything is home.
    this.frame = 0;
    if (moving || this.pointer || this.shape) this.wake();
  };

  private wake() {
    if (!this.frame && !this.still) this.frame = requestAnimationFrame(this.step);
  }

  // The pointer's position inside the tray.
  private at(e: PointerEvent) {
    const box = this.el.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }

  private down = (e: PointerEvent) => {
    this.pointer = this.at(e);
    if (this.shape) return this.finish();

    this.pressedAt = this.pointer;
    this.held = chipAt(this.chips, this.pointer) ?? this.chips.find((c) => c.node === e.target) ?? null;
    if (this.held) {
      this.held.node.setPointerCapture(e.pointerId);
      this.grab = {
        x: this.pointer.x - this.held.node.offsetLeft - this.held.x,
        y: this.pointer.y - this.held.node.offsetTop - this.held.y,
      };
    }
    this.wake();
  };

  private move = (e: PointerEvent) => {
    this.pointer = this.at(e);
    this.wake();
  };

  private up = (e: PointerEvent) => {
    const chip = this.held;
    this.held = null;
    const end = this.at(e);
    // A finger that has lifted is no longer pointing at anything. A mouse still is.
    if (e.pointerType !== 'mouse') this.pointer = null;
    this.wake();
    if (!chip) return;

    // A short drag is a tap, a long one is a throw.
    const distance = Math.hypot(end.x - this.pressedAt.x, end.y - this.pressedAt.y);
    if (distance <= 45) {
      if (e.type === 'pointerup') this.press(chip.node);
      return;
    }
    thud(300, 700);
    // After a throw has played out, everything slides home so nothing stays wedged.
    clearTimeout(this.throwTimer);
    this.throwTimer = window.setTimeout(() => {
      this.settling = true;
      this.wake();
    }, 900);
  };

  private leave = () => {
    if (!this.held) this.pointer = null;
    this.wake();
  };

  private click = (e: Event) => {
    if (this.shape) return this.finish();
    const node = (e.target as HTMLElement).closest<HTMLElement>('li.chip');
    if (node) this.press(node);
  };
}
