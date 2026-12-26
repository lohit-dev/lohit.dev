import confetti from 'canvas-confetti';
import { celebrate } from './sound';

// Holiday pieces in the last weeks of the year, party pieces the rest of the time.
const today = new Date();
const festive = today.getMonth() === 11 || (today.getMonth() === 0 && today.getDate() <= 6);
const SIZE = 4.8;
let pieces: confetti.Shape[] | undefined;

function shapes() {
  if (pieces) return pieces;
  try {
    const emoji = festive ? ['🎅', '🔔', '🎁', '⭐', '❄️', '🦌', '🎄'] : ['🎉', '⭐', '🏀', '🎈', '🎁', '✨'];
    pieces = emoji.map((text) => confetti.shapeFromText({ text, scalar: SIZE }));
  } catch {
    pieces = ['square', 'circle', 'star'];
  }
  return pieces;
}

// A burst from wherever the good thing happened, then a shower over the whole screen.
export function party(x: number, y: number, big = false) {
  celebrate();
  const shared = { disableForReducedMotion: true, zIndex: 200 };
  const streamer = confetti.shapeFromPath({ path: 'M0 0h1v12h-1z' });
  confetti({ ...shared, shapes: shapes(), scalar: SIZE, particleCount: big ? 28 : 16, spread: 100, startVelocity: 34, origin: { x: x / innerWidth, y: y / innerHeight } });
  for (let wave = 0; wave < (big ? 6 : 4); wave++) {
    setTimeout(() => {
      for (let column = 0; column < 6; column++) {
        const rain = { ...shared, angle: 270, spread: 60, startVelocity: 14, gravity: 0.75, ticks: 420, origin: { x: (column + Math.random()) / 6, y: -0.08 } };
        confetti({ ...rain, shapes: shapes(), scalar: SIZE, particleCount: 2, drift: Math.random() - 0.5 });
        confetti({ ...rain, shapes: [streamer], colors: ['#d9b26f', '#8fb8a8'], scalar: 1.6, particleCount: 1 });
      }
    }, wave * 170);
  }
}
