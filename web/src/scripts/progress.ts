// What this browser remembers, and all it remembers: which lessons are finished, the last chapter opened, and
// whether someone is signed in. XP, names and lab results stay with the account.
// The small script in layouts/Base.astro reads the same record before the page is drawn.

export interface Progress {
  done: string[];
  last: string;
  in: boolean;
}

const KEY = 'learnac';

export function read(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { done: Array.isArray(saved.done) ? saved.done : [], last: String(saved.last ?? ''), in: saved.in === true };
  } catch {
    return { done: [], last: '', in: false };
  }
}

export function save(change: Partial<Progress>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), ...change }));
  } catch {
    // Private windows can refuse. The site still works, it just won't remember.
  }
}

export const finish = (chapter: string) => save({ done: [...new Set([...read().done, chapter])] });
