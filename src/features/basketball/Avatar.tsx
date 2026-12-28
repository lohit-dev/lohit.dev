import { useEffect, useRef, useState } from 'react';
import { animate, AnimatePresence, motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react';
import front from '../../assets/avatar-front.webp';
import back from '../../assets/avatar-back.webp';
import { fly, type Shot } from './flight';
import { courtAround, nextSpot } from './physics';
import { party } from '../../lib/party';
import { launch, REACH, type Point } from './sling';
import { buzz, thud } from '../../lib/sound';
import AimGuide from './AimGuide';
import Hoop from './Hoop';

const SMALL = 0.5;
// One side of the coin.
const face =
  'absolute inset-0 grid place-items-center overflow-hidden rounded-[50%] bg-black [backface-visibility:hidden]';
const PITCH = { rim: 520, board: 240, floor: 130, wall: 130 };
// How long an unused hoop stays up.
const LINGER = 6000;

// The same angle, written between -180 and 180 degrees.
function shortest(degrees: number) {
  let angle = degrees % 360;
  if (angle > 180) angle -= 360;
  if (angle < -180) angle += 360;
  return angle;
}

function praise(streak: number, shot: Shot) {
  if (streak > 1) return streak + ' in a row!';
  if (shot.banked) return 'off the glass!';
  return shot.clean ? 'swish!' : 'it dropped!';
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
  const [aim, setAim] = useState<{ from: Point; speed: Point } | null>(null);
  const dragged = useRef(false);
  const coin = useRef<HTMLButtonElement>(null);
  const hoop = useRef<HTMLDivElement>(null);
  const stop = useRef(() => {});
  const timer = useRef(0);
  const x = useMotionValue(0),
    y = useMotionValue(0),
    size = useMotionValue(1);
  const tilt = useSpring(useTransform(useVelocity(x), [-1500, 1500], [-28, 28]), { stiffness: 260, damping: 9 });
  const spin = useMotionValue(0);
  const turn = useTransform(() => (flying ? spin.get() : tilt.get()));

  useEffect(
    () => () => {
      stop.current();
      clearTimeout(timer.current);
    },
    [],
  );

  function centre() {
    const box = coin.current!.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, r: box.width / 2 };
  }

  function putAwaySoon() {
    timer.current = window.setTimeout(() => setGame(false), LINGER);
  }

  function goHome(scored: boolean) {
    const spring = { type: 'spring' as const, stiffness: 220, damping: 22 };
    setFlying(false);
    animate(x, 0, spring);
    animate(y, 0, spring);
    animate(size, 1, spring);
    // Unwind the spin the short way round.
    spin.set(shortest(spin.get()));
    animate(spin, 0, spring);
    clearTimeout(timer.current);
    if (!scored) return putAwaySoon();
    // After a basket the hoop moves somewhere else for the next go.
    timer.current = window.setTimeout(() => {
      setSpot((from) => nextSpot(from, innerWidth));
      putAwaySoon();
    }, 600);
  }

  function shoot(speed: Point) {
    const start = centre();
    setFlying(true);
    spin.set(tilt.get());
    stop.current = fly({ ...start, vx: speed.x, vy: speed.y }, () => courtAround(hoop.current!), {
      move(dx, dy, degrees) {
        x.set(x.get() + dx);
        y.set(y.get() + dy);
        spin.set(spin.get() + degrees);
      },
      hit(kind, force, shot) {
        if (kind === 'basket') {
          buzz([25, 40, 45]);
          streak.current += 1;
          setSwish((n) => n + 1);
          setCall(praise(streak.current, shot));
          const ring = courtAround(hoop.current!);
          party((ring.rimLeft + ring.boardX) / 2, ring.rimY, true);
          return;
        }
        if (kind === 'rim' || kind === 'board') setKick((n) => n + 1);
        thud(PITCH[kind], force);
      },
      end(shot) {
        if (!shot.scored) {
          streak.current = 0;
          setCall(shot.clean ? 'try again' : 'so close!');
        }
        goHome(shot.scored);
      },
    });
  }

  return (
    <>
      <AnimatePresence>{game && <Hoop ref={hoop} spot={spot} call={call} swish={swish} kick={kick} />}</AnimatePresence>
      {aim && <AimGuide from={aim.from} speed={aim.speed} streak={streak.current} />}
      <motion.button
        ref={coin}
        data-avatar
        className="absolute bottom-0 left-4.5 z-5 grid size-23 cursor-pointer place-items-center rounded-[50%] border border-line bg-page p-0 [box-shadow:0_0_0_5px_var(--bg)] [perspective:600px]"
        aria-label="Flip the picture. It can also be pulled back and thrown."
        aria-pressed={flipped}
        drag
        dragMomentum={false}
        dragConstraints={{ left: -REACH, right: REACH, top: -REACH, bottom: REACH }}
        dragElastic={0.15}
        style={{ x, y, rotate: turn, scale: size, zIndex: flying ? 35 : 5 }}
        onPointerDown={() => {
          dragged.current = false;
          setFlying(false);
          stop.current();
          clearTimeout(timer.current);
          x.stop();
          y.stop();
        }}
        onDragStart={() => {
          dragged.current = true;
          setGame(true);
          animate(size, SMALL);
        }}
        onDrag={() => setAim({ from: centre(), speed: launch({ x: x.get(), y: y.get() }) })}
        onDragEnd={() => {
          setAim(null);
          const pull = { x: x.get(), y: y.get() };
          if (Math.hypot(pull.x, pull.y) < 16) return goHome(false);
          shoot(launch(pull));
        }}
        onClick={() => {
          if (!dragged.current) setFlipped(!flipped);
        }}
      >
        <motion.span
          className="pointer-events-none relative block size-full [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 130, damping: 15 }}
        >
          <span className={face}>
            <img className="size-full object-cover" src={front} alt="" draggable={false} />
          </span>
          <span className={face + ' [transform:rotateY(180deg)]'}>
            <img className="size-full object-cover" src={back} alt="" draggable={false} />
          </span>
        </motion.span>
      </motion.button>
    </>
  );
}
