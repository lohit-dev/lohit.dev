import { useEffect, useRef } from 'react';
import { prefersStill } from '../lib/media';

// What the pointer should look like over an element.
function shapeFor(target: Element) {
  if (target.closest('input, textarea')) return 'text';
  if (target.closest('a, button, summary, [role=button], .tray li, .avatar, .deck img, .strip')) return 'press';
  return '';
}

// The pointer is drawn as an element, because browsers can fall back to the system arrow after a click.
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  // Every press leaves a short burst where it landed.
  useEffect(() => {
    if (prefersStill()) return;
    const burst = (x: number, y: number) => {
      const mark = document.createElement('span');
      mark.className = 'burst';
      mark.setAttribute('aria-hidden', 'true');
      mark.style.left = x + 'px';
      mark.style.top = y + 'px';
      for (let i = 0; i < 8; i++) mark.appendChild(document.createElement('i')).style.rotate = i * 45 + 'deg';
      document.body.appendChild(mark);
      setTimeout(() => mark.remove(), 450);
    };
    const press = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button === 0) burst(e.clientX, e.clientY);
    };
    // Touch waits for a real tap, so scrolling doesn't set it off.
    const tap = (e: MouseEvent) => {
      if ((e as PointerEvent).pointerType === 'touch') burst(e.clientX, e.clientY);
    };
    addEventListener('pointerdown', press, true);
    addEventListener('click', tap, true);
    return () => {
      removeEventListener('pointerdown', press, true);
      removeEventListener('click', tap, true);
    };
  }, []);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = ref.current!,
      root = document.documentElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      root.classList.add('own-cursor');
      el.style.translate = e.clientX + 'px ' + e.clientY + 'px';
      const target = e.target as Element;
      el.dataset.over = shapeFor(target);
      el.hidden = false;
    };
    const down = () => el.classList.add('down');
    const up = () => el.classList.remove('down');
    const out = () => {
      el.hidden = true;
    };
    addEventListener('pointermove', move, true);
    addEventListener('pointerdown', down, true);
    addEventListener('pointerup', up, true);
    addEventListener('pointercancel', up, true);
    root.addEventListener('pointerleave', out);
    return () => {
      root.classList.remove('own-cursor');
      removeEventListener('pointermove', move, true);
      removeEventListener('pointerdown', down, true);
      removeEventListener('pointerup', up, true);
      removeEventListener('pointercancel', up, true);
      root.removeEventListener('pointerleave', out);
    };
  }, []);
  return (
    <div className="cursor" ref={ref} hidden aria-hidden="true">
      <svg className="arrow-shape" width="26" height="26" viewBox="0 0 26 26">
        <path d="M3 2l19 9-8 3-3 8z" />
      </svg>
      <svg className="hand-shape" width="24" height="25" viewBox="0 0 24 25">
        <path d="M8 13.500V3.800a1.900 1.900 0 0 1 3.800 0V10a1.700 1.700 0 0 1 3.300.3 1.700 1.700 0 0 1 3.200.7c1.600-.8 3.200.2 3.200 1.900V16c0 4.600-2.800 7.500-7 7.500h-1.200c-2.600 0-4.200-1.200-5.600-3.400l-3.400-5.300c-1-1.700 1-3.200 2.400-1.900z" />
        <path className="crease" d="M11.800 10v3.500M15.100 10.500v3M18.300 11.200v2.600" />
      </svg>
    </div>
  );
}
