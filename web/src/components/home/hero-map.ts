// The map at the top of the home page. HeroMap.astro draws it once at build time, and scripts/hero-map.ts moves it.
import type { Point, Wall } from '../../lib/dots';

export const width = 1440;
export const height = 800;
export const step = 18;
/** How far the light reaches. */
export const reach = 640;
/** The clearing the headline sits in: centre x, centre y, half width, half height. */
export const quiet: [number, number, number, number] = [720, 320, 480, 225];
export const start: Point = [720, 610];
export const walls: Wall[] = [
  [126, 170, 54, 240],
  [126, 170, 162, 54],
  [1260, 250, 54, 260],
  [900, 560, 240, 56],
  [210, 610, 190, 56],
];
export const others: Point[] = [
  [560, 640],
  [980, 470],
  [1370, 380],
  [220, 300],
  [1010, 680],
  [300, 740],
];
/** Where the player wanders when nobody's steering. */
export const route: Point[] = [
  [720, 610],
  [560, 520],
  [640, 700],
  [840, 700],
  [860, 520],
  [1010, 480],
  [860, 510],
];
export const description =
  'A map printed in dots. Yellow dots grow toward the player and shrink with distance. Dark walls stop them.';
