// Things that move by themselves. They stop off screen, stop when someone presses Pause, and never start for
// people whose system asks for less motion.

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let paused = false;
export const isPaused = () => paused;

/** Every pause button on the page works the same switch. */
export function pauseButtons() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-pause]');
  if (still) return;
  const label = () => {
    for (const button of buttons) button.textContent = paused ? 'Play the motion' : 'Pause the motion';
  };
  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener('click', () => {
      paused = !paused;
      label();
    });
  }
  label();
}

export function whenSeen(element: Element, tell: (seen: boolean) => void, threshold = 0.05) {
  new IntersectionObserver((entries) => tell(entries.at(-1)!.isIntersecting), { threshold }).observe(element);
}

/** Calls `frame` while the element is on screen. `seconds` is the time since the last frame, from 0 to 1/20. */
export function loop(element: Element, frame: (seconds: number, now: number) => void) {
  let id = 0;
  let last = 0;
  const tick = (now: number) => {
    // The first frame can carry a time from just before we asked for it, so never let it run backwards.
    frame(Math.max(0, Math.min(0.05, (now - last) / 1000)), now);
    last = now;
    id = requestAnimationFrame(tick);
  };
  whenSeen(element, (seen) => {
    cancelAnimationFrame(id);
    if (!seen) return;
    last = performance.now();
    id = requestAnimationFrame(tick);
  });
}

/** Reads a colour out of styles/tokens.css, for drawing on a canvas. */
export const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

/** A canvas's 2D context, sized for the screen it's on and drawn in the units you give. */
export const pixels = () => Math.min(2, window.devicePixelRatio || 1);
