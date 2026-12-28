import { useEffect, useRef } from 'react';

// A field of dots on springs. It rests until a pointer or finger pushes it, then settles again.
export default function Banner() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext('2d')!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dots: { hx: number; hy: number; x: number; y: number; vx: number; vy: number }[] = [];
    let w = 0,
      h = 0,
      raf = 0,
      text = '',
      accent = '',
      px = -999,
      py = -999;
    const colors = () => {
      const s = getComputedStyle(document.documentElement);
      text = s.getPropertyValue('--text');
      accent = s.getPropertyValue('--accent');
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const dx = d.x - px,
          dy = d.y - py,
          near = Math.max(0, 1 - Math.hypot(dx, dy) / 90);
        if (near) {
          d.vx += (dx / 40) * near;
          d.vy += (dy / 40) * near;
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.04) * 0.9;
        d.vy = (d.vy + (d.hy - d.y) * 0.04) * 0.9;
        d.x += d.vx;
        d.y += d.vy;
        const glow = Math.min(1, near * 1.5 + Math.hypot(d.x - d.hx, d.y - d.hy) / 8);
        ctx.globalAlpha = 0.16 + glow * 0.8;
        ctx.fillStyle = glow > 0.45 ? accent : text;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.1 + glow * 1.7, 0, 7);
        ctx.fill();
      }
    };
    const size = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = [];
      for (let y = 10; y < h; y += 15) for (let x = 10; x < w; x += 15) dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0 });
      draw();
    };
    const tick = () => {
      draw();
      const moving =
        px > -999 ||
        dots.some((d) => Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(d.x - d.hx) + Math.abs(d.y - d.hy) > 0.05);
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const point = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      wake();
    };
    const leave = () => {
      px = py = -999;
    };
    colors();
    size();
    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    const theme = new MutationObserver(() => {
      colors();
      draw();
    });
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    if (!still) for (const type of ['pointermove', 'pointerdown'] as const) canvas.addEventListener(type, point);
    for (const type of ['pointerleave', 'pointerup', 'pointercancel'] as const) canvas.addEventListener(type, leave);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      theme.disconnect();
    };
  }, []);
  return (
    <div className="relative h-52 overflow-hidden rounded-[14px] border border-line bg-card phone:h-26">
      <canvas ref={ref} className="block size-full touch-pan-y" aria-hidden="true" />
    </div>
  );
}
