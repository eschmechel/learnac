// WORDING (Elliott): everything on the lab pages that isn't about one lab. Each lab's own words are in content/units.yaml.
export const lab = {
  notReady: 'This lab isn’t ready yet. The learnac tool, the downloads and the checks are still being built, so the commands here don’t run.',
  sandbox: 'Runs on your own PC, against a target you own.',
  steps: {
    start: { heading: 'Start the server', running: 'It’s running, with nothing checking what players say.' },
    fail: {
      heading: 'Watch it fail',
      text: 'This check is meant to fail. It proves your setup works, and it shows you what you’re about to fix.',
      after: 'Every filled dot is a call your server got right. The hollow ones got in and shouldn’t have.',
    },
    pass: {
      heading: 'Now make it pass',
      before: 'This shows what your server did, every time you run the check.',
      failed: 'The forged ones still get in.',
    },
  },
  trouble: {
    heading: 'Try these, in order',
    list: [
      'Something else is using the port. Close the other server.',
      'The download stopped early. Run the first command again.',
      'Go isn’t installed.',
    ],
  },
  setup: { heading: 'That’s the setup, not your code', text: 'Your server isn’t answering. Start it again, then run the check.' },
  hint: 'Yours to write.',
  connect: {
    name: 'Have an account?',
    text: 'You’ll be able to connect the terminal once, and a pass will show up here by itself. That isn’t built yet.',
  },
  phone: {
    heading: 'You’ll need a PC for this one',
    text: 'Your place is only on this phone right now. Sign up first and your PC picks up right here.',
    after: 'Or read on. The lab stays on the course page.',
  },
};

export const labs = {
  heading: 'Labs',
  line: 'Every lab in one list. You can open any of them, but they get harder as you go.',
  first: 'First lab? Your PC needs two installs before any of these will run.',
};

export const getReady = {
  heading: 'Get your PC ready',
  line: 'You do this once per PC. It takes about 10 minutes, and most of that is downloading.',
  notReady: 'The learnac tool isn’t out yet, so only the first step works today.',
  go: { heading: 'Install Go', text: 'The labs are written in it. Skip this if you already have it. About 75 MB.', other: 'It has Windows, Mac and Linux versions.' },
  tool: { heading: 'Install the learnac tool', text: 'It starts the labs and checks your work. About 10 MB.', command: 'one command to install it' },
  test: { heading: 'Test both', command: 'learnac test' },
  done: { strong: 'You’re set.', text: 'You won’t need this page again on this PC.' },
  trouble: [
    ['go not found', 'Back to the first step, then open a new terminal.'],
    ['learnac not found', 'Open a new terminal. If it still says that, run the second step again.'],
  ],
};
