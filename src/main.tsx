import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import App from './App';
import './style.css';
import { listenForClicks } from './sound';

listenForClicks();

// A small hello for anyone who switches tabs.
const title = document.title;
document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Still looking for a backend dev?' : title; });

try { document.documentElement.dataset.theme = localStorage.getItem('theme') ?? 'dark'; } catch { /* storage can be blocked */ }

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 320, damping: 32 }}>
    <App />
  </MotionConfig>,
);

// Any input ends the opening animation at once.
for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
  addEventListener(type, () => document.getAnimations().forEach((a) => {
    if (a instanceof CSSAnimation && a.animationName === 'enter') a.finish();
  }), { passive: true });
}
