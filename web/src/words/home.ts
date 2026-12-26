// Every word and number on the home page.
// WORDING (Elliott): all of it is a stand-in for yours, apart from the headline and the lines from the content policy.

export const head = {
  /** Browser tab, search results and shared links. */
  title: 'learnac: learn anti-cheat by building it',
  description: 'Free blue-team anti-cheat learning platform.',
  picture: 'Become the solution to gaming’s biggest problem, over a map printed in dots.',
};

export const top = {
  headline: 'Become the solution to gaming’s biggest problem.',
  line: 'Learn how anti-cheat works by building it.',
  button: 'Start lesson 1',
  under: 'No account needed.',
  level: 'Find your level',
};

export const checks = {
  heading: 'Where each check sits',
  line: 'Some lessons show how a cheat works, because you can’t write a detector for something you’ve never seen.',
  /** One caption for each layer, top to bottom. `result` is the line with the orange dot. */
  steps: [
    {
      name: 'No checks',
      text: 'The server believes every message, so a cheater can say anything. All three cheats get through.',
    },
    {
      name: 'Add the move check',
      result: 'Speed hack stopped',
      text: 'Tells the server you’re somewhere you couldn’t have reached. Unit 1 checks every move before it counts.',
      source: {
        verb: 'Try it',
        name: 'Client-server game architecture',
        href: 'https://www.gabrielgambetta.com/client-server-game-architecture.html',
        by: 'Gabriel Gambetta',
      },
    },
    {
      name: 'Add the fog of war filter',
      result: 'Wallhack stopped',
      text: 'Draws players through walls, with how far away they are. Unit 2 stops sending what you can’t see.',
      source: {
        verb: 'See it',
        name: 'VALORANT’s Fog of War',
        href: 'https://www.riotgames.com/en/news/demolishing-wallhacks-valorants-fog-war',
        by: 'Paul Chamberlain, Riot Games, 2020',
      },
    },
    {
      name: 'Add the telemetry log',
      result: 'Aimbot logged',
      text: 'Moves your aim onto someone, in a line no hand draws. Unit 3 logs the aim and looks for that line. The shot still lands, and the log is how you catch it.',
      source: {
        verb: 'Watch',
        name: 'Deep learning against cheating in CS:GO',
        href: 'https://www.youtube.com/watch?v=kTiP0zKF9bc',
        by: 'John McDonald, Valve, GDC 2018',
      },
    },
  ],
};

export const code = {
  heading: 'Start with these three',
  later: 'Coming after launch',
};

export const board = {
  heading: 'This week’s leaderboard',
  line: 'You earn XP for right answers and finished labs. The count starts over every Monday.',
};

export const questions = {
  heading: 'Questions',
  list: [
    {
      ask: 'Do I need an account?',
      answer: 'Every lesson is open, with no account. A free account saves your progress and earns XP.',
    },
    {
      ask: 'What do the labs run against?',
      answer:
        'Every lab runs against a target you own, on your own machine or in a VM. No lab touches a live game or anyone else’s computer.',
      link: { name: 'Read the content policy', href: '/policy/' },
    },
    {
      ask: 'Why show cheats at all?',
      answer:
        'Some lessons show how a cheat works, because you can’t write a detector for something you’ve never seen.',
    },
    { ask: 'What does it cost?', answer: 'Nothing. Every base unit is free.' },
  ],
};

export const account = {
  heading: 'Save your place',
  line: 'Every lesson is open, with no account. A free account saves your progress and earns XP.',
  button: 'Sign up with GitHub',
};
