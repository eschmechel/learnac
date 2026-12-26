// The header, the footer and the facts every page shares.

/** Turn on once the Worker is deployed (learnac.dev/api). Until then the sign-in pages say it isn't on yet. */
const SIGN_IN_IS_LIVE = false;
/** `pnpm dev` always allows it, so you can test against `wrangler dev`. */
export const signIn = SIGN_IN_IS_LIVE || import.meta.env.DEV;

export const about = 'Free blue-team anti-cheat learning platform.';
export const licence = 'Lessons are CC BY-SA 4.0 and the code is Apache-2.0.';
export const contact = 'contact@learnac.dev';

export const nav = [
  { name: 'Course', href: '/course/' },
  { name: 'Labs', href: '/labs/' },
  { name: 'Leaderboard', href: '/leaderboard/' },
];

// Privacy goes in here once there's a web/src/pages/privacy.mdx.
export const footer = [
  ...nav,
  { name: 'Content policy', href: '/policy/' },
  { name: 'GitHub', href: 'https://github.com/eschmechel/learnac' },
];

export const sandboxRule =
  'Every lab runs against a target you own, on your own machine or in a VM. No lab touches a live game or anyone else’s computer.';

/** XP amounts, wherever a page mentions one. The server decides what someone really gets. */
export const xp = { question: 10, secondTry: 5, lab: 50, skippedChapter: 10 };
