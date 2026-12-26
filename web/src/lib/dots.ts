// The dot map: walls stop the light, and the dots a player can see swell yellow.
// Everything here returns plain numbers or SVG text, so it runs at build time and in the browser alike.
// Colours are the names from styles/tokens.css.

export type Point = [x: number, y: number];
export type Wall = [x: number, y: number, width: number, height: number];

/** Line of sight on a map with walls. `margin` is how close to a wall you can stand. */
export function sight(walls: Wall[], width: number, height: number, margin = 16) {
  const boxes: Wall[] = [[0, 0, width, height], ...walls];
  const edges = boxes.flatMap(([x, y, w, h]) => {
    const corners: Point[] = [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
    return corners.map((corner, i): [Point, Point] => [corner, corners[(i + 1) % 4]!]);
  });

  /** How far a ray gets before it hits something. */
  const cast = (from: Point, angle: number) => {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let nearest = Infinity;
    for (const [[ax, ay], [bx, by]] of edges) {
      const ex = bx - ax;
      const ey = by - ay;
      const cross = dx * ey - dy * ex;
      if (Math.abs(cross) < 1e-9) continue;
      const along = ((ax - from[0]) * ey - (ay - from[1]) * ex) / cross;
      const across = ((ax - from[0]) * dy - (ay - from[1]) * dx) / cross;
      if (along > 0 && across >= 0 && across <= 1 && along < nearest) nearest = along;
    }
    return nearest;
  };

  return {
    sees: (from: Point, to: Point) =>
      cast(from, Math.atan2(to[1] - from[1], to[0] - from[0])) > Math.hypot(from[0] - to[0], from[1] - to[1]),
    /** Is there room to stand here? */
    free: (x: number, y: number) =>
      x > margin &&
      y > margin &&
      x < width - margin &&
      y < height - margin &&
      !walls.some(([a, b, w, h]) => x > a - margin && x < a + w + margin && y > b - margin && y < b + h + margin),
  };
}

export type Sight = ReturnType<typeof sight>;

/** One move from `from` towards `to`, sliding along walls. Returns where you end up. */
export function walk(map: Sight, from: Point, to: Point, stride: number): Point {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const distance = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, stride / distance);
  const next: Point = [from[0] + dx * k, from[1] + dy * k];
  if (map.free(...next)) return next;
  if (Math.abs(dx) > 1 && map.free(next[0], from[1])) return [next[0], from[1]];
  if (Math.abs(dy) > 1 && map.free(from[0], next[1])) return [from[0], next[1]];
  return from;
}

export interface Field {
  width: number;
  height: number;
  walls: Wall[];
  player: Point;
  /** Distance between dots. */
  step?: number;
  /** How far the light reaches. */
  reach?: number;
  /** A clearing for words: centre x, centre y, half width, half height. */
  quiet?: [number, number, number, number];
  /** Light everything, walls or not. */
  lit?: boolean;
  /** Size of a dot in the dark. */
  base?: number;
}

/** How much of a dot shows at the edge of the clearing: 0 inside it, 1 well outside. */
export const clearing = (quiet: Field['quiet'], x: number, y: number) => {
  if (!quiet) return 1;
  const [cx, cy, rx, ry] = quiet;
  const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  return d < 0.8 ? 0 : Math.min(1, (d - 0.8) * 1.6);
};

export const inWall = (walls: Wall[], x: number, y: number) =>
  walls.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);

/** The field itself, as SVG paths. Dots of the same size and colour share one path, which keeps pages small. */
export function dotField({ width, height, walls, player, step = 16, reach = 460, quiet, lit, base = 3.2 }: Field) {
  const map = sight(walls, width, height);
  const groups = new Map<string, string[]>();
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const wall = inWall(walls, x, y);
      const show = wall ? 1 : clearing(quiet, x, y);
      if (show < 0.1) continue;
      const distance = Math.hypot(x - player[0], y - player[1]);
      let colour = 'dot';
      let size = base;
      if (wall) {
        colour = 'ink';
        size = +(step * 0.86).toFixed(1);
      } else if (lit) {
        colour = distance < reach * 0.6 ? 'yellow' : 'yellow-mid';
        size = Math.max(base, Math.round((0.9 - 0.35 * Math.min(1, distance / (reach * 1.6))) * step * show));
      } else if (distance < reach && map.sees(player, [x + 0.1, y + 0.1])) {
        colour = distance < reach * 0.5 ? 'yellow' : 'yellow-mid';
        size = Math.max(base, Math.round((1 - distance / reach) * step * 0.95 * show));
      }
      const key = `${colour}|${size}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(`M${x} ${y}h0`);
    }
  }
  const paths = [...groups].map(([key, dots]) => {
    const [colour, size] = key.split('|');
    return `<path d="${dots.join('')}" stroke="var(--${colour})" stroke-width="${size}"/>`;
  });
  return `<g fill="none" stroke-linecap="round">${paths.join('')}</g>`;
}

// ---------- What stands on the map

/** Somebody else. Orange once the server has told your game about them, a dotted ring until then. */
export const person = ([x, y]: Point, seen: boolean, r = 15) =>
  seen
    ? `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r}" fill="var(--orange)"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--paper)" stroke="var(--ink)" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;

export const you = ([x, y]: Point, r = 17) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--ink)" stroke="var(--paper)" stroke-width="6"/>`;

export const cross = ([x, y]: Point, r = 13) => {
  const d = `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`;
  return `<path d="${d}" stroke="var(--paper)" stroke-width="13" stroke-linecap="round"/><path d="${d}" stroke="var(--red)" stroke-width="7" stroke-linecap="round"/>`;
};

export const label = (x: number, y: number, words: string | number, anchor: 'start' | 'middle' = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="var(--ink)" class="picture-label">${words}</text>`;

/** Wraps a drawing. Give it a description and screen readers read that. Leave it out and they skip the picture. */
export const svg = (width: number, height: number, body: string, description = '', fit = 'xMidYMid meet') =>
  `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="${fit}" ${description ? `role="img" aria-label="${description}"` : 'aria-hidden="true"'}>${body}</svg>`;
