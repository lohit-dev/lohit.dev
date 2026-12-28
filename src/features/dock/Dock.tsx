import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '../../data';
import { commands, places } from './commands';
import { toggleTheme } from '../../lib/theme';
import { muted, play, setMuted } from '../../lib/sound';
import { openResume } from '../../components/Resume';

const dock =
  'pointer-events-auto relative h-[54px] w-max overflow-hidden rounded-2xl border border-line bg-card ' +
  '[box-shadow:0_6px_18px_-10px_rgba(0,0,0,0.5)] motion-reduce:[transition:none] ' +
  '[transition:width_0.42s_cubic-bezier(0.3,1.25,0.4,1),height_0.42s_cubic-bezier(0.3,1.25,0.4,1)]';
const body = 'absolute bottom-0 left-1/2 w-max [translate:-50%_0]';
// Links and buttons in the bar.
const item =
  'relative h-11 min-w-11 place-items-center rounded-xl px-[11px] text-[13.5px] font-medium text-muted ' +
  'aria-[current]:text-ink active:[transform:scale(0.93)] phone:min-w-10 phone:px-2';
const icon =
  'relative size-[19px] fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]';
// The speaker's waves draw away and a cross draws in when the sound is off.
const stroke = '[stroke-dasharray:1_2] [transition:stroke-dashoffset_0.35s_var(--ease),opacity_0.2s] ';
const wave = stroke + 'group-aria-[pressed=false]:opacity-0 group-aria-[pressed=false]:[stroke-dashoffset:1]';
const cross =
  stroke +
  'opacity-0 [stroke-dashoffset:1] group-aria-[pressed=false]:opacity-100 ' +
  'group-aria-[pressed=false]:[stroke-dashoffset:0] group-aria-[pressed=false]:[transition-delay:0.1s]!';

export default function Dock() {
  const [active, setActive] = useState('home');
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(0);
  const [quiet, setQuiet] = useState(muted);
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [pill, setPill] = useState<{ x: number; width: number }>();
  const nav = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const travelling = useRef(0);

  const found = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  // The dock's box springs to the size of whatever is inside; the contents never stretch.
  // Look the contents up each time: a quick close and reopen reuses the element that was fading out.
  useLayoutEffect(() => {
    const content = nav.current!.querySelector<HTMLElement>(search ? '[data-body=palette]' : '[data-body=bar]');
    if (!content) return;
    const measure = () => {
      setSize({ width: content.offsetWidth + 2, height: content.offsetHeight + 2 });
      if (search) return;
      const link = content.querySelector<HTMLElement>('a[aria-current]');
      setPill(link && link.offsetWidth ? { x: link.offsetLeft, width: link.offsetWidth } : undefined);
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(content);
    return () => watcher.disconnect();
  }, [search, active]);

  useEffect(() => {
    const onScroll = () => {
      // While jumping to a section, leave the highlight on the destination.
      if (travelling.current) {
        clearTimeout(travelling.current);
        travelling.current = window.setTimeout(() => {
          travelling.current = 0;
        }, 140);
        return;
      }
      const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      let current = 'home';
      for (const [id] of places)
        if (document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.4) current = id;
      setActive(bottom ? 'contact' : current);
    };
    const onKey = (e: KeyboardEvent) => {
      const blocked = document.getElementById('page')!.inert;
      if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !blocked) {
        e.preventDefault();
        play('click');
        setSearch(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !blocked) {
        e.preventDefault();
        play('click');
        setSearch((s) => !s);
      }
      if (e.key === 'Escape') setSearch(false);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('keydown', onKey);
    };
  }, []);
  useEffect(() => {
    setQuery('');
    setPicked(0);
  }, [search]);
  useEffect(() => {
    document.querySelector('[data-picked]')?.scrollIntoView({ block: 'nearest' });
  }, [picked]);

  function go(id: string) {
    if (places.some(([place]) => place === id)) setActive(id);
    clearTimeout(travelling.current);
    travelling.current = window.setTimeout(() => {
      travelling.current = 0;
    }, 400);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    history.replaceState(null, '', '#' + id);
  }

  function run(href: string) {
    setSearch(false);
    if (href === 'resume:') return openResume();
    if (href === 'copy:') return void navigator.clipboard?.writeText(profile.email).catch(() => {});
    if (href.startsWith('#')) return go(href.slice(1));
    Object.assign(document.createElement('a'), { href, target: '_blank', rel: 'noopener' }).click();
  }

  function onSearchKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPicked((p) => Math.min(found.length - 1, p + 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPicked((p) => Math.max(0, p - 1));
    }
    if (e.key === 'Enter' && found[picked]) {
      play('click');
      run(found[picked].href);
    }
    if (e.key === 'Escape') setTimeout(() => trigger.current?.focus({ preventScroll: true }), 50);
  }

  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1, pointerEvents: 'auto' as const, transition: { duration: 0.18, delay: 0.06 } },
    exit: { opacity: 0, pointerEvents: 'none' as const, transition: { duration: 0.08 } },
  };

  return (
    <div
      data-dock
      className="pointer-events-none fixed inset-x-0 bottom-[calc(14px+env(safe-area-inset-bottom))] z-30 flex justify-center"
    >
      {search && <div className="pointer-events-auto fixed inset-0" onClick={() => setSearch(false)} />}
      <nav ref={nav} className={dock} style={size} aria-label="Sections">
        <AnimatePresence initial={false}>
          {search ? (
            <motion.div
              key="search"
              data-body="palette"
              className={body + ' w-[min(360px,calc(100vw-30px))] p-1.5'}
              {...fade}
            >
              <ul className="max-h-[min(320px,50dvh)] overflow-auto">
                {found.map((c, i) => (
                  <li key={c.label}>
                    <button
                      data-picked={i === picked ? '' : undefined}
                      className="min-h-10 w-full rounded-[10px] px-3.5 text-left text-[14px] data-picked:bg-line"
                      onPointerMove={() => setPicked(i)}
                      onClick={() => run(c.href)}
                    >
                      {c.label}
                    </button>
                  </li>
                ))}
                {!found.length && <li className="px-3.5 py-2.5 text-muted">Nothing matches. Try "projects".</li>}
              </ul>
              <input
                className="mt-1 h-11 w-full rounded-b-[10px] border-t border-line px-3.5 outline-none focus-visible:border-t-accent"
                autoFocus={matchMedia('(pointer: fine)').matches}
                aria-label="Search this site"
                placeholder="Where to?"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPicked(0);
                }}
                onKeyDown={onSearchKey}
              />
            </motion.div>
          ) : (
            <motion.div key="bar" data-body="bar" className={body + ' flex items-center p-1'} {...fade}>
              {pill && (
                <motion.i className="absolute top-1 left-0 h-11 rounded-xl bg-line" initial={false} animate={pill} />
              )}
              {places.map(([id, label]) => {
                // On a phone there is only room for some of the links.
                const spare = id === 'home' || id === 'apps';
                return (
                  <a
                    key={id}
                    href={'#' + id}
                    aria-current={active === id ? 'true' : undefined}
                    className={item + ' grid no-underline' + (spare ? ' phone:hidden' : '')}
                    onClick={(e) => {
                      e.preventDefault();
                      go(id);
                    }}
                  >
                    <span className="relative">{label}</span>
                  </a>
                );
              })}
              <button
                ref={trigger}
                className={item + ' group flex items-center justify-center gap-[7px]'}
                aria-label="Search"
                aria-keyshortcuts="Meta+K Control+K"
                onClick={() => setSearch(true)}
              >
                <svg className={icon + ' group-hover:animate-look'} viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
                <kbd className="relative rounded-md border border-line px-[5px] py-1 font-[Geist,system-ui,sans-serif] text-[11px] leading-none font-medium text-muted normal-nums phone:hidden [@media(hover:none)]:hidden">
                  {/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}
                </kbd>
              </button>
              <button
                className={item + ' group grid'}
                aria-label="Sound"
                aria-pressed={!quiet}
                onClick={() => {
                  setMuted(!quiet);
                  setQuiet(!quiet);
                  if (quiet) play('click');
                }}
              >
                <svg className={icon} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
                  <path className={wave} pathLength={1} d="M15.5 9a4 4 0 0 1 0 6" />
                  <path className={wave + ' [transition-delay:0.07s]!'} pathLength={1} d="M18 6.5a7.5 7.5 0 0 1 0 11" />
                  <path className={cross} pathLength={1} d="m16 9.5 5 5" />
                  <path className={cross} pathLength={1} d="m21 9.5-5 5" />
                </svg>
              </button>
              <button
                className={item + ' grid'}
                aria-label="Switch light or dark theme"
                onClick={(e) => toggleTheme(e.clientX, e.clientY)}
              >
                <svg className={icon} viewBox="0 0 24 24" aria-hidden="true">
                  <mask id="bite" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
                    <rect width="24" height="24" fill="#fff" />
                    <circle
                      className="[transition:translate_0.5s_var(--ease)] light:[translate:10px_-10px]"
                      cx="17"
                      cy="7"
                      r="6.5"
                      fill="#000"
                    />
                  </mask>
                  <g mask="url(#bite)">
                    <circle
                      className="origin-[12px_12px] fill-current stroke-none [transition:scale_0.5s_var(--ease)] light:[scale:0.52]"
                      cx="12"
                      cy="12"
                      r="8.5"
                    />
                  </g>
                  <path
                    className="origin-[12px_12px] -rotate-90 opacity-0 [scale:0.5] [transition:opacity_0.3s,scale_0.5s_var(--ease),rotate_0.6s_var(--ease)] light:rotate-0 light:opacity-100 light:[scale:1]"
                    d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
                  />
                </svg>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
}
