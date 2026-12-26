import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { profile, projects } from '../data';
import { muted, play, setMuted } from '../sound';
import { openResume } from './Resume';

const places = [['home', 'Home'], ['work', 'Work'], ['projects', 'Projects'], ['apps', 'Apps'], ['contact', 'Contact']];
const commands: { label: string; href: string }[] = [
  { label: 'View résumé', href: 'resume:' },
  { label: 'Copy email address', href: 'copy:' },
  { label: 'Email me', href: 'mailto:' + profile.email },
  ...places.map(([id, label]) => ({ label, href: '#' + id })),
  { label: 'Open source', href: '#open-source' },
  { label: 'Education and awards', href: '#education' },
  { label: 'Off the keyboard', href: '#about' },
  ...projects.map((p) => ({ label: p.name + ' code', href: p.links[0][1] })),
  { label: 'GitHub', href: profile.github },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'LeetCode', href: profile.leetcode },
];

function toggleTheme(e: React.MouseEvent) {
  const root = document.documentElement;
  const light = root.dataset.theme === 'light';
  const apply = () => {
    root.dataset.theme = light ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage can be blocked */ }
  };
  root.style.setProperty('--tx', e.clientX + 'px');
  root.style.setProperty('--ty', e.clientY + 'px');
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
  document.startViewTransition(() => flushSync(apply));
}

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
    const content = nav.current!.querySelector<HTMLElement>(search ? '.dock-body.palette' : '.dock-body.bar');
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
        travelling.current = window.setTimeout(() => { travelling.current = 0; }, 140);
        return;
      }
      const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      let current = 'home';
      for (const [id] of places) if (document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.4) current = id;
      setActive(bottom ? 'contact' : current);
    };
    const onKey = (e: KeyboardEvent) => {
      const blocked = document.getElementById('page')!.inert;
      if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !blocked) { e.preventDefault(); play('click'); setSearch(true); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !blocked) { e.preventDefault(); play('click'); setSearch((s) => !s); }
      if (e.key === 'Escape') setSearch(false);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', onKey);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); };
  }, []);
  useEffect(() => { setQuery(''); setPicked(0); }, [search]);
  useEffect(() => { document.querySelector('.palette .picked')?.scrollIntoView({ block: 'nearest' }); }, [picked]);

  function go(id: string) {
    if (places.some(([place]) => place === id)) setActive(id);
    clearTimeout(travelling.current);
    travelling.current = window.setTimeout(() => { travelling.current = 0; }, 400);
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

  const fade = { initial: { opacity: 0 }, animate: { opacity: 1, pointerEvents: 'auto' as const, transition: { duration: 0.18, delay: 0.06 } }, exit: { opacity: 0, pointerEvents: 'none' as const, transition: { duration: 0.08 } } };

  return (
    <div className="dock-wrap">
      {search && <div className="dismiss" onClick={() => setSearch(false)} />}
      <nav ref={nav} className="dock" style={size} aria-label="Sections">
        <AnimatePresence initial={false}>
          {search ? (
            <motion.div key="search" className="dock-body palette" {...fade}>
              <ul>
                {found.map((c, i) => (
                  <li key={c.label}>
                    <button className={i === picked ? 'picked' : ''} onPointerMove={() => setPicked(i)} onClick={() => run(c.href)}>{c.label}</button>
                  </li>
                ))}
                {!found.length && <li className="none">Nothing matches. Try "projects".</li>}
              </ul>
              <input
                autoFocus={matchMedia('(pointer: fine)').matches} aria-label="Search this site" placeholder="Where to?" value={query}
                onChange={(e) => { setQuery(e.target.value); setPicked(0); }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setPicked((p) => Math.min(found.length - 1, p + 1)); }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setPicked((p) => Math.max(0, p - 1)); }
                  if (e.key === 'Enter' && found[picked]) { play('click'); run(found[picked].href); }
                  if (e.key === 'Escape') setTimeout(() => trigger.current?.focus({ preventScroll: true }), 50);
                }}
              />
            </motion.div>
          ) : (
            <motion.div key="bar" className="dock-body bar" {...fade}>
              {pill && <motion.i className="here" initial={false} animate={pill} />}
              {places.map(([id, label]) => (
                <a key={id} href={'#' + id} aria-current={active === id ? 'true' : undefined} className={id === 'home' || id === 'apps' ? 'extra' : ''}
                  onClick={(e) => { e.preventDefault(); go(id); }}>
                  <span>{label}</span>
                </a>
              ))}
              <button ref={trigger} className="find" aria-label="Search" aria-keyshortcuts="Meta+K Control+K" onClick={() => setSearch(true)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
                <kbd>{/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
              </button>
              <button aria-label="Sound" aria-pressed={!quiet} onClick={() => { setMuted(!quiet); setQuiet(!quiet); if (quiet) play('click'); }}>
                <svg className="speaker" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />
                  <path className="wave" pathLength={1} d="M15.5 9a4 4 0 0 1 0 6" />
                  <path className="wave far" pathLength={1} d="M18 6.5a7.5 7.5 0 0 1 0 11" />
                  <path className="cross" pathLength={1} d="m16 9.5 5 5" />
                  <path className="cross" pathLength={1} d="m21 9.5-5 5" />
                </svg>
              </button>
              <button aria-label="Switch light or dark theme" onClick={toggleTheme}>
                <svg className="sunmoon" viewBox="0 0 24 24" aria-hidden="true">
                  <mask id="bite" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
                    <rect width="24" height="24" fill="#fff" />
                    <circle className="bite" cx="17" cy="7" r="6.5" fill="#000" />
                  </mask>
                  <g mask="url(#bite)"><circle className="orb" cx="12" cy="12" r="8.5" /></g>
                  <path className="rays" d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
                </svg>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
}
