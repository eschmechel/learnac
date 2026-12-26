// The picture beside "Where each check sits": five plates, and three cheats plus one honest player moving through.
import { svg } from '../../lib/dots';

export const X = { speed: 164, honest: 260, wall: 368, aim: 475 };
export const Y = { game: 104, move: 266, fog: 386, log: 506, match: 634 };
/** Where a stopped cheat stops: just above the move check, and just under the fog of war filter. */
export const stops = { speed: Y.move - 24, wall: Y.fog + 34 };

const CX = 310;
const W = 250;
const H = 58;
const diamond = (y: number) => `M${CX - W} ${y}L${CX} ${y - H}L${CX + W} ${y}L${CX} ${y + H}Z`;

/** Dots lying on a plate. */
const dots = (y: number) => {
  let d = '';
  for (let a = -4; a < 5; a++) {
    for (let b = -4; b < 5; b++) {
      if (Math.abs(a) + Math.abs(b) < 10) d += `M${CX + (a - b) * 25} ${(y + ((a + b) * 25 * H) / W).toFixed(1)}h0`;
    }
  }
  return d;
};

const plate = (key: keyof typeof Y, name: string, top: string, dot: string, step: number | '', extra = '') => {
  const y = Y[key];
  return `<g class="plate" data-plate="${key}" ${step ? `data-step="${step}"` : ''}>
    <path d="M${CX - W} ${y}L${CX} ${y + H}L${CX + W} ${y}V${y + 15}L${CX} ${y + H + 15}L${CX - W} ${y + 15}Z" fill="var(--ink)"/>
    <path d="${diamond(y)}" fill="${top}" stroke="var(--ink)" stroke-width="2"/>
    <path d="${dots(y)}" stroke="${dot}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <text x="6" y="${y - 40}" font-weight="700" font-size="21" fill="var(--ink)">${name}</text>${extra}
    <path class="flash" d="${diamond(y)}" fill="var(--orange)" opacity="0"/>
  </g>`;
};

const crowd = [[310, 34], [262, 26], [358, 28]]
  .map(([x, dy]) => {
    const y = Y.match + dy!;
    return `<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="var(--ink)" fill-opacity=".25"/><path d="M${x! - 9} ${y}V${y - 20}A9 9 0 0 1 ${x! + 9} ${y - 20}V${y}Z" fill="var(--ink)"/><circle cx="${x}" cy="${y - 34}" r="9" fill="var(--ink)"/>`;
  })
  .join('');

const cheater = `<path d="M295 110V76A15 15 0 0 1 325 76V110Z" fill="var(--red)"/><circle cx="310" cy="50" r="15" fill="var(--red)"/><path d="M297 47H323" stroke="var(--paper)" stroke-width="7"/>`;

const icons = {
  speed: '<path d="M-9 -8L0 0L-9 8M1 -8L10 0L1 8" stroke-width="3.5"/>',
  honest: '<path d="M-7 0L-2 6L8 -6" stroke-width="3.5"/>',
  wall: '<path d="M-11 0Q0 -11 11 0Q0 11 -11 0Z"/><circle r="2"/>',
  aim: '<circle r="7"/><path d="M0 -12V-4M0 4V12M-12 0H-4M4 0H12"/>',
};
const stopped = '<path class="stopped" d="M-30 -30L30 30M30 -30L-30 30" stroke="var(--red)" stroke-width="6" stroke-linecap="round"/>';
const flag = '<path class="flag" d="M16 -20V-58H52L42 -47L52 -36H16" fill="var(--orange)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>';

const packet = (key: keyof typeof X, y: number, extra = '') =>
  `<g class="packet" data-packet="${key}" transform="translate(${X[key]} ${y})"><circle r="21" fill="var(--${key === 'honest' ? 'green' : 'red'})" stroke="var(--paper)" stroke-width="3"/><g fill="none" stroke="var(--paper)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${icons[key]}</g>${extra}</g>`;

export const picture = svg(
  620,
  730,
  `<g stroke="#b9b1a7" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round">${Object.values(X)
    .map((x) => `<path d="M${x} ${Y.game}V${Y.match}"/>`)
    .join('')}</g>` +
    plate('match', 'The match', 'var(--paper)', 'var(--dot)', '', crowd) +
    plate('log', 'Telemetry log', '#ffe59f', '#a87400', 3) +
    plate('fog', 'Fog of war filter', 'var(--yellow-mid)', '#a87400', 2) +
    plate('move', 'Move check', 'var(--yellow)', '#a87400', 1) +
    plate('game', 'Cheater’s game', '#ffe1d6', '#e98a68', '', cheater) +
    packet('speed', stops.speed, stopped) +
    packet('honest', Y.match) +
    packet('wall', stops.wall, stopped) +
    packet('aim', Y.match, flag),
  'Five layers. A cheater’s game on top, then the move check, the fog of war filter and the telemetry log, then everyone else’s match. The move check stops the speed hack, the filter stops the wallhack, and the log catches the aimbot.',
);
