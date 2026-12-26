// WORDING (Elliott): stand-ins, and so are the names and scores. The real board needs XP, which comes with the API.
export const sampleBoard = [
  { name: 'username-one', questions: 140, labs: 200 },
  { name: 'username-two', questions: 160, labs: 150 },
  { name: 'username-three', questions: 120, labs: 100 },
  { name: 'username-four', questions: 30, labs: 50 },
  { name: 'username-five', questions: 20, labs: 50 },
];

export const leaderboard = {
  heading: 'This week’s leaderboard',
  line: 'It starts over on Monday at midnight, Pacific time. Your total never resets.',
  key: { questions: 'Questions', labs: 'Labs', dot: 'One dot is 10 XP' },
  sample: 'These names and scores are samples. The board opens once XP does.',
  signedOut: { strong: 'XP needs a free account.', text: 'Sign up to start earning it.' },
  noXp: { strong: 'No XP yet this week.', text: 'Your next right answer puts you on 10.' },
  join: { text: 'Join and people see your GitHub username here. You can leave any time.', button: 'Join the board' },
  joined: { text: 'Everyone can see your GitHub username here.', button: 'Leave the board' },
  empty: { heading: 'First place is open', text: 'Nobody’s on the board yet this week.' },
  failed: { heading: 'The names didn’t load', text: 'Your XP is safe. Give it a moment.', button: 'Try again' },
};
