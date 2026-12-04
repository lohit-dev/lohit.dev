'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * The hello that plays once before the landing page: the animation in /hello.json, drawn with
 * lottie-web. The player is loaded on demand from a CDN, so nothing is added to package.json, and
 * if anything fails (offline, blocked script) the greeting is skipped and the page just shows.
 * It plays once per visit, never for reduced motion, and a click, Enter, Space or Esc skips it.
 */
const PLAYER = 'https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js';

type Player = {
  loadAnimation: (options: {
    container: HTMLElement;
    renderer: 'svg';
    loop: boolean;
    autoplay: boolean;
    animationData: unknown;
  }) => { addEventListener: (event: 'complete', fn: () => void) => void; destroy: () => void };
};

/** Runs before the first paint (server-rendered), so a repeat visit never flashes the overlay. */
const GATE =
  "(function(){var d=document.documentElement;try{if(sessionStorage.getItem('hello')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('hello-skip')}else{d.classList.add('hello-on');setTimeout(function(){d.classList.remove('hello-on')},12000)}}catch(e){}})()";

function loadPlayer(): Promise<Player> {
  const w = window as unknown as { lottie?: Player };
  if (w.lottie) return Promise.resolve(w.lottie);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = PLAYER;
    s.async = true;
    s.onload = () => (w.lottie ? resolve(w.lottie) : reject(new Error('no player')));
    s.onerror = () => reject(new Error('player blocked'));
    document.head.appendChild(s);
  });
}

export default function Hello() {
  const stage = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const root = document.documentElement;
    const stageEl = stage.current;
    if (root.classList.contains('hello-skip') || !stageEl) {
      setOpen(false);
      return;
    }

    let done = false;
    let animation: ReturnType<Player['loadAnimation']> | undefined;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const finish = () => {
      if (done) return;
      done = true;
      try {
        sessionStorage.setItem('hello', '1');
      } catch {}
      setLeaving(true);
      /* Let Motion start the page entrances as the hello overlay begins to fade. */
      window.dispatchEvent(new Event('hello-done'));
      later(() => root.classList.remove('hello-on'), 1500);
      later(() => setOpen(false), 1000);
    };

    skip.current = finish;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    window.addEventListener('keydown', onKey);
    later(finish, 9000);

    Promise.all([loadPlayer(), fetch('/hello.json').then((r) => r.json())])
      .then(([player, data]) => {
        if (done) return;
        animation = player.loadAnimation({
          container: stageEl,
          renderer: 'svg',
          loop: false,
          autoplay: true,
          animationData: data,
        });
        animation.addEventListener('complete', () => later(finish, 250));
      })
      .catch(finish);

    return () => {
      window.removeEventListener('keydown', onKey);
      timers.forEach((t) => window.clearTimeout(t));
      animation?.destroy();
      root.classList.remove('hello-on');
    };
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: GATE }} />
      {open && (
        <div
          className={leaving ? 'hello gone' : 'hello'}
          onClick={() => skip.current()}
          aria-hidden="true"
        >
          <div className="hello-art" ref={stage} />
        </div>
      )}
    </>
  );
}
