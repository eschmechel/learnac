// The 3D graph on the home page: its numbers, where they came from and the words beside it.
// Looked up on Dec 26, 2026. Check them again before launch.
// WORDING (Elliott): the heading, the three texts and the line about bans are stand-ins for yours.

/** US dollars to Canadian, Bank of Canada, Dec 24, 2026. */
const CAD = 1.4339;

/** Hands-on anti-cheat jobs whose own ad gives a US pay range, 2025 and 2026. */
const ads = [
  { who: 'EA', low: 111_600, high: 184_000, href: 'https://gamejobs.co/Anti-Cheat-Engineer-ARM64-at-Electronic-Arts' },
  {
    who: 'Activision',
    low: 115_140,
    high: 213_024,
    href: 'https://gamejobs.co/Senior-Engineer-ARM-Platform-Security-RICOCHET-Central-Technology-at-Activision',
  },
  {
    who: 'Intrepid Studios',
    low: 125_000,
    high: 187_500,
    href: 'https://www.glassdoor.com/job-listing/senior-anti-cheat-engineer-intrepid-studios-JV_IC1147311_KO0,26_KE27,43.htm?jl=1009761566719',
  },
  { who: 'MrBeast', low: 178_000, high: 223_000, href: 'https://job-boards.greenhouse.io/mrbeastyoutube/jobs/6267693004' },
  { who: 'Riot Games', low: 192_500, high: 269_400, href: 'https://www.dice.com/job-detail/1ea151d8-a50d-4126-8af7-73e8f3ad895f' },
];
const adPay = (ads.reduce((sum, ad) => sum + (ad.low + ad.high) / 2, 0) / ads.length) * CAD;

const analystPay = { 2016: 92_600 * CAD, 2025: 129_180 * CAD };
const jobs = { 2016: 100_000, 2025: 192_900, 2035: 233_400 };
/** Billions a year, for the whole games industry. */
const money = { 2016: 99.6 * CAD, 2026: 216.9 * CAD, 2029: 247.4 * CAD };

const dollars = (amount: number) => `$${(Math.round(amount / 1000) * 1000).toLocaleString('en-CA')}`;
const billions = (amount: number, unit = 'B') => `$${amount.toFixed(0)}${unit}`;

export interface Stack {
  name: string;
  /** The number written on top. */
  says: string;
  /** How many plates tall it is. */
  plates: number;
  /** Plates that already exist. Any above this are drawn as outlines, because they're only expected. */
  real?: number;
  colour: 'ink' | 'yellow' | 'orange';
}

export interface Set {
  name: string;
  text: string;
  key: string;
  stacks: [Stack, Stack, Stack];
}

const JOB_PLATE = 10_000;
const MONEY_PLATE = 15;
const PAY_PLATE = 10_000;

export const heading = 'The field keeps growing';

export const sets: Set[] = [
  {
    name: 'Jobs',
    text: 'Security analyst jobs in the US nearly doubled in nine years, and another 21% is expected by 2035. All jobs together: 3%.',
    key: 'One plate is 10,000 jobs. The outlined ones are still only expected.',
    stacks: [
      { name: '2016', says: '100,000', plates: jobs[2016] / JOB_PLATE, colour: 'ink' },
      { name: '2025', says: '192,900', plates: jobs[2025] / JOB_PLATE, colour: 'yellow' },
      { name: '2035, expected', says: '233,400', plates: jobs[2035] / JOB_PLATE, real: jobs[2025] / JOB_PLATE, colour: 'yellow' },
    ],
  },
  {
    name: 'Money',
    text: `Players spent about ${billions(money[2016], ' billion')} on games in 2016 and ${billions(money[2026], ' billion')} in 2026. Newzoo expects ${billions(money[2029], ' billion')} by 2029.`,
    key: 'One plate is $15 billion a year, for the whole games industry.',
    stacks: [
      { name: '2016', says: billions(money[2016]), plates: money[2016] / MONEY_PLATE, colour: 'ink' },
      { name: '2026', says: billions(money[2026]), plates: money[2026] / MONEY_PLATE, colour: 'yellow' },
      { name: '2029, expected', says: billions(money[2029]), plates: money[2029] / MONEY_PLATE, real: money[2026] / MONEY_PLATE, colour: 'yellow' },
    ],
  },
  {
    name: 'Pay',
    text: `There’s no official average for anti-cheat developers, so this one comes from five job ads that list their pay: about ${dollars(adPay)} a year. The typical US security analyst made ${dollars(analystPay[2025])} in 2025.`,
    key: 'One plate is $10,000 a year. The ads are mostly senior jobs in the US. For BC, EA listed $104,500 to $142,800.',
    stacks: [
      { name: 'Analyst, 2016', says: dollars(analystPay[2016]), plates: analystPay[2016] / PAY_PLATE, colour: 'ink' },
      { name: 'Analyst, 2025', says: dollars(analystPay[2025]), plates: analystPay[2025] / PAY_PLATE, colour: 'yellow' },
      { name: 'Anti-cheat ads', says: dollars(adPay), plates: adPay / PAY_PLATE, colour: 'orange' },
    ],
  },
];

export const bans =
  'Riot banned almost 2.5 million VALORANT accounts in 2026, counting cheating, boosting, smurfing and stream sniping.';

/** Small print. A string is plain text, and a pair is a link. */
export const sources: (string | [name: string, href: string])[] = [
  'Jobs and analyst pay: ',
  ['US Bureau of Labor Statistics', 'https://www.bls.gov/ooh/computer-and-information-technology/information-security-analysts.htm'],
  ' (',
  ['2016', 'https://www.bls.gov/careeroutlook/2018/interview/cybersecurity-consultant.htm'],
  '). Nobody counts anti-cheat jobs on their own, so security analysts are the closest official number. Games market: Newzoo’s estimates from ',
  ['2016', 'https://gamesbeat.com/video-games-will-become-a-99-6b-industry-this-year-as-mobile-overtakes-consoles-and-pcs/'],
  ' and ',
  ['2026', 'https://gamedevreports.substack.com/p/newzoo-the-gaming-market-will-grow'],
  '. Job ads: ',
  ...ads.flatMap(({ who, href }, i): (string | [string, string])[] => [i ? ', ' : '', [who, href]]),
  ', using the middle of each range. Bans: ',
  ['Riot Games', 'https://playvalorant.com/en-au/news/dev/gg-wp-happy-holidays-from-the-valorant-dev-team/'],
  '. All money is in Canadian dollars, at the Bank of Canada’s rate for December 24, 2026.',
];
