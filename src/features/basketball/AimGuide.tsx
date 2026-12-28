import { createPortal } from 'react-dom';
import { GRAVITY } from './physics';
import type { Point } from './sling';

// Only the start of the throw, and less of it with each basket in a row.
export default function AimGuide({ from, speed, streak }: { from: Point; speed: Point; streak: number }) {
  return createPortal(
    <svg data-aim className="pointer-events-none fixed inset-0 z-90 size-full fill-muted" aria-hidden="true">
      {Array.from({ length: Math.max(3, 6 - streak) }, (_, i) => {
        const t = (i + 1) * 0.033;
        return (
          <circle
            key={i}
            cx={from.x + speed.x * t}
            cy={from.y + speed.y * t + (GRAVITY * t * t) / 2}
            r={4 - i * 0.4}
            opacity={1 - i * 0.13}
          />
        );
      })}
    </svg>,
    document.body,
  );
}
