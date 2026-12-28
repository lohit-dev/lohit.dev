import confetti from 'canvas-confetti';

const colors = ['#8fb8a8', '#d9b26f', '#c98484', '#9db4d8', '#b69ad1'];
const shared = { colors, disableForReducedMotion: true, zIndex: 200 };

// Paper confetti from wherever the good thing happened. A big one also fires from both corners and drizzles from the top.
export function party(x: number, y: number, big = false) {
  confetti({
    ...shared,
    particleCount: big ? 80 : 45,
    spread: big ? 100 : 60,
    startVelocity: big ? 40 : 30,
    origin: { x: x / innerWidth, y: y / innerHeight },
  });
  if (!big) return;
  for (const [wave, delay] of [0, 260].entries()) {
    setTimeout(() => {
      for (const side of [0, 1])
        confetti({
          ...shared,
          particleCount: 60 - wave * 20,
          angle: side ? 118 : 62,
          spread: 62,
          startVelocity: 62 - wave * 10,
          scalar: 1.1,
          origin: { x: side, y: 0.95 },
        });
    }, delay);
  }
  for (let i = 0; i < 24; i++) {
    setTimeout(
      () =>
        confetti({
          ...shared,
          particleCount: 3,
          angle: 270,
          spread: 50,
          startVelocity: 12,
          gravity: 0.7,
          ticks: 320,
          drift: Math.random() - 0.5,
          scalar: 0.7 + Math.random() * 0.6,
          origin: { x: Math.random(), y: -0.05 },
        }),
      300 + i * 45,
    );
  }
}
