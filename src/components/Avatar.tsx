import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { animate, AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import front from '../assets/avatar-front.webp';
import back from '../assets/avatar-back.webp';
import { buzz, thud } from '../sound';
import { party } from '../party';
import { GRAVITY, STEP, step, type Ball, type Court, type Hit } from '../hoop';

const POWER = 10, REACH = 170, SMALL = 0.5;
type Point = { x: number; y: number };

// The throw is the pull, reversed: like a slingshot, and capped so it can't leave the planet.
function launch(pull: Point) {
  const length = Math.hypot(pull.x, pull.y), scale = Math.min(1, REACH / (length || 1)) * POWER;
  return { x: -pull.x * scale, y: -pull.y * scale };
}

// A two-sided coin: press to turn it over, or pull it back and let go at the hoop.
export default function Avatar() {
  const [flipped, setFlipped] = useState(false);
  const [game, setGame] = useState(false);
  const [call, setCall] = useState('pull & let go');
  const [flying, setFlying] = useState(false);
  const streak = useRef(0);
  const [kick, setKick] = useState(0);
  const [swish, setSwish] = useState(0);
  const [spot, setSpot] = useState({ right: 18, top: 14 });
  const [aim, setAim] = useState<{ home: Point; ball: Point } | null>(null);
  const dragged = useRef(false);
  const coin = useRef<HTMLButtonElement>(null);
  const hoop = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const hide = useRef(0);
  const x = useMotionValue(0), y = useMotionValue(0), size = useMotionValue(1);
  const tilt = useSpring(useTransform(useVelocity(x), [-1500, 1500], [-28, 28]), { stiffness: 260, damping: 9 });
  const spin = useMotionValue(0);
  const turn = useTransform(() => (flying ? spin.get() : tilt.get()));

  useEffect(() => () => { cancelAnimationFrame(frame.current); clearTimeout(hide.current); }, []);

  const centre = () => {
    const box = coin.current!.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 };
  };

  function goHome(made: boolean) {
    const spring = { type: 'spring' as const, stiffness: 220, damping: 22 };
    setFlying(false);
    animate(x, 0, spring); animate(y, 0, spring); animate(size, 1, spring);
    // Unwind the spin the short way round.
    spin.set(((spin.get() % 360) + 540) % 360 - 180);
    animate(spin, 0, spring);
    clearTimeout(hide.current);
    // After a basket the hoop moves somewhere else for the next go.
    if (made) hide.current = window.setTimeout(() => {
      setSpot({ right: 4 + Math.random() * Math.min(150, innerWidth * 0.18), top: 4 + Math.random() * 36 });
      hide.current = window.setTimeout(() => setGame(false), 12000);
    }, 500);
    else hide.current = window.setTimeout(() => setGame(false), 12000);
  }

  function court(): Court {
    const net = hoop.current!.querySelector('svg')!.getBoundingClientRect();
    return { width: document.documentElement.clientWidth, floor: innerHeight - 6, rimLeft: net.left + 8, rimY: net.top + 46, boardX: net.left + 96, boardTop: net.top - 10, boardBottom: net.top + 56 };
  }

  // In flight: fixed small steps, so a fast ball can't pass through the rim on a slow frame.
  function fly(vx: number, vy: number) {
    const start = centre();
    const ball: Ball = { x: start.x, y: start.y, vx, vy, r: start.r };
    let last = performance.now(), owed = 0, age = 0, bounces = 0, scored = false, clean = true, banked = false, shown = { x: start.x, y: start.y };
    setFlying(true);
    spin.set(tilt.get());

    function hear([kind, force]: [Hit, number]) {
      if (kind === 'basket') {
        scored = true;
        buzz([25, 40, 45]);
        streak.current += 1;
        setSwish((n) => n + 1);
        setCall(streak.current > 1 ? streak.current + ' in a row!' : banked ? 'off the glass!' : clean ? 'swish!' : 'it dropped!');
        const ring = court();
        party((ring.rimLeft + ring.boardX) / 2, ring.rimY, true);
        return;
      }
      if (force < 90) return;
      if (kind === 'rim' || kind === 'board') { clean = false; banked ||= kind === 'board'; setKick((n) => n + 1); }
      if (kind === 'floor') bounces += 1;
      thud(kind === 'rim' ? 520 : kind === 'board' ? 240 : 130, force);
    }

    function tick(now: number) {
      owed = Math.min(0.05, owed + (now - last) / 1000);
      last = now;
      // Read the hoop every frame, so scrolling mid-shot keeps the rim where it is drawn.
      const ring = court();
      while (owed >= STEP) {
        step(ball, ring, scored).forEach(hear);
        spin.set(spin.get() + (ball.vx / ball.r) * STEP * (180 / Math.PI));
        owed -= STEP; age += STEP;
      }
      x.set(x.get() + ball.x - shown.x); y.set(y.get() + ball.y - shown.y);
      shown = { x: ball.x, y: ball.y };
      if (age < 3.5 && bounces < 3) frame.current = requestAnimationFrame(tick);
      else {
        if (!scored) { streak.current = 0; setCall(clean ? 'try again' : 'so close!'); }
        goHome(scored);
      }
    }
    frame.current = requestAnimationFrame(tick);
  }

  const track = () => {
    const ball = centre();
    setAim({ home: { x: ball.x - x.get(), y: ball.y - y.get() }, ball });
  };

  const speed = aim && launch({ x: aim.ball.x - aim.home.x, y: aim.ball.y - aim.home.y });

  return (
    <>
      <AnimatePresence>
        {game && (
          <motion.div ref={hoop} className="hoop" style={spot} aria-hidden="true" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.4 }}>
            <svg viewBox="0 0 110 86" width="110" height="86">
              <path className="board" d="M96 -10v66" />
              <path d="M99 30h9" />
              <motion.g key={'net' + swish} style={{ originX: 0.5, originY: 0 }} initial={swish ? { scaleY: 1.5, scaleX: 0.86 } : false} animate={{ scaleY: 1, scaleX: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 8 }}>
                <path className="net" d="M10 47l16 29h53l16-29M28 47l10 29M52 47v29M76 47l-10 29M19 62h67" />
              </motion.g>
              <motion.path key={'rim' + kick} className="rim" d="M8 46h88" initial={kick ? { y: 3 } : false} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 700, damping: 9 }} />
              <circle className="tip" cx="8" cy="46" r="3" />
            </svg>
            <b>{call}</b>
          </motion.div>
        )}
      </AnimatePresence>
      {aim && speed && createPortal(
        <svg className="aim" aria-hidden="true">
          {/* Only the start of the throw, and less of it with each basket in a row. */}
          {Array.from({ length: Math.max(3, 6 - streak.current) }, (_, i) => {
            const t = (i + 1) * 0.033;
            return <circle key={i} cx={aim.ball.x + speed.x * t} cy={aim.ball.y + speed.y * t + (GRAVITY * t * t) / 2} r={4 - i * 0.4} opacity={1 - i * 0.13} />;
          })}
        </svg>, document.body)}
      <motion.button
        ref={coin} className="avatar" aria-label="Flip the picture. It can also be pulled back and thrown." aria-pressed={flipped}
        drag dragMomentum={false} dragConstraints={{ left: -REACH, right: REACH, top: -REACH, bottom: REACH }} dragElastic={0.15}
        style={{ x, y, rotate: turn, scale: size, zIndex: flying ? 35 : 5 }}
        onPointerDown={() => { dragged.current = false; setFlying(false); cancelAnimationFrame(frame.current); clearTimeout(hide.current); x.stop(); y.stop(); }}
        onDragStart={() => { dragged.current = true; setGame(true); animate(size, SMALL); }}
        onDrag={track}
        onDragEnd={() => {
          setAim(null);
          const pull = { x: x.get(), y: y.get() };
          if (Math.hypot(pull.x, pull.y) < 16) return goHome(false);
          const v = launch(pull);
          fly(v.x, v.y);
        }}
        onClick={() => { if (!dragged.current) setFlipped(!flipped); }}
      >
        <motion.span className="coin" initial={false} animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 130, damping: 15 }}>
          <span className="face"><img src={front} alt="" draggable={false} /></span>
          <span className="face back"><img src={back} alt="" draggable={false} /></span>
        </motion.span>
      </motion.button>
    </>
  );
}
