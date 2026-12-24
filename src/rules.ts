export const duration = 25
export const items: [string, string, number, number, string[]][] = [
  [
    'Baskets turbo',
    'Vitesse de Walter +20 %',
    6,
    5,
    [
      '....XX....',
      '...XrrX...',
      '...XrrwX..',
      '..XrrrwXX.',
      '.XrrrwwrrX',
      'XrrwwrrrrX',
      'XwwwwwwwwX',
      'XXXXXXXXXX',
    ],
  ],
  [
    'Pelle XXL',
    'Portée de collecte +10 px',
    5,
    5,
    [
      '......XXX',
      '.....XwwX',
      '.....XwXX',
      '....XoX..',
      '..XXoX...',
      '.XggX....',
      'XgwggX...',
      'XgggX....',
      'XXXX.....',
    ],
  ],
  [
    'Super PouikPouik',
    'Recharge du jouet −1 s',
    8,
    4,
    [
      '...XXX...',
      '..XyyyX..',
      '..XyXyX..',
      '..XyyyoX.',
      'X.XyyyX..',
      'XyyyyyyX.',
      'XyyyyyyX.',
      '.XooooX..',
      '..XXXX...',
    ],
  ],
  [
    'Aspire-crottes',
    'Recharge en 7 s',
    18,
    4,
    [
      '....X....',
      '..XXXXX..',
      '.XgggggX.',
      'XgXXXXXgX',
      'XgXyXyXgX',
      'XgggggggX',
      '.XXXXXXX.',
      '.XX...XX.',
    ],
  ],
  [
    'Crampons',
    'Moins de glissades',
    9,
    3,
    [
      '.XXXX.....',
      '.XggX.....',
      '.XggwX....',
      '.XgggwXXX.',
      '.XgggggggX',
      '.XXXXXXXXX',
      '..X.X.X.X.',
    ],
  ],
  [
    'Nerfs d’acier',
    '+1 trou toléré',
    14,
    2,
    [
      '..XX..XX..',
      '.XrrXXrrX.',
      'XrwrrrrrrX',
      'XrrrrrrrrX',
      '.XrrrrrrX.',
      '..XrrrrX..',
      '...XrrX...',
      '....XX....',
    ],
  ],
  [
    'Pouik prolongé',
    '+0,5 s de distraction',
    10,
    3,
    [
      '...XXXX...',
      '..XyyyyX..',
      '.XyXyyXyX.',
      'XyyXyyyyyX',
      'XyyXXXyyyX',
      'XyyyyyyyyX',
      '.XyyyyyyX.',
      '..XyyyyX..',
      '...XXXX...',
    ],
  ],
  [
    'Main verte',
    'Rebouche un trou par jour',
    16,
    2,
    [
      '.......XX.',
      '..XX..XttX',
      '.XttXXttX.',
      '..XttXtX..',
      '...XXtX...',
      '....XtX...',
      '..XXbbXX..',
      '.XboooobX.',
      'XXXXXXXXXX',
    ],
  ],
  [
    'Pelle aimantée',
    'Sacs, bonus et os à portée',
    60,
    1,
    [
      'XXXX..XXXX',
      'XwwX..XwwX',
      'XwwX..XwwX',
      'XrrX..XrrX',
      'XrrX..XrrX',
      'XrrXXXXrrX',
      '.XrrrrrrX.',
      '..XrrrrX..',
      '...XXXX...',
    ],
  ],
  [
    'Roulade express',
    'Recharge de la roulade −1 s',
    8,
    3,
    [
      '...XXXX...',
      '.XXyyyyXX.',
      '.XyyXXyyX.',
      'XyyX..XyyX',
      'XyyX..XyyX',
      'XyyX.XXyyX',
      '.XyyXyyyX.',
      'XXyyyyXX..',
      'yyXXXX....',
    ],
  ],
]
export const extraRanks = [2, 2, 1, 1, 1, 1, 1, 1, 0, 1]
export const branches = [
  { name: 'Course', skills: [0, 9, 4] },
  { name: 'Collecte', skills: [1, 8, 3] },
  { name: 'PouikPouik', skills: [2, 6] },
  { name: 'Pelouse', skills: [5, 7] },
]

// Le rang de durée prolonge la distraction. Seul Super PouikPouik
// réduit le délai entre le réveil et la prochaine utilisation.
export function squeakDuration(rank = 0) {
  return 2 + rank * 0.5
}
export function squeakCycle(levels: number[]) {
  return squeakDuration(levels[6]) + 6 - levels[2]
}

export const lastDay = 12
// Le nombre de chats répartit la cadence globale entre les individus.
export function difficulty(n: number, plus = false) {
  if (plus) n = 6 + n * 1.1
  const count = n >= 7 ? 4 : n >= 4 ? 3 : n >= 2 ? 2 : 1
  const gap = 1.48 / (1 + 0.14 * (n - 1))
  return {
    count,
    dog: 130 + 9 * (n - 1),
    interval: gap * count,
    sniff: Math.max(0.14, 0.34 - 0.02 * n),
    cat: 220 + 6 * n,
  }
}
export function weather(n: number) {
  const type = [0, 1, 2, 0, 2, 1, 3, 0, 1, 2, 1, 4][(n - 1) % 12]
  return {
    type,
    rain: type === 2 || type === 3,
    apocalypse: type === 4,
    label: ['Grand soleil', 'Crépuscule', 'Pluie', 'Averse', 'Apocalypse'][
      type
    ],
  }
}
export function upgradePrice(i: number, rank: number) {
  return Math.ceil(items[i][2] * 1.65 ** rank)
}
