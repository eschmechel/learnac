// The three code samples that run on the home page. They're drawings of an idea, not the labs' code.
// WORDING (Elliott): stand-ins, and Go you should check reads the way you'd write it.
// `run` is what the page steps through: for each case, which line it's on (from 0) and what to say beside it.

export interface Sample {
  unit: string;
  lines: string[];
  run: { steps: [line: number, note: string][]; log: string; result: string; good: boolean }[];
}

export const samples: Sample[] = [
  {
    unit: 'server-authority',
    lines: [
      '// runs on your server, for every purchase',
      'func canBuy(p *Player, item string) bool {',
      '    coins := wallet[p.ID] // not what the game says',
      '    return coins >= price[item]',
      '}',
    ],
    run: [
      {
        steps: [
          [1, 'a potion'],
          [2, 'the server counts 200'],
          [3, '200 >= 50, true'],
        ],
        log: 'potion, 50 coins',
        result: 'sold',
        good: true,
      },
      {
        steps: [
          [1, 'a shield'],
          [2, 'the server counts 200'],
          [3, '200 >= 150, true'],
        ],
        log: 'shield, 150 coins',
        result: 'sold',
        good: true,
      },
      {
        steps: [
          [1, 'a sword. The game says 9,999 coins'],
          [2, 'the server counts 200'],
          [3, '200 >= 500, false'],
        ],
        log: 'sword, 500 coins',
        result: 'refused',
        good: false,
      },
    ],
  },
  {
    unit: 'fog-of-war',
    lines: [
      '// only send who this player can see',
      'for _, p := range players {',
      '    if sees(me, p, walls) {',
      '        send(me, p)',
      '    }',
      '}',
    ],
    run: [
      {
        steps: [
          [1, 'p is Ada'],
          [2, 'nothing in the way, true'],
          [3, 'Ada goes out'],
        ],
        log: 'Ada, in sight',
        result: 'sent',
        good: true,
      },
      {
        steps: [
          [1, 'p is Bo'],
          [2, 'a wall in the way, false'],
        ],
        log: 'Bo, behind a wall',
        result: 'held back',
        good: false,
      },
      {
        steps: [
          [1, 'p is Cy'],
          [2, 'a wall in the way, false'],
        ],
        log: 'Cy, behind a wall',
        result: 'held back',
        good: false,
      },
    ],
  },
  {
    unit: 'telemetry',
    lines: [
      '// a hand curves, a script does not',
      'for _, turn := range log.Turns(p) {',
      '    if straightness(turn) > 0.98 {',
      '        flag(p, turn)',
      '    }',
      '}',
    ],
    run: [
      {
        steps: [
          [1, 'first turn'],
          [2, '0.71 > 0.98, false'],
        ],
        log: 'turn 1, 0.71 straight',
        result: 'fine',
        good: true,
      },
      {
        steps: [
          [1, 'second turn'],
          [2, '0.64 > 0.98, false'],
        ],
        log: 'turn 2, 0.64 straight',
        result: 'fine',
        good: true,
      },
      {
        steps: [
          [1, 'third turn'],
          [2, '1.00 > 0.98, true'],
          [3, 'saved for a person to look at'],
        ],
        log: 'turn 3, 1.00 straight',
        result: 'flag',
        good: false,
      },
    ],
  },
];
