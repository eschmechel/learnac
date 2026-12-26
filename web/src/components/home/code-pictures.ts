// The picture beside each running code sample, one per unit. Parts marked data-case light up as the code reaches them.
import { svg } from '../../lib/dots';

const width = 400;
const height = 260;
// The panel can be taller or wider than the picture, so the squares and the light carry on past its edges.
const spare = 200;
const lines = (length: number, line: (at: number) => string) =>
  Array.from({ length: (length + 2 * spare) / 20 }, (_, i) => line(i * 20 - spare)).join('');
const grid = `<path d="${lines(width, (x) => `M${x} ${-spare}V${height + spare}`)}${lines(height, (y) => `M${-spare} ${y}H${width + spare}`)}" stroke="#f1ede8"/>`;
const words = (x: number, y: number, text: string, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-weight="600" font-size="17" fill="var(--ink)">${text}</text>`;
const part = (n: number, body: string) => `<g class="case" data-case="${n}">${body}</g>`;

// ---------- Server authority: what each thing costs against what the server says you have. One dot is 50 coins.
const coins = (x: number, y: number, count: number, have = Infinity) =>
  Array.from({ length: count }, (_, i) =>
    i < have
      ? `<circle cx="${x + i * 24}" cy="${y}" r="9" fill="var(--yellow)"/>`
      : `<circle cx="${x + i * 24}" cy="${y}" r="8" fill="var(--paper)" stroke="var(--red)" stroke-width="3" stroke-dasharray=".5 5" stroke-linecap="round"/>`,
  ).join('');
const rows: [name: string, cost: number][] = [
  ['potion', 1],
  ['shield', 3],
  ['sword', 10],
];
const shop =
  grid +
  words(24, 42, 'the server says you have') +
  coins(33, 68, 4) +
  `<path d="M24 96H376" stroke="var(--line)" stroke-width="2"/>` +
  rows
    .map(([name, cost], i) =>
      part(i, `<g class="answer">${coins(112, 124 + i * 40, cost, 4)}</g>`) + words(24, 130 + i * 40, name),
    )
    .join('') +
  `<text x="24" y="247" font-size="14" fill="var(--text-2)">one dot is 50 coins</text>`;

// ---------- Fog of war: who the server sends
const light = `<defs><radialGradient id="code-light" gradientUnits="userSpaceOnUse" cx="70" cy="150" r="330"><stop offset="0" stop-color="var(--yellow)" stop-opacity=".95"/><stop offset=".5" stop-color="var(--yellow)" stop-opacity=".6"/><stop offset="1" stop-color="var(--yellow)" stop-opacity=".12"/></radialGradient></defs><path d="M-200 -200H833.6L190 95V215L642.3 460H-200Z" fill="url(#code-light)"/><rect x="190" y="95" width="24" height="120" rx="5" fill="var(--ink)"/>`;
const players: [name: string, x: number, y: number, seen: boolean][] = [
  ['Ada', 250, 40, true],
  ['Bo', 320, 136, false],
  ['Cy', 290, 206, false],
];
const fog =
  grid +
  light +
  players
    .map(
      ([name, x, y, seen], i) =>
        `<circle cx="${x}" cy="${y}" r="12" fill="var(--paper)" stroke="var(--edge)" stroke-width="2.5" stroke-dasharray="4 4"/>` +
        part(
          i,
          `<path class="line" d="M70 150L${x} ${y}" stroke="var(--${seen ? 'green' : 'red'})" stroke-width="3" stroke-dasharray="7 6"/>${seen ? `<circle class="answer" cx="${x}" cy="${y}" r="12" fill="var(--orange)"/>` : ''}`,
        ) +
        words(x + 22, y + 6, name),
    )
    .join('') +
  `<circle cx="70" cy="150" r="11" fill="var(--ink)"/>` +
  words(70, 184, 'you', 'middle');

// ---------- Telemetry: three aim paths. How straight each one is matches the number in the log.
const from = [50, 206] as const;
const to = [330, 58] as const;
function aim(straightness: number, waves: number) {
  const chord = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const ux = (to[0] - from[0]) / chord;
  const uy = (to[1] - from[1]) / chord;
  const points = (swing: number) =>
    Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      let s = swing * Math.sin(t * Math.PI * waves) * (1 - 0.25 * t) + swing * 0.22 * Math.sin(t * Math.PI * waves * 3.3);
      s *= Math.min(1, t * 6, (1 - t) * 6);
      return [from[0] + ux * chord * t - uy * s, from[1] + uy * chord * t + ux * s] as const;
    });
  // More swing makes a longer path, so narrow it down until chord over length is right.
  let low = 0;
  let high = 200;
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    const p = points(middle);
    const length = p.slice(1).reduce((sum, [x, y], n) => sum + Math.hypot(x - p[n]![0], y - p[n]![1]), 0);
    if (chord / length > straightness) low = middle;
    else high = middle;
  }
  return `M${points(low).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
}
const path = (d: string, colour: string, w: number) =>
  `<path class="aim" pathLength="1" d="${d}" fill="none" stroke="var(--${colour})" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const telemetry =
  grid +
  part(0, path(aim(0.71, 2), 'edge', 3)) +
  part(1, path(aim(0.64, 3), 'ink', 3)) +
  part(2, path(`M${from}L${to}`, 'red', 4)) +
  `<g fill="none" stroke="var(--ink)" stroke-width="3"><circle cx="330" cy="58" r="22"/><path d="M330 26V46M330 70V90M298 58H318M342 58H362"/></g><circle cx="50" cy="206" r="7" fill="var(--ink)"/>` +
  words(50, 238, 'start of the turn');

const draw = (body: string) => svg(width, height, body);

/** By unit id, the same ids as content/units.yaml. */
export const pictures: Record<string, string> = {
  'server-authority': draw(shop),
  'fog-of-war': draw(fog),
  telemetry: draw(telemetry),
};
