import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { animate, useMotionValue } from 'motion/react';
import { mainStack, stack } from '../data';
import { funnel } from '../rows';
import { extraCells, heartCells } from '../heart';
import { codes, squares } from '../monogram';
import { Ink } from './Note';
import { buzz, thud } from '../sound';

const tools = [...mainStack.filter((s) => stack.includes(s)), ...stack.filter((s) => !mainStack.includes(s))];

// Every tool hangs on a spring at its own place: the one under the pointer holds still while its neighbours make room,
// any of them can be thrown, and chips knock into each other.
export default function StackBox() {
  const box = useRef<HTMLUListElement>(null);
  const [breaks, setBreaks] = useState<number[]>([]);
  const [shape, setShape] = useState<string | null>(null);
  const found = shape === 'heart';
  const show = useRef<(node: HTMLElement) => void>(() => {});
  const writing = useMotionValue(0);

  // Lay the chips out in a funnel, and again whenever the tray changes width.
  useEffect(() => {
    const el = box.current!;
    let width = 0;
    function arrange(force?: boolean) {
      if (!force && el.clientWidth === width) return;
      width = el.clientWidth;
      const style = getComputedStyle(el);
      const room = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const sizes = funnel([...el.querySelectorAll<HTMLElement>('li.chip')].map((c) => c.offsetWidth + 1), room, 10);
      let end = 0;
      setBreaks(sizes.slice(0, -1).map((n) => (end += n)));
    }
    const watch = new ResizeObserver(() => arrange());
    watch.observe(el);
    void document.fonts.ready.then(() => arrange(true));
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!found) { writing.set(0); return; }
    const run = animate(writing, 1, { delay: 0.6, duration: 1.3, ease: 'linear' });
    return () => run.stop();
  }, [found, writing]);

  useEffect(() => {
    const el = box.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chips = [...el.querySelectorAll<HTMLElement>('li.chip')].map((node) => ({ node, x: 0, y: 0, vx: 0, vy: 0 }));
    const extras = [...el.querySelectorAll<HTMLElement>('li.extra')];
    let pointer: { x: number; y: number } | null = null, held: (typeof chips)[number] | null = null;
    let grab = { x: 0, y: 0 }, raf = 0, aimed: (typeof chips)[number] | null = null;
    // Tap a tool and the chips spell its initials, leaving it coloured. Colour them all and they make the hidden heart.
    let form: string | null = null, places: { x: number; y: number }[] = [], settling = false, over = 0, landed = 0, from = { x: 0, y: 0 };

    // Where the i-th chip stands in the current shape, in the middle of the tray.
    function spot(cell: { x: number; y: number }) {
      const size = Math.min(36, (el.clientWidth - 24) / 7);
      return { x: el.clientWidth / 2 + cell.x * size, y: el.clientHeight / 2 - 24 + cell.y * size };
    }
    // Letters with fewer squares than there are chips stack the extras behind the last one.
    const place = (i: number) => spot(form === 'heart' ? heartCells[i] : places[Math.min(i, places.length - 1)]);
    const complete = () => chips.every((c) => c.node.matches('.key, .lit'));
    function gather(next: string | null) {
      clearTimeout(over);
      if (form === 'heart') chips.forEach((c) => c.node.classList.remove('lit'));
      form = next;
      const word = next !== null && next !== 'heart';
      places = word ? squares(codes[next]) : [];
      chips.forEach((c, i) => c.node.classList.toggle('spare', word && i >= places.length));
      // The heart has two more squares than there are tools, so two blank ones fill the gaps.
      extras.forEach((node, i) => { const to = spot(extraCells[i]); node.style.left = to.x + 'px'; node.style.top = to.y + 'px'; });
      el.classList.toggle('heart', next === 'heart');
      el.classList.toggle('word', word);
      setShape(next);
      if (next === 'heart') buzz([30, 60, 30, 60, 60]);
      // Without motion the chips are simply put in place, then put back.
      if (still) chips.forEach((c, i) => {
        const to = next ? place(i) : null;
        c.node.style.transform = to ? `translate(${to.x - c.node.offsetWidth / 2 - c.node.offsetLeft}px,${to.y - c.node.offsetHeight / 2 - c.node.offsetTop}px)` : '';
      });
      // On the way home chips pass through each other, or they would jam in the wrong places.
      if (next === null) settling = true;
      else over = window.setTimeout(done, next === 'heart' ? 6000 : 2600);
      wake();
    }
    // What follows a shape: the heart, if that last tap coloured everything, and otherwise home.
    function done() {
      gather(form !== 'heart' && complete() ? 'heart' : null);
    }
    function light(node: HTMLElement) {
      if (form) return;
      buzz(10);
      if (!node.classList.contains('key')) node.classList.add('lit');
      gather(node.textContent!);
    }
    show.current = light;
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

    // The chip whose place is under the pointer. It goes by where the chip belongs, not where it is now,
    // so reaching for a chip always brings it back under the cursor.
    function under() {
      if (!pointer) return null;
      const { x, y } = pointer;
      return chips.find(({ node: n }) => Math.abs(x - n.offsetLeft - n.offsetWidth / 2) <= n.offsetWidth / 2 + 5 && Math.abs(y - n.offsetTop - n.offsetHeight / 2) <= n.offsetHeight / 2 + 5) ?? null;
    }
    function aim(next: (typeof chips)[number] | null) {
      if (next === aimed) return;
      aimed?.node.classList.remove('near');
      next?.node.classList.add('near');
      aimed = next;
    }

    function step() {
      aim(form || held ? null : under());
      for (const [i, c] of chips.entries()) {
        const hx = c.node.offsetLeft, hy = c.node.offsetTop, w = c.node.offsetWidth, h = c.node.offsetHeight;
        if (form) {
          const to = place(i);
          c.vx = (c.vx + (to.x - w / 2 - hx - c.x) * 0.028) * 0.82;
          c.vy = (c.vy + (to.y - h / 2 - hy - c.y) * 0.028) * 0.82;
          c.x += c.vx; c.y += c.vy;
          continue;
        }
        if (c === held && pointer) {
          const x = pointer.x - grab.x - hx, y = pointer.y - grab.y - hy;
          c.vx = x - c.x; c.vy = y - c.y; c.x = x; c.y = y;
        } else {
          // Neighbours of the chosen chip lean a few pixels away from it.
          let tx = 0, ty = 0;
          if (aimed && c !== aimed) {
            const n = aimed.node;
            const dx = hx + w / 2 - (n.offsetLeft + n.offsetWidth / 2), dy = hy + h / 2 - (n.offsetTop + n.offsetHeight / 2), d = Math.hypot(dx, dy) || 1;
            const lean = Math.max(0, 1 - d / 130) * 9;
            tx = (dx / d) * lean; ty = (dy / d) * lean;
          }
          c.vx += (tx - c.x) * 0.05; c.vy += (ty - c.y) * 0.05;
          c.vx *= 0.8; c.vy *= 0.8; c.x += c.vx; c.y += c.vy;
        }
        // Bounce off the sides of the tray.
        const left = -hx + 4, right = el.clientWidth - hx - w - 4, top = -hy + 4, bottom = el.clientHeight - hy - h - 4;
        if (c.x < left || c.x > right) { c.x = Math.min(right, Math.max(left, c.x)); c.vx *= -0.5; }
        if (c.y < top || c.y > bottom) { c.y = Math.min(bottom, Math.max(top, c.y)); c.vy *= -0.5; }
      }
      // Separate any two that overlap, along whichever side overlaps least, and trade a little speed.
      for (let i = 0; i < (form || settling ? 0 : chips.length); i++) for (let j = i + 1; j < chips.length; j++) {
        const a = chips[i], b = chips[j];
        const dx = b.node.offsetLeft + b.x + b.node.offsetWidth / 2 - (a.node.offsetLeft + a.x + a.node.offsetWidth / 2);
        const dy = b.node.offsetTop + b.y + b.node.offsetHeight / 2 - (a.node.offsetTop + a.y + a.node.offsetHeight / 2);
        const ox = (a.node.offsetWidth + b.node.offsetWidth) / 2 - Math.abs(dx), oy = (a.node.offsetHeight + b.node.offsetHeight) / 2 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        const axis = ox < oy ? 'x' : 'y', v = axis === 'x' ? 'vx' : 'vy';
        const shift = (Math.min(ox, oy) / 2) * Math.sign((axis === 'x' ? dx : dy) || 1);
        if (a !== held && a !== aimed) { a[axis] -= shift; a[v] -= shift * 0.2; }
        if (b !== held && b !== aimed) { b[axis] += shift; b[v] += shift * 0.2; }
      }
      let moving = !!held;
      for (const c of chips) {
        const busy = c === held || Math.abs(c.vx) + Math.abs(c.vy) > 0.05 || Math.abs(c.x) + Math.abs(c.y) > 0.3;
        // A chip at home carries no transform at all, so nothing is left to repaint behind it.
        c.node.style.transform = busy || Math.abs(c.x) + Math.abs(c.y) > 0.3 ? `translate3d(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px,0)` : '';
        if (busy) moving = true;
      }
      if (settling && !form && chips.every((c) => Math.abs(c.x) + Math.abs(c.y) < 0.6)) settling = false;
      // Sleep once everything is home.
      raf = moving || pointer || form ? requestAnimationFrame(step) : 0;
    }
    const wake = () => { if (!raf && !still) raf = requestAnimationFrame(step); };

    const down = (e: PointerEvent) => {
      pointer = at(e);
      if (form) { done(); return; }
      from = pointer;
      held = under() ?? chips.find((c) => c.node === e.target) ?? null;
      if (held) {
        held.node.setPointerCapture(e.pointerId);
        grab = { x: pointer.x - held.node.offsetLeft - held.x, y: pointer.y - held.node.offsetTop - held.y };
      }
      wake();
    };
    const move = (e: PointerEvent) => { pointer = at(e); wake(); };
    const up = (e: PointerEvent) => {
      const chip = held;
      held = null;
      if (e.pointerType !== 'mouse') pointer = null;
      if (chip) {
        if (Math.hypot(at(e).x - from.x, at(e).y - from.y) > 45) {
          thud(300, 700);
          // Once a throw has played out, let everything slide home through each other so nothing stays wedged.
          clearTimeout(landed);
          landed = window.setTimeout(() => { settling = true; wake(); }, 900);
        }
        else if (e.type === 'pointerup') light(chip.node);
      }
      wake();
    };
    const leave = () => { if (!held) pointer = null; wake(); };
    if (still) {
      const click = (e: MouseEvent) => {
        if (form) return done();
        const node = (e.target as HTMLElement).closest<HTMLElement>('li.chip');
        if (node) light(node);
      };
      el.addEventListener('click', click);
      return () => { clearTimeout(over); el.removeEventListener('click', click); };
    }
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(over);
      clearTimeout(landed);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);
  return (
    <div className="tray-box">
      <ul className="tray" ref={box}>
        {tools.map((s, i) => (
          <Fragment key={s}>
            {breaks.includes(i) && <li className="br" aria-hidden="true" />}
            <li
              className={mainStack.includes(s) ? 'chip key' : 'chip'} style={{ '--n': i } as CSSProperties}
              role="button" tabIndex={0} data-code={codes[s]}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show.current(e.currentTarget); } }}
            >{s}</li>
          </Fragment>
        ))}
        {extraCells.map((_, i) => <li key={'extra' + i} className="extra" aria-hidden="true" />)}
      </ul>
      {found && <div className="found" aria-hidden="true"><Ink phrase="you found me" progress={writing} size={30} /></div>}
      <p className="named" aria-live="polite">{shape && !found ? shape : ''}</p>
    </div>
  );
}
