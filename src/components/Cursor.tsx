import { useEffect, useRef } from 'react';
import { prefersStill } from '../lib/media';

const rayLook = 'absolute -top-[5px] -left-px h-[9px] w-0.5 origin-[1px_5px] animate-burst rounded-[2px] bg-accent';

// The two drawings of the pointer. Over something pressable the arrow turns into the hand.
const drawing =
  'absolute -top-0.5 block [transition:opacity_0.15s,scale_0.25s_var(--ease),rotate_0.25s_var(--ease)] ' +
  '[&_path]:fill-[#ededee] [&_path]:stroke-[#0b0b0c] [&_path]:stroke-[1.6] [&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round] ';
const arrow =
  drawing +
  '-left-[3px] origin-[3px_2px] group-data-[over=press]:rotate-20 group-data-[over=press]:opacity-0 ' +
  'group-data-[over=press]:[scale:0.5] group-[.down]:[scale:0.8]';
const hand =
  drawing +
  '-left-2.5 origin-[10px_2px] opacity-0 [scale:0.6] group-data-[over=press]:rotate-0 group-data-[over=press]:opacity-100 ' +
  'group-data-[over=press]:[scale:1] group-[.down]:group-data-[over=press]:[scale:0.85]';

// What the pointer should look like over an element.
function shapeFor(target: Element) {
  if (target.closest('input, textarea')) return 'text';
  if (target.closest('a, button, summary, [role=button], .tray li, [data-avatar], [data-screen]')) return 'press';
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
      mark.className = 'pointer-events-none fixed z-99 size-0';
      mark.dataset.burst = '';
      mark.setAttribute('aria-hidden', 'true');
      mark.style.left = x + 'px';
      mark.style.top = y + 'px';
      for (let i = 0; i < 8; i++) {
        const ray = mark.appendChild(document.createElement('i'));
        ray.className = rayLook;
        ray.style.rotate = i * 45 + 'deg';
      }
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
    // Dragging a link and pressing hard on a Mac trackpad both bring the system cursor back.
    const block = (e: Event) => e.preventDefault();
    addEventListener('dragstart', block, true);
    addEventListener('webkitmouseforcewillbegin', block, true);
    addEventListener('pointermove', move, true);
    addEventListener('pointerdown', down, true);
    addEventListener('pointerup', up, true);
    addEventListener('pointercancel', up, true);
    root.addEventListener('pointerleave', out);
    return () => {
      root.classList.remove('own-cursor');
      removeEventListener('dragstart', block, true);
      removeEventListener('webkitmouseforcewillbegin', block, true);
      removeEventListener('pointermove', move, true);
      removeEventListener('pointerdown', down, true);
      removeEventListener('pointerup', up, true);
      removeEventListener('pointercancel', up, true);
      root.removeEventListener('pointerleave', out);
    };
  }, []);
  return (
    <div
      className="group pointer-events-none fixed top-0 left-0 z-100 data-[over=text]:hidden"
      ref={ref}
      hidden
      aria-hidden="true"
    >
      <svg className={arrow} width="26" height="26" viewBox="0 0 26 26">
        <path d="M3 2l19 9-8 3-3 8z" />
      </svg>
      <svg className={hand} width="24" height="25" viewBox="0 0 24 25">
        <path d="M8 13.500V3.800a1.900 1.900 0 0 1 3.800 0V10a1.700 1.700 0 0 1 3.300.3 1.700 1.700 0 0 1 3.200.7c1.600-.8 3.200.2 3.200 1.900V16c0 4.600-2.800 7.500-7 7.500h-1.200c-2.600 0-4.200-1.200-5.600-3.400l-3.400-5.300c-1-1.700 1-3.200 2.400-1.900z" />
        <path className="fill-none! stroke-[1.2]!" d="M11.800 10v3.500M15.100 10.500v3M18.300 11.200v2.600" />
      </svg>
    </div>
  );
}
