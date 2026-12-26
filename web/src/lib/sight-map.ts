// Unit 2's map: you, four other players, and who the server sends you. Drawn at build time, then again as you move.
import { dotField, label, person, sight, svg, you, type Point, type Wall } from './dots';

const width = 720;
const height = 440;
const walls: Wall[] = [
  [272, 48, 48, 160],
  [448, 224, 48, 168],
  [96, 288, 128, 48],
  [560, 112, 112, 48],
];
const players: [name: string, at: Point][] = [
  ['Ada', [400, 120]],
  ['Bo', [608, 216]],
  ['Cy', [320, 376]],
  ['Di', [624, 56]],
];

export const start: Point = [176, 160];
export const size = { width, height };
export const map = sight(walls, width, height, 20);

export type Sent = { name: string; seen: boolean; sent: boolean }[];

export function drawSightMap(player: Point, everyone: boolean): { picture: string; sent: Sent } {
  const people = players.map(([name, at]) => ({ name, at, seen: map.sees(player, at) }));
  const body = people
    .map(({ name, at, seen }) => {
      // Sent without being seen: that's the leak, so it gets a line.
      const leak =
        everyone && !seen
          ? `<path d="M${at}L${player}" stroke="var(--orange)" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>`
          : '';
      return leak + person(at, seen || everyone) + label(at[0], at[1] + 38, name);
    })
    .join('');
  const words = people.map(({ name, seen }) => `${name} is ${seen ? 'in sight' : 'behind a wall'}`).join(', ');
  return {
    picture: svg(
      width,
      height,
      dotField({ width, height, walls, player, reach: 560 }) + body + you(player),
      `A map in dots with you and four other players. ${words}.`,
    ),
    sent: people.map(({ name, seen }) => ({ name, seen, sent: seen || everyone })),
  };
}
