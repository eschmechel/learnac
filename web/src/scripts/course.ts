// Fills in the course page for someone who's been here before, from what the browser remembers.
import { read } from './progress';

export function course(root: HTMLElement) {
  const { done } = read();
  const lessons = [...root.querySelectorAll<HTMLElement>('[data-lesson]')];
  const finished = lessons.filter((stop) => done.includes(stop.dataset.lesson!));

  if (finished.length) {
    const here = lessons.find((stop) => !finished.includes(stop));
    for (const stop of lessons) stop.dataset.state = finished.includes(stop) ? 'done' : stop === here ? 'here' : 'ahead';

    // Marks at the top and in folded units, one for each lesson.
    for (const mark of root.querySelectorAll<HTMLElement>('[data-mark-for]')) {
      const stop = lessons.find((lesson) => lesson.dataset.lesson === mark.dataset.markFor)!;
      mark.querySelector<HTMLElement>('.mark')!.dataset.mark = stop.dataset.state;
    }
    for (const unit of root.querySelectorAll<HTMLDetailsElement>('[data-unit]')) {
      const current = here ? unit.contains(here) : false;
      unit.classList.toggle('current', current);
      unit.open = current;
    }

    const count = root.querySelector<HTMLElement>('[data-count]')!;
    count.textContent = `${finished.length} of ${lessons.length} lessons done`;
    root.querySelector<HTMLElement>('[data-first-visit]')!.hidden = true;
    root.querySelector<HTMLElement>('[data-returning]')!.hidden = false;

    const go = root.querySelector<HTMLAnchorElement>('[data-go]')!;
    go.textContent = here ? `Continue: ${here.dataset.name}` : 'Back to the first lesson';
    go.href = here?.querySelector('a')?.href ?? go.href;
  }
  root.setAttribute('data-ready', '');
}
