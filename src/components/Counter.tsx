import { useState } from 'react';

const LIVE = 'https://count.getloli.com/get/@lohit-dev?theme=shimeji&padding=1'; // padding=1: only as many digits as the count has

// Visitor counter, embedded from count.getloli.com. An empty box holds its place until the image arrives.
export default function Counter() {
  const [state, setState] = useState<'waiting' | 'live' | 'down'>('waiting');
  return (
    <figure data-reveal className="mt-20 grid grid-cols-[minmax(0,1fr)] justify-items-center gap-2">
      <img
        className={state === 'live' ? 'h-auto max-w-full rounded-[14px]' : 'sr-only'}
        src={LIVE}
        alt="Visitor counter"
        onLoad={() => setState('live')}
        onError={() => setState('down')}
      />
      {state !== 'live' && <div className="h-[81px] w-full" aria-hidden="true" />}
      <figcaption className="text-[13px] text-muted">
        {state === 'down' ? 'Visitor count isn’t reachable from here' : 'Visitor count'}
      </figcaption>
    </figure>
  );
}
