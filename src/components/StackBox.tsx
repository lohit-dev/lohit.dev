import { useEffect, useRef, type CSSProperties } from 'react';
import { mainStack, stack } from '../data';

const tools = [...mainStack.filter((s) => stack.includes(s)), ...stack.filter((s) => !mainStack.includes(s))];

// Every tool hangs on a spring at its own place: the pointer shoves it aside, it can be thrown, and chips knock into each other.
export default function StackBox() {
  const box = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const chips = ([...el.children] as HTMLElement[]).map((node) => ({ node, x: 0, y: 0, vx: 0, vy: 0 }));
    let pointer: { x: number; y: number } | null = null, held: (typeof chips)[number] | null = null;
    let grab = { x: 0, y: 0 }, raf = 0;
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

    function step() {
      for (const c of chips) {
        const hx = c.node.offsetLeft, hy = c.node.offsetTop, w = c.node.offsetWidth, h = c.node.offsetHeight;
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
      for (let i = 0; i < chips.length; i++) for (let j = i + 1; j < chips.length; j++) {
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
      // Sleep once everything is home.
      raf = moving || pointer ? requestAnimationFrame(step) : 0;
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };

    const down = (e: PointerEvent) => {
      pointer = at(e);
      held = chips.find((c) => c.node === e.target) ?? null;
      if (held) {
        held.node.setPointerCapture(e.pointerId);
        grab = { x: pointer.x - held.node.offsetLeft - held.x, y: pointer.y - held.node.offsetTop - held.y };
      }
      wake();
    };
    const move = (e: PointerEvent) => { pointer = at(e); wake(); };
    const up = (e: PointerEvent) => { held = null; if (e.pointerType !== 'mouse') pointer = null; wake(); };
    const leave = () => { if (!held) pointer = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);
  return <ul className="tray" ref={box}>{tools.map((s, i) => <li key={s} className={mainStack.includes(s) ? 'key' : undefined} style={{ '--n': i } as CSSProperties}>{s}</li>)}</ul>;
}
