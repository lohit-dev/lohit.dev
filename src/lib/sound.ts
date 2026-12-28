import { isTouch } from './media';
import { read, write } from './storage';

// A synthesised mouse click, so there are no audio files to load.
let ctx: AudioContext | undefined;
export const muted = () => read('sound') === 'off';
export const setMuted = (off: boolean) => write('sound', off ? 'off' : 'on');

let out: GainNode;
function setup() {
  ctx = new AudioContext();
  out = ctx.createGain();
  out.gain.value = 0.9;
  out.connect(ctx.destination);
}

// One switch contact: a very short burst of noise for the snap, and a tiny damped body under it.
function contact(snap: number, body: number, volume: number, start = 0) {
  const t = ctx!.currentTime + start,
    rate = ctx!.sampleRate;
  const samples = Math.floor(rate * 0.008),
    buffer = ctx!.createBuffer(1, samples, rate),
    data = buffer.getChannelData(0);
  for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rate * 0.0009));
  const source = ctx!.createBufferSource(),
    band = ctx!.createBiquadFilter(),
    gain = ctx!.createGain();
  source.buffer = buffer;
  band.type = 'bandpass';
  band.frequency.value = snap;
  band.Q.value = 1.1;
  gain.gain.value = volume;
  source.connect(band).connect(gain).connect(out);
  source.start(t);
  const osc = ctx!.createOscillator(),
    ring = ctx!.createGain();
  osc.frequency.value = body;
  ring.gain.setValueAtTime(volume * 0.1, t);
  ring.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
  osc.connect(ring).connect(out);
  osc.start(t);
  osc.stop(t + 0.015);
}

// A mouse clicks twice: a firm one going down and a lighter, higher one coming back up.
export function play(part: 'press' | 'release' | 'click') {
  if (muted() || !window.AudioContext) return;
  if (!ctx) setup();
  void ctx!.resume();
  const vary = 0.97 + Math.random() * 0.06;
  if (part !== 'release') contact(3400 * vary, 1500 * vary, 0.55);
  if (part !== 'press') contact(4600 * vary, 2100 * vary, 0.3, part === 'click' ? 0.07 : 0);
}

// A tap you can feel, on phones that let a page vibrate. Elsewhere this does nothing.
export function buzz(pattern: number | number[]) {
  if (isTouch()) navigator.vibrate?.(pattern);
}

// The ball hitting something: lower for the floor, brighter for the rim, louder the harder it lands.
let lastThud = 0;
export function thud(pitch: number, force: number) {
  buzz(Math.round(Math.min(25, 6 + force / 100)));
  if (muted() || !ctx || ctx.state !== 'running' || ctx.currentTime - lastThud < 0.06) return;
  lastThud = ctx.currentTime;
  const t = ctx.currentTime,
    osc = ctx.createOscillator(),
    gain = ctx.createGain();
  osc.frequency.setValueAtTime(pitch, t);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.6, t + 0.09);
  gain.gain.setValueAtTime(Math.min(0.3, force / 4000), t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + 0.12);
}

// Every click anywhere makes the sound, not only the ones that land on a control.
export function listenForClicks() {
  let pressed = false;
  // A phone only lets audio start from a finished touch, and a throw is a drag that never becomes a click.
  addEventListener(
    'touchend',
    () => {
      if (muted() || !window.AudioContext) return;
      if (!ctx) setup();
      void ctx!.resume();
    },
    true,
  );
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse') {
        pressed = true;
        play('press');
      }
    },
    true,
  );
  addEventListener(
    'pointerup',
    () => {
      if (pressed) play('release');
      pressed = false;
    },
    true,
  );
  addEventListener(
    'pointercancel',
    () => {
      pressed = false;
    },
    true,
  );
  // Touch and keyboard get both halves together, and only once the tap has really happened.
  addEventListener(
    'click',
    (e) => {
      if (e.isTrusted && (e as PointerEvent).pointerType !== 'mouse') play('click');
    },
    true,
  );
}
