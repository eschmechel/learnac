// Moves the home page map. The player walks a route alone until someone points at the map or uses the arrow keys.
import { height, others, quiet, reach, route, start, step, walls, width } from '../components/home/hero-map';
import { clearing, inWall, sight, walk, type Point } from '../lib/dots';
import { isPaused, loop, pixels, still, token } from './motion';

const DARK = 1.7; // radius of a dot in the dark

export function heroMap(box: HTMLElement) {
  const canvas = document.createElement('canvas');
  const x = canvas.getContext('2d');
  if (!x) return;
  const scale = pixels();
  canvas.width = width * scale;
  canvas.height = height * scale;
  x.scale(scale, scale);

  const colour = {
    ink: token('ink'),
    paper: token('paper'),
    dot: token('dot'),
    yellow: token('yellow'),
    'yellow-mid': token('yellow-mid'),
    orange: token('orange'),
  };
  const map = sight(walls, width, height, 16);
  let player: Point = [...start];
  let goal: Point = [...start];
  let stop = 0;
  let steered = -Infinity;

  // One entry per dot. `r` and `light` ease toward where they should be, so the light looks like it moves.
  const dots: { x: number; y: number; wall: boolean; show: number; r: number; light: number }[] = [];
  for (let b = step / 2; b < height; b += step) {
    for (let a = step / 2; a < width; a += step) {
      const wall = inWall(walls, a, b);
      const show = wall ? 1 : clearing(quiet, a, b);
      if (show >= 0.05) dots.push({ x: a, y: b, wall, show, r: wall ? 7.7 : DARK * show, light: 0 });
    }
  }
  const noticed = others.map(() => 0);

  const circle = (at: Point, r: number) => {
    x.beginPath();
    x.arc(at[0], at[1], r, 0, 7);
  };

  /** `ease` is how much of the way to go this frame. 1 jumps straight there. */
  const draw = (ease: number) => {
    x.clearRect(0, 0, width, height);
    const groups: Record<'ink' | 'dot' | 'yellow' | 'yellow-mid', typeof dots> = {
      ink: [],
      dot: [],
      yellow: [],
      'yellow-mid': [],
    };
    for (const dot of dots) {
      if (dot.wall) {
        groups.ink.push(dot);
        continue;
      }
      const distance = Math.hypot(dot.x - player[0], dot.y - player[1]);
      const lit = distance < reach && map.sees(player, [dot.x + 0.1, dot.y + 0.1]);
      const r = lit ? Math.max(DARK, (1 - distance / reach) * step * 0.475 * dot.show) : DARK * dot.show;
      dot.r += (r - dot.r) * ease;
      dot.light += ((lit ? (distance < reach / 2 ? 2 : 1) : 0) - dot.light) * ease;
      groups[dot.light > 1.4 ? 'yellow' : dot.light > 0.5 ? 'yellow-mid' : 'dot'].push(dot);
    }
    for (const [name, group] of Object.entries(groups)) {
      x.fillStyle = colour[name as keyof typeof groups];
      x.beginPath();
      for (const dot of group) {
        x.moveTo(dot.x + dot.r, dot.y);
        x.arc(dot.x, dot.y, dot.r, 0, 7);
      }
      x.fill();
    }

    others.forEach((at, i) => {
      const seen = map.sees(player, at) && Math.hypot(at[0] - player[0], at[1] - player[1]) < reach;
      noticed[i]! += ((seen ? 1 : 0) - noticed[i]!) * ease;
      circle(at, 19);
      x.setLineDash([1, 8]);
      x.lineCap = 'round';
      x.lineWidth = 3;
      x.fillStyle = colour.paper;
      x.strokeStyle = colour.ink;
      x.fill();
      x.stroke();
      x.setLineDash([]);
      if (noticed[i]! > 0.02) {
        circle(at, 25 * noticed[i]!);
        x.fill();
        x.lineWidth = 1.5;
        x.stroke();
        circle(at, 19 * noticed[i]!);
        x.fillStyle = colour.orange;
        x.fill();
      }
    });

    circle(player, 20);
    x.fillStyle = colour.ink;
    x.fill();
    x.lineWidth = 6;
    x.strokeStyle = colour.paper;
    x.stroke();
  };

  draw(1);
  box.querySelector('svg')?.replaceWith(canvas);

  // ---------- Steering
  const hero = box.closest('section') ?? box;
  const aim = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    // The canvas covers its box, so part of it can be cut off at the sides.
    const k = Math.max(rect.width / width, rect.height / height);
    const at: Point = [
      (event.clientX - rect.left - rect.width / 2) / k + width / 2,
      (event.clientY - rect.top - rect.height / 2) / k + height / 2,
    ];
    steered = performance.now();
    if (map.free(...at)) goal = at;
  };
  if (!still) {
    hero.addEventListener('pointermove', aim);
    hero.addEventListener('pointerdown', aim);
  }

  const arrows: Record<string, Point> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  box.addEventListener('keydown', (event) => {
    const way = arrows[event.key];
    if (!way) return;
    event.preventDefault();
    steered = performance.now();
    player = walk(map, player, [player[0] + way[0] * step, player[1] + way[1] * step], step);
    goal = [...player];
    if (still) draw(1);
  });

  if (still) return;
  let last = 0;
  let settle = 0;
  loop(box, (_, now) => {
    if (now - last < 33) return; // 30 frames a second is plenty for this
    last = now;
    const alone = now - steered > 5000;
    if (alone && isPaused()) {
      // Let the light finish moving, then stop drawing.
      if (settle++ < 15) draw(0.3);
      return;
    }
    settle = 0;
    const left = Math.hypot(goal[0] - player[0], goal[1] - player[1]);
    if (alone && left < 6) {
      stop = (stop + 1) % route.length;
      goal = [...route[stop]!];
    }
    if (left > 0.5) {
      const next = walk(map, player, goal, alone ? 3.2 : Math.min(left * 0.14, 30));
      if (next === player) goal = [...player];
      else player = next;
    }
    draw(0.3);
  });
}
