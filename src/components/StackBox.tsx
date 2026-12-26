import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { animate, useMotionValue } from 'motion/react';
import { mainStack, stack } from '../data';
import { funnel } from '../rows';
import { Ink } from './Note';
import { thud } from '../sound';

const tools = [...mainStack.filter((s) => stack.includes(s)), ...stack.filter((s) => !mainStack.includes(s))];

// Every tool hangs on a spring at its own place: the pointer shoves it aside, it can be thrown, and chips knock into each other.
export default function StackBox() {
  const box = useRef<HTMLUListElement>(null);
  const [breaks, setBreaks] = useState<number[]>([]);
  const [found, setFound] = useState(false);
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
    const run = animate(writing, 1, { delay: 0.5, duration: 1.4, ease: 'linear' });
    return () => run.stop();
  }, [found, writing]);
  useEffect(() => {
    const el = box.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const chips = [...el.querySelectorAll<HTMLElement>('li.chip')].map((node) => ({ node, x: 0, y: 0, vx: 0, vy: 0 }));
    let pointer: { x: number; y: number } | null = null, held: (typeof chips)[number] | null = null;
    let grab = { x: 0, y: 0 }, raf = 0;
    // The hidden one: throw three chips and they all gather into a heart for a moment.
    let throws = 0, heart = false, settling = false, over = 0, from = { x: 0, y: 0 };
    function gather(on: boolean) {
      heart = on;
      // On the way home chips pass through each other, or they would jam in the wrong places.
      if (!on) settling = true;
      el.classList.toggle('heart', on);
      setFound(on);
      wake();
    }
    // A point on a heart curve for each chip, scaled to sit in the middle of the tray.
    function spot(i: number) {
      const t = (i / chips.length) * Math.PI * 2;
      const size = Math.min(el.clientWidth / 40, el.clientHeight / 36);
      return {
        x: el.clientWidth / 2 + 16 * Math.sin(t) ** 3 * size,
        y: el.clientHeight / 2 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * size - size * 2,
      };
    }
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

    function step() {
      for (const [i, c] of chips.entries()) {
        const hx = c.node.offsetLeft, hy = c.node.offsetTop, w = c.node.offsetWidth, h = c.node.offsetHeight;
        if (heart) {
          const to = spot(i);
          c.vx = (c.vx + (to.x - w / 2 - hx - c.x) * 0.028) * 0.82;
          c.vy = (c.vy + (to.y - h / 2 - hy - c.y) * 0.028) * 0.82;
          c.x += c.vx; c.y += c.vy;
          continue;
        }
        if (c === held && pointer) {
          const x = pointer.x - grab.x - hx, y = pointer.y - grab.y - hy;
          c.vx = x - c.x; c.vy = y - c.y; c.x = x; c.y = y;
        } else {
          c.vx += -c.x * 0.035; c.vy += -c.y * 0.035;
          if (pointer && !held) {
            const dx = hx + c.x + w / 2 - pointer.x, dy = hy + c.y + h / 2 - pointer.y, d = Math.hypot(dx, dy) || 1;
            if (d < 80) { const push = (1 - d / 80) * 2.6; c.vx += (dx / d) * push; c.vy += (dy / d) * push; }
          }
          c.vx *= 0.86; c.vy *= 0.86; c.x += c.vx; c.y += c.vy;
        }
        // Bounce off the sides of the tray.
        const left = -hx + 4, right = el.clientWidth - hx - w - 4, top = -hy + 4, bottom = el.clientHeight - hy - h - 4;
        if (c.x < left || c.x > right) { c.x = Math.min(right, Math.max(left, c.x)); c.vx *= -0.5; }
        if (c.y < top || c.y > bottom) { c.y = Math.min(bottom, Math.max(top, c.y)); c.vy *= -0.5; }
      }
      // Separate any two that overlap, along whichever side overlaps least, and trade a little speed.
      for (let i = 0; i < (heart || settling ? 0 : chips.length); i++) for (let j = i + 1; j < chips.length; j++) {
        const a = chips[i], b = chips[j];
        const dx = b.node.offsetLeft + b.x + b.node.offsetWidth / 2 - (a.node.offsetLeft + a.x + a.node.offsetWidth / 2);
        const dy = b.node.offsetTop + b.y + b.node.offsetHeight / 2 - (a.node.offsetTop + a.y + a.node.offsetHeight / 2);
        const ox = (a.node.offsetWidth + b.node.offsetWidth) / 2 - Math.abs(dx), oy = (a.node.offsetHeight + b.node.offsetHeight) / 2 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        const axis = ox < oy ? 'x' : 'y', v = axis === 'x' ? 'vx' : 'vy';
        const shift = (Math.min(ox, oy) / 2) * Math.sign((axis === 'x' ? dx : dy) || 1);
        if (a !== held) { a[axis] -= shift; a[v] -= shift * 0.2; }
        if (b !== held) { b[axis] += shift; b[v] += shift * 0.2; }
      }
      let moving = !!held;
      for (const c of chips) {
        const busy = c === held || Math.abs(c.vx) + Math.abs(c.vy) > 0.05 || Math.abs(c.x) + Math.abs(c.y) > 0.3;
        // A chip at home carries no transform at all, so nothing is left to repaint behind it.
        c.node.style.transform = busy || Math.abs(c.x) + Math.abs(c.y) > 0.3 ? `translate3d(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px,0)` : '';
        if (busy) moving = true;
      }
      if (settling && !heart && chips.every((c) => Math.abs(c.x) + Math.abs(c.y) < 0.6)) settling = false;
      // Sleep once everything is home.
      raf = moving || pointer || heart ? requestAnimationFrame(step) : 0;
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };

    const down = (e: PointerEvent) => {
      pointer = at(e);
      if (heart) return;
      from = pointer;
      held = chips.find((c) => c.node === e.target) ?? null;
      if (held) {
        held.node.setPointerCapture(e.pointerId);
        grab = { x: pointer.x - held.node.offsetLeft - held.x, y: pointer.y - held.node.offsetTop - held.y };
      }
      wake();
    };
    const move = (e: PointerEvent) => { pointer = at(e); wake(); };
    const up = (e: PointerEvent) => {
      if (held && Math.hypot(at(e).x - from.x, at(e).y - from.y) > 45) {
        thud(300, 700);
        if (++throws === 3) {
          throws = 0;
          gather(true);
          over = window.setTimeout(() => gather(false), 4500);
        }
      }
      held = null; if (e.pointerType !== 'mouse') pointer = null; wake(); };
    const leave = () => { if (!held) pointer = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(over);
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
            <li className={mainStack.includes(s) ? 'chip key' : 'chip'} style={{ '--n': i } as CSSProperties}>{s}</li>
          </Fragment>
        ))}
      </ul>
      {found && <div className="found" aria-hidden="true"><Ink phrase="you found it" progress={writing} size={30} /></div>}
    </div>
  );
}
