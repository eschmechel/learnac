// Cheats fall through the stack over and over. Scrolling adds a check, and the scene is drawn from two things:
// which caption you're on, and the clock.
import { stops, X, Y } from '../components/home/checks-stack';
import { isPaused, loop, still } from './motion';

const ROUND = 3.4; // seconds for one trip
const LATE = { honest: 0, speed: 0.8, wall: 1.7, aim: 2.5 };
const ease = (k: number) => (k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k));

export function checksStack(root: HTMLElement) {
  if (still) return; // the drawing already shows how it ends, with every check in place
  root.classList.add('live');
  const captions = [...root.querySelectorAll<HTMLElement>('[data-caption]')];
  const plates = [...root.querySelectorAll<SVGElement>('[data-step]')];
  const packets = [...root.querySelectorAll<SVGElement>('[data-packet]')];
  let step = -1;
  let clock = 0;

  const readScroll = () => {
    const line = innerHeight * (innerWidth <= 860 ? 0.78 : 0.42);
    const now = Math.max(0, captions.findLastIndex((caption) => caption.getBoundingClientRect().top < line));
    if (now === step) return;
    step = now;
    for (const plate of plates) plate.classList.toggle('away', Number(plate.dataset.step) > step);
    draw();
  };

  const flash = (plate: string, amount: number) =>
    root.querySelector(`[data-plate="${plate}"] .flash`)?.setAttribute('opacity', Math.max(0, amount).toFixed(2));

  function draw() {
    const glow = { move: 0, fog: 0, log: 0 };
    for (const packet of packets) {
      const kind = packet.dataset.packet as keyof typeof X;
      const t = ((clock + ROUND - LATE[kind]) % ROUND) / ROUND;
      // A wallhack goes the other way: it reads what the server sends down to your PC.
      const [from, to] = kind === 'wall' ? [Y.match, Y.game] : [Y.game, Y.match];
      const stop = kind === 'speed' && step >= 1 ? stops.speed : kind === 'wall' && step >= 2 ? stops.wall : null;
      let y: number;
      let alpha = 1;
      let hit = false;
      if (stop === null) {
        y = from + (to - from) * ease(t / 0.8);
        if (t > 0.86) alpha = 1 - (t - 0.86) / 0.12;
      } else {
        y = from + (stop - from) * ease(t / 0.42);
        if (t > 0.42) {
          hit = true;
          y = stop + (from - stop) * 0.12 * Math.sin(ease((t - 0.42) / 0.3) * Math.PI);
          glow[kind === 'speed' ? 'move' : 'fog'] = 0.75 - (t - 0.42) * 2.2;
          if (t > 0.8) alpha = 1 - (t - 0.8) / 0.16;
        }
      }
      if (t < 0.06) alpha = t / 0.06;
      packet.setAttribute('transform', `translate(${X[kind]} ${y.toFixed(1)})`);
      packet.setAttribute('opacity', Math.max(0, alpha).toFixed(2));
      packet.querySelector('.stopped')?.classList.toggle('on', hit);
      const flag = packet.querySelector('.flag');
      if (flag) {
        const caught = step >= 3 && y > Y.log;
        flag.classList.toggle('on', caught);
        if (caught) glow.log = 0.75 - (y - Y.log) / 110;
      }
    }
    for (const [plate, amount] of Object.entries(glow)) flash(plate, amount);
  }

  addEventListener('scroll', () => requestAnimationFrame(readScroll), { passive: true });
  addEventListener('resize', readScroll);
  readScroll();
  loop(root, (seconds) => {
    if (isPaused()) return;
    clock += seconds;
    draw();
  });
}
