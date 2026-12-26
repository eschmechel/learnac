// Steps through the code samples a line at a time. Each frame is drawn from the unit and the step alone, so
// "Next line" and the timer can't disagree.
import type { Sample } from '../words/code-samples';
import { loop, still } from './motion';

export function unitCode(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
  const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const nextLine = root.querySelector<HTMLButtonElement>('[data-next-line]')!;
  const samples = (JSON.parse(root.dataset.runs!) as Sample['run'][]).map((run) =>
    run.flatMap(({ steps }, at) => steps.map(([line, note], i) => ({ at, line, note, last: i === steps.length - 1 }))),
  );

  let unit = 0;
  let step = 0;
  let playing = !still;
  let chosen = false; // someone picked a tab, so stop moving on to the next unit
  let waited = 0;

  const draw = () => {
    const panel = panels[unit]!;
    const now = samples[unit]![step]!;
    panel.querySelectorAll('[data-line]').forEach((line, i) => {
      line.classList.toggle('on', i === now.line);
      line.querySelector('[data-note]')!.textContent = i === now.line ? now.note : '';
    });
    panel.querySelector('[data-now]')!.textContent = now.note;
    panel.querySelectorAll('[data-log]').forEach((row, i) => {
      row.classList.toggle('waiting', !(i < now.at || (i === now.at && now.last)));
    });
    panel.querySelectorAll<SVGElement>('[data-case]').forEach((part) => {
      const i = Number(part.dataset.case);
      part.dataset.state = i < now.at || (i === now.at && now.last) ? 'done' : i === now.at ? 'asking' : 'waiting';
    });
  };

  const show = (which: number) => {
    unit = which;
    step = still ? samples[unit]!.length - 1 : 0;
    waited = 0;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === unit));
      tab.tabIndex = i === unit ? 0 : -1;
      panels[i]!.hidden = i !== unit;
    });
    draw();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      chosen = true;
      show(i);
    });
    tab.addEventListener('keydown', (event) => {
      const way = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!way) return;
      chosen = true;
      show((i + way + tabs.length) % tabs.length);
      tabs[unit]!.focus();
    });
  });

  const label = () => (play.textContent = playing ? 'Pause' : 'Run');
  play.addEventListener('click', () => {
    playing = !playing;
    waited = 0;
    if (playing && step === samples[unit]!.length - 1) step = 0;
    label();
    draw();
  });
  nextLine.addEventListener('click', () => {
    playing = false;
    chosen = true;
    step = (step + 1) % samples[unit]!.length;
    label();
    draw();
  });

  label();
  show(0);
  loop(root, (seconds) => {
    if (!playing) return;
    waited += seconds;
    const end = step === samples[unit]!.length - 1;
    if (waited < (end ? 2.4 : 0.95)) return;
    waited = 0;
    if (!end) {
      step++;
      draw();
    } else if (chosen) {
      step = 0;
      draw();
    } else show((unit + 1) % samples.length);
  });
}
