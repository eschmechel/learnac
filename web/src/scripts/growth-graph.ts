// The 3D graph on the home page, drawn on a canvas with no library. Everything comes from one number: how far
// you've scrolled through the section. Scrolling turns the stacks and moves from jobs to money to pay.
// There's no perspective and each stack turns on its own spot, so heights stay comparable from every side.
import type { Set as Graph, Stack } from '../words/growth';
import { loop, pixels, still, token, whenSeen } from './motion';

type Rgb = [number, number, number];
interface Paint {
  light: Rgb;
  dark: Rgb;
  top: Rgb;
  /** 1 for a plate that's only expected, which gets an orange outline. */
  outline: number;
}
interface Plate {
  low: number;
  high: number;
  paint: Paint;
}

const TILT = 0.42; // how far we look down on the stacks
const SIN = Math.sin(TILT);
const COS = Math.cos(TILT);
const GAP = 8.4; // between stacks
const FLOOR = 4.3; // radius of the dotted floor
const PLATE = 0.42; // height of one plate
const HALF = 2.6; // half a plate's width
const FALL = 0.42; // seconds a plate takes to land

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const blend = (a: Rgb, b: Rgb, k: number) => a.map((v, i) => mix(v, b[i]!, k)) as Rgb;
const css = (c: Rgb) => `rgb(${c.map(Math.round).join()})`;

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

export function growthGraph(root: HTMLElement) {
  const canvas = root.querySelector('canvas');
  const x = canvas?.getContext('2d');
  if (!canvas || !x) return;
  root.classList.add('live');

  const buttons = [...root.querySelectorAll('button')];
  const texts = [...root.querySelectorAll('[data-text]')];

  const ink = token('ink');
  const font = token('font');
  const rgb = (name: string): Rgb => {
    const hex = parseInt(token(name).slice(1), 16);
    return [hex >> 16, (hex >> 8) & 255, hex & 255];
  };
  const orange = rgb('orange');
  const solid = (name: string): Paint => {
    const c = rgb(name);
    return { light: blend(c, WHITE, 0.12), dark: blend(c, BLACK, name === 'ink' ? 0.35 : 0.19), top: blend(c, WHITE, 0.32), outline: 0 };
  };
  const paints = { ink: solid('ink'), yellow: solid('yellow'), orange: solid('orange') };
  const expected: Paint = { light: WHITE, dark: [255, 226, 215], top: WHITE, outline: 1 };

  const pile = ({ plates, real = Infinity, colour }: Stack) => {
    const out: Plate[] = [];
    const add = (from: number, to: number, paint: Paint) =>
      out.push({ paint, low: PLATE * (from + (to - from) * 0.24), high: PLATE * to });
    const there = Math.min(plates, real);
    for (let n = 0; n < there - 0.01; n++) add(n, Math.min(there, n + 1), paints[colour]);
    const extra = plates - there > 0.01 ? Math.max(1, Math.round(plates - there)) : 0;
    for (let n = 0; n < extra; n++) {
      add(there + ((plates - there) * n) / extra, there + ((plates - there) * (n + 1)) / extra, expected);
    }
    return out;
  };
  const graphs = (JSON.parse(canvas.dataset.sets!) as Graph['stacks'][]).map((stacks) =>
    stacks.map((stack) => ({ name: stack.name, says: stack.says, tall: stack.plates * PLATE, plates: pile(stack) })),
  );

  const startAt = (stack: number, plate: number) => stack * 0.25 + plate * 0.05;
  const landed = graphs[0]!.map(({ plates }, i) => startAt(i, plates.length - 1) + FALL);
  const over = Math.max(...landed) + 0.3;

  const floor: [number, number][] = [];
  for (let a = -4; a <= 4; a += 0.8) {
    for (let b = -4; b <= 4; b += 0.8) if (Math.hypot(a, b) <= FLOOR) floor.push([a, b]);
  }

  let width = 0;
  let height = 0;
  let unit = 0;
  let scale = 1;
  let clock = still ? over : -1; // seconds since the first plate started falling
  let at = 0; // where we are in the section, 0 to 1
  let to = 0; // where the scroll says we should be
  let shown = -1;
  let dirty = true;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const s = pixels();
    if (!w || !h || (w === width && h === height && s === scale)) return;
    [width, height, scale] = [w, h, s];
    canvas.width = Math.round(w * s);
    canvas.height = Math.round(h * s);
    unit = Math.min(w / 25.4, (h - 72) / 13.3);
    dirty = true;
  };

  /** Which two sets we're between, and how far. Money comes in from .22 to .42, pay from .58 to .78. */
  const where = (): [number, number, number] => {
    if (still) return [Math.round(at * 2), Math.round(at * 2), 0];
    const from = at < 0.5 ? 0 : 1;
    return [from, from + 1, ease(clamp((at - (from ? 0.58 : 0.22)) / 0.2))];
  };

  const draw = () => {
    const [from, next, e] = where();
    const angle = 0.61 + (still ? 0 : at * Math.PI);
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const small = Math.max(13, Math.min(19, unit * 0.76));
    const big = Math.max(19, Math.min(40, unit * 1.5));
    const pad = Math.max(0, (height - 72 - unit * 13.3) / 2);
    const ground = height - pad - FLOOR * SIN * unit - small - 16;
    const middle = (i: number) => width / 2 + (i - 1) * GAP * unit;

    x.setTransform(scale, 0, 0, scale, 0, 0);
    x.clearRect(0, 0, width, height);

    // ---------- Work out every plate: where it is, how far it has turned and what colour it is right now
    const tall = [0, 0, 0];
    const queue: (Plate & { stack: number; drop: number; turn: number; alpha: number })[] = [];
    for (let i = 0; i < 3; i++) {
      const a = graphs[from]![i]!.plates;
      const b = graphs[next]![i]!.plates;
      const count = Math.max(a.length, b.length);
      const spare = count - Math.min(a.length, b.length);
      for (let j = 0; j < count; j++) {
        const u = a[j];
        const v = b[j];
        let plate: Plate;
        let drop = 0;
        let turn = angle;
        let alpha = 1;
        if (u && v) {
          plate = {
            low: mix(u.low, v.low, e),
            high: mix(u.high, v.high, e),
            paint: {
              light: blend(u.paint.light, v.paint.light, e),
              dark: blend(u.paint.dark, v.paint.dark, e),
              top: blend(u.paint.top, v.paint.top, e),
              outline: mix(u.paint.outline, v.paint.outline, e),
            },
          };
        } else {
          // One set is taller, so its extra plates drop in or lift off one after another.
          plate = (v ?? u)!;
          const order = (j - count + spare) / spare;
          const k = v ? clamp((e - 0.5 * order) / 0.5) : clamp(1 - (e - 0.5 * (1 - order)) / 0.5);
          if (k <= 0) continue;
          drop = 6 * (1 - k) ** 2;
          turn += (1 - k) * 0.5;
          alpha = Math.min(1, k * 2.5);
        }
        const t = clamp((clock - startAt(i, j)) / FALL);
        if (t <= 0) continue;
        if (t < 1) {
          drop += 9 * (1 - t * t);
          turn += (1 - t) * 0.7;
          alpha *= Math.min(1, t * 4);
        } else if (drop < 0.05) tall[i] = Math.max(tall[i]!, plate.high);
        queue.push({ ...plate, stack: i, drop, turn, alpha });
      }
    }

    // ---------- The floor is dots, and they grow where a stack throws its shadow
    for (let i = 0; i < 3; i++) {
      for (const [a, b] of floor) {
        const X = a * ca - b * sa;
        const Y = a * sa + b * ca;
        let r = 0.085;
        for (let k = 0; tall[i] && k <= tall[i]!; k += 0.4) {
          const u = X - k * 0.42;
          const v = Y + k * 0.3;
          if (Math.abs(u * ca + v * sa) <= HALF && Math.abs(v * ca - u * sa) <= HALF) {
            r = 0.12 + 0.2 * (1 - k / (tall[i]! + 2));
            break;
          }
        }
        x.fillStyle = r > 0.09 ? '#cfc6ba' : '#ddd6cc';
        x.beginPath();
        x.ellipse(middle(i) + X * unit, ground + Y * SIN * unit, r * unit, r * unit * SIN * 1.25, 0, 0, 7);
        x.fill();
      }
    }

    // ---------- Plates from the bottom up: the sides that face you, then the top
    x.lineJoin = 'round';
    for (const { stack, low, high, drop, turn, alpha, paint } of queue) {
      const cw = Math.cos(turn);
      const sw = Math.sin(turn);
      const point = ([a, b]: [number, number], y: number): [number, number] => [
        middle(stack) + (a * cw - b * sw) * unit,
        ground + (a * sw + b * cw) * SIN * unit - (y + drop) * COS * unit,
      ];
      const corners: [number, number][] = [[-HALF, -HALF], [HALF, -HALF], [HALF, HALF], [-HALF, HALF]];
      const face = (points: [number, number][], fill: Rgb) => {
        x.beginPath();
        points.forEach(([a, b], n) => (n ? x.lineTo(a, b) : x.moveTo(a, b)));
        x.closePath();
        x.fillStyle = css(fill);
        x.fill();
        x.strokeStyle = css(blend(fill, orange, paint.outline));
        x.lineWidth = mix(0.6, Math.max(1.1, unit * 0.055), paint.outline);
        x.stroke();
      };
      x.globalAlpha = alpha;
      corners.forEach((corner, n) => {
        const other = corners[(n + 1) % 4]!;
        const nu = (corner[0] + other[0]) / 2 / HALF;
        const nv = (corner[1] + other[1]) / 2 / HALF;
        if (nu * sw + nv * cw > 0.001) {
          face(
            [point(corner, low), point(other, low), point(other, high), point(corner, high)],
            blend(paint.light, paint.dark, (nu * cw - nv * sw + 1) / 2),
          );
        }
      });
      face(corners.map((corner) => point(corner, high)), paint.top);
    }

    // ---------- Names under the stacks, numbers on top
    x.textAlign = 'center';
    x.fillStyle = ink;
    const write = (words: string, i: number, y: number, weight: number, size: number, alpha: number) => {
      if (alpha <= 0) return;
      x.globalAlpha = alpha;
      x.font = `${weight} ${size}px ${font}`;
      x.fillText(words, middle(i), y);
    };
    for (let i = 0; i < 3; i++) {
      const a = graphs[from]![i]!;
      const b = graphs[next]![i]!;
      const top = ground - mix(a.tall, b.tall, e) * COS * unit - 3.68 * SIN * unit - big * 0.46;
      const seen = clamp((clock - landed[i]!) / 0.25);
      if (a.name === b.name) write(a.name, i, height - pad - 8, 600, small, 1);
      else {
        write(a.name, i, height - pad - 8, 600, small, clamp(1 - e * 7));
        write(b.name, i, height - pad - 8, 600, small, clamp(e * 7 - 6));
      }
      write(a.says, i, top, 800, big, seen * clamp(1 - e * 7));
      write(b.says, i, top, 800, big, seen * clamp(e * 7 - 6));
    }
    x.globalAlpha = 1;
  };

  const showText = () => {
    const n = at < 0.32 ? 0 : at < 0.68 ? 1 : 2;
    if (n === shown) return;
    shown = n;
    texts.forEach((text, i) => {
      text.classList.toggle('on', i === n);
      text.setAttribute('aria-hidden', String(i !== n));
    });
    buttons.forEach((button, i) => button.setAttribute('aria-current', String(i === n)));
  };

  const readScroll = () => {
    const rect = root.getBoundingClientRect();
    const length = rect.height - innerHeight;
    to = length > 0 ? clamp(-rect.top / length) : 0;
    if (still && at !== to) {
      at = to;
      dirty = true;
      showText();
    }
  };

  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      const rect = root.getBoundingClientRect();
      scrollTo({
        top: rect.top + scrollY + ((rect.height - innerHeight) * i) / 2,
        behavior: still ? 'auto' : 'smooth',
      });
    }),
  );
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('resize', readScroll);
  new ResizeObserver(resize).observe(canvas);
  // The numbers are drawn in our own font, so draw them again once it arrives.
  document.fonts.load(`800 20px ${font}`).then(() => (dirty = true));

  resize();
  readScroll();
  at = to;
  showText();
  if (!still) whenSeen(canvas, (seen) => { if (seen && clock < 0) clock = 0; }, 0.35);

  loop(canvas, (seconds) => {
    if (!width) return;
    if (clock >= 0 && clock < over) {
      clock = Math.min(over, clock + seconds);
      dirty = true;
    }
    if (at !== to) {
      at += (to - at) * (1 - Math.exp(-9 * seconds));
      if (Math.abs(to - at) < 4e-4) at = to;
      dirty = true;
      showText();
    }
    if (!dirty) return;
    dirty = false;
    draw();
  });
}
