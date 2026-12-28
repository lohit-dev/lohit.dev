import { flushSync } from 'react-dom';
import { prefersStill } from './media';
import { read, write } from './storage';

export function loadTheme() {
  document.documentElement.dataset.theme = read('theme') ?? 'dark';
}

// The new theme spreads out from the point that was clicked, where the browser can do that.
export function toggleTheme(x: number, y: number) {
  const root = document.documentElement;
  const light = root.dataset.theme === 'light';
  const apply = () => {
    root.dataset.theme = light ? 'dark' : 'light';
    write('theme', root.dataset.theme);
  };
  root.style.setProperty('--tx', x + 'px');
  root.style.setProperty('--ty', y + 'px');
  if (!document.startViewTransition || prefersStill()) return apply();
  document.startViewTransition(() => flushSync(apply));
}
