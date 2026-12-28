import { prefersStill } from './media';
import { read, write } from './storage';

// Decided once, before the first paint, so the page underneath knows to wait.
export const introPlays = !location.hash && !prefersStill() && !read('intro', true);
if (introPlays) document.documentElement.dataset.intro = '';

export function endIntro() {
  delete document.documentElement.dataset.intro;
  write('intro', '1', true);
}
