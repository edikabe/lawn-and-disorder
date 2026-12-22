import type { RewardKind } from './model'
import { lastDay } from './rules'
// One rare pickup per scheduled day, independent of the regular bags.
export const rewards: Record<RewardKind, [string, string, string[]?]> = {
  gold: ['Crotte dorée', 'Vaut 10 crottes. Les chiens foncent dessus !'],
  steak: [
    'Entrecôte',
    'Occupe les chiens pendant 5 secondes.',
    [
      '....XXXXX...',
      '..XXwwwwwX..',
      '.XwwrrrrrwX.',
      'XwrrrwwrrwX.',
      'XwrrwrrwrwX.',
      'XwrrrwwrrrwX',
      'XwwrrrwwrrwX',
      '.XwwwwrrwwX.',
      '..XXXXwwwX..',
      '......XXX...',
    ],
  ],
  coffee: [
    'Café',
    'Double la vitesse de Walter pendant 5 secondes.',
    [
      '..w..w..w...',
      '...w..w..w..',
      '.XXXXXXXX...',
      '.XbbbbbbXXX.',
      '.XwwwwwwXwX.',
      '.XwwrrwwX.X.',
      '.XwwrrwwXXX.',
      '..XwwwwX....',
      'XXXXXXXXXXX.',
      '.XwwwwwwwX..',
      '..XXXXXXX...',
    ],
  ],
  magnet: [
    'Aimant',
    'Ramasse toutes les crottes présentes.',
    [
      'XXXX....XXXX',
      'XwwX....XwwX',
      'XXXX....XXXX',
      'XrrX....XrrX',
      'XrrX....XrrX',
      'XrrX....XrrX',
      'XrrX....XrrX',
      '.XrrXXXXrrX.',
      '.XrrrrrrrrX.',
      '..XrrrrrrX..',
      '...XXXXXX...',
    ],
  ],
  seeds: [
    'Sac de graines',
    'Rebouche un trou et rend 1 cœur. En test, départ avec 1 trou.',
    [
      '..XXXXXXXX..',
      '..XyyyyyyX..',
      '...XaaaaX...',
      '..XwwwwwwX..',
      '.XwwwwwGGwX.',
      '.XwGGwGGwwX.',
      'XawwwwGwwwaX',
      'XawwwGwwwwaX',
      'XawwbbbwwwaX',
      'XayyyyyyyyaX',
      '.XaaaaaaaaX.',
      '..XXXXXXXX..',
    ],
  ],
  gem: [
    'Diamant',
    'Double les gains du jour en cas de victoire.',
    [
      '..XXXXXXXX..',
      '.XwllwlllgX.',
      'XwllwllwllgX',
      'XllllllllllX',
      '.XgglllgggX.',
      '..XglllggX..',
      '...XgllgX...',
      '....XggX....',
      '.....XX.....',
    ],
  ],
}
// Roll the gaps once per campaign, not once per attempt.
export function rewardCalendar(random = Math.random) {
  const days = []
  let next = 0
  while (true) {
    next += random() < 0.5 ? 2 : 3
    if (next > lastDay) return days
    days.push(next)
  }
}

// Debug previews must not consume the gameplay random stream.
export function debugCalendar(seed: number, plus: boolean) {
  let value = seed + (plus ? 1000000 : 0)
  return rewardCalendar(() => {
    value = (value * 16807) % 2147483647
    value = (value * 16807) % 2147483647
    return value / 2147483647
  })
}
