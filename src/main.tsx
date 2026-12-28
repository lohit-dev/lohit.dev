import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import App from './App';
import './styles/index.css';
import { listenForClicks } from './lib/sound';
import { loadTheme } from './lib/theme';

listenForClicks();

// A small hello for anyone who switches tabs.
const title = document.title;
document.addEventListener('visibilitychange', () => {
  document.title = document.hidden ? 'Still looking for a backend dev?' : title;
});

loadTheme();

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 320, damping: 32 }}>
    <App />
  </MotionConfig>,
);

// Any input ends the opening animation at once.
for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
  addEventListener(
    type,
    () =>
      document.getAnimations().forEach((a) => {
        if (a instanceof CSSAnimation && a.animationName === 'enter') a.finish();
      }),
    { passive: true },
  );
}
