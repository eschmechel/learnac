// WORDING (Elliott): the smaller pages. All of it is a stand-in for yours.

export const course = {
  heading: 'Course',
  line: 'Six chapters, in order. Each one is a lesson and a lab.',
  level: 'Know some of this? Find your level',
  skip: 'Know this already? Skip it with a quiz',
  more: 'More of this unit comes after launch',
  need: {
    heading: 'What you’ll need',
    lessons: ['For lessons', 'Any phone or computer. No account.'],
    labs: ['For labs', 'A PC with Go and the learnac tool. Both are free.'],
    coding: ['Coding', 'Enough to change a short function. How much is yours to decide.'],
  },
  later: 'Coming after launch',
};

export const signUp = {
  signUp: {
    heading: 'Save your place',
    line: 'Every lesson is open without an account. A free one saves your progress and earns XP.',
    button: 'Sign up with GitHub',
    other: ['Been here before?', 'Log in', '/login/'],
  },
  logIn: {
    heading: 'Log in',
    line: 'Pick up where you left off, on any device.',
    button: 'Log in with GitHub',
    other: ['No account yet?', 'Sign up', '/signup/'],
  },
  /** GitHub sends LearnAC an ID and a username. The API keeps nothing else (see api/migrations). */
  small: 'LearnAC gets your GitHub username and ID. Nobody sees them unless you join the leaderboard.',
  notLive: 'Sign-in isn’t switched on yet, so this button doesn’t do anything.',
  back: 'Not now, go back',
};

export const quiz = {
  level: {
    heading: 'Find your level',
    line: 'It stops as soon as it knows which chapter you should start at. There’s no XP in this one.',
  },
  skip: {
    /** The unit's name goes after this. */
    heading: 'Skip',
    line: 'Two questions for each chapter. Get both right and that chapter counts as done.',
  },
  end: {
    heading: 'That’s every question',
    line: 'Marking isn’t built yet, so there’s no result to show. This is how one will look.',
  },
};

export const notFound = {
  heading: 'The server never sent this page',
  line: 'Either the link is old, or it was never here.',
  button: 'Go to the course',
};
