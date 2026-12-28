import { useState } from 'react';

const LIVE = 'https://count.getloli.com/get/@lohit-dev?theme=shimeji&padding=1'; // padding=1: only as many digits as the count has

// Visitor counter, embedded from count.getloli.com. An empty box holds its place until the image arrives.
export default function Counter() {
  const [state, setState] = useState<'waiting' | 'live' | 'down'>('waiting');
  return (
    <figure className="counter">
      <img
        className={state === 'live' ? undefined : 'sr'}
        src={LIVE}
        alt="Visitor counter"
        onLoad={() => setState('live')}
        onError={() => setState('down')}
      />
      {state !== 'live' && <div aria-hidden="true" />}
      <figcaption>{state === 'down' ? 'Visitor count isn’t reachable from here' : 'Visitor count'}</figcaption>
    </figure>
  );
}
