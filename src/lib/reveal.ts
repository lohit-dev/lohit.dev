// Each block animates in the first time enough of it is in view. Anything already on screen is left alone.
export function revealOnScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const targets = document.querySelectorAll<HTMLElement>(
    'section:not(#work) > h2, .xp > p, .xp li, .cards > *, .rows > li, #stack > .tray, .graph, #open-source > p, #about > p, .deck, .counter, footer > *',
  );
  const timers: number[] = [];
  const watcher = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, i) => {
          const el = e.target as HTMLElement;
          el.style.setProperty('--delay', i * 90 + 'ms');
          el.classList.add('shown');
          timers.push(window.setTimeout(() => el.classList.remove('rise', 'shown'), 1800 + i * 90));
          watcher.unobserve(el);
        });
    },
    { rootMargin: '0px 0px -90px 0px', threshold: 0.15 },
  );
  targets.forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('rise');
    watcher.observe(el);
  });
  return () => {
    watcher.disconnect();
    timers.forEach(clearTimeout);
    targets.forEach((el) => el.classList.remove('rise', 'shown'));
  };
}
