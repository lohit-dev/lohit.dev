import { useState } from 'react';

const LIVE = 'https://count.getloli.com/get/@lohit-dev?theme=shimeji&padding=1'; // padding=1: only as many digits as the count has
const zero = new URL('../assets/moe/0.png', import.meta.url).href;

// Visitor counter. A mascot holds the place until the counter service answers, or if it can't be reached.
export default function Counter() {
  const [state, setState] = useState<'waiting' | 'live' | 'down'>('waiting');
  return (
    <figure className="counter">
      <img className={state === 'live' ? undefined : 'sr'} src={LIVE} alt="Visitor counter" onLoad={() => setState('live')} onError={() => setState('down')} />
      {state !== 'live' && <div aria-hidden="true"><img src={zero} alt="" /></div>}
      <figcaption>{state === 'down' ? 'Visitor count isn’t reachable from here' : 'Visitor count'}</figcaption>
    </figure>
  );
}
