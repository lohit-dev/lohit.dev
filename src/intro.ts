function firstVisit() {
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try { return !sessionStorage.getItem('intro'); } catch { return true; }
}

// Decided once, before the first paint, so the page underneath knows to wait.
export const introPlays = firstVisit();
if (introPlays) document.documentElement.dataset.intro = '';
