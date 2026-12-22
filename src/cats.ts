import type { Cat, CatMove, Pile, Point } from './model'
import { dist, pos, walk } from './motion'
import { type difficulty, duration } from './rules'

// Les mouches signalent uniquement les dépôts encore convoités.
export function attractsFlies(p: Pile, time: number) {
  return !p.forgotten && time - p.born >= 2
}
export function chooseMove(kitty: Cat, w: Point, roll: () => number): CatMove {
  const chance = roll()
  if (chance < 0.19 && kitty.move !== 'fake') return 'fake'
  if (chance < 0.4) return 'stealth'
  if (chance < 0.59) return 'double'
  if (chance < 0.8 || dist(w, kitty) < 80) return 'sprint'
  return 'normal'
}

export function destinationFor(
  kitty: Cat,
  short: boolean,
  cats: Cat[],
  dogDistance: (p: Point) => number,
  roll: () => number,
) {
  let best: ReturnType<typeof pos> | undefined,
    highest = -Infinity
  for (let i = 0; i < 32; i++) {
    const angle = roll() * Math.PI * 2
    const distance = short ? 62 + roll() * 26 : 100 + roll() * 120
    const b = pos(
      kitty.x + distance * Math.cos(angle),
      kitty.y + distance * Math.sin(angle),
    )
    if (b.x < 35 || b.x > 445 || b.y < 106 || b.y > 252) continue
    const score = Math.min(
      dogDistance(b) - 80,
      ...cats
        .filter((other) => other !== kitty)
        .map((other) => dist(other.target, b) - 58),
    )
    if (score >= 0) return b
    if (score > highest) {
      highest = score
      best = b
    }
  }
  return (
    best ||
    pos(kitty.x + (kitty.x < 240 ? 1 : -1) * (short ? 76 : 150), kitty.y)
  )
}

export function planMove(
  kitty: Cat,
  move: CatMove,
  interval: number,
  time: number,
  stats: ReturnType<typeof difficulty>,
) {
  kitty.move = move
  kitty.next = time + interval
  kitty.sprinting = false
  kitty.squat = false
  kitty.depart = time
  kitty.speed = stats.cat
  const distance = dist(kitty, kitty.target)
  // Run through the drop, leaving time to get clear of it.
  if (move === 'stealth') {
    kitty.speed = Math.min(stats.cat * 1.35, distance / interval)
    kitty.passAt = distance * 0.45
  } else if (move === 'sprint') {
    kitty.speed *= 2.35
    kitty.depart = Math.max(time, kitty.next - (distance * 0.65) / kitty.speed)
    kitty.approach = (distance * 0.35) / (kitty.depart - time || interval)
  } else {
    kitty.speed = Math.max(
      stats.cat,
      distance / Math.max(0.25, interval - 0.36),
    )
  }
}

export function planNext(
  kitty: Cat,
  time: number,
  stats: ReturnType<typeof difficulty>,
  cats: Cat[],
  w: Point,
  dogDistance: (p: Point) => number,
  roll: () => number,
) {
  const second = kitty.move === 'double'
  const move = second ? 'second' : chooseMove(kitty, w, roll)
  kitty.target = destinationFor(kitty, second, cats, dogDistance, roll)
  const gap =
    stats.interval * (1.03 - (0.2 * time) / duration) * (0.91 + 0.18 * roll())
  planMove(kitty, move, second ? 0.44 : gap, time, stats)
}

// Les effets sonores et les gains restent à la charge de l'appelant.
export function stepCats(
  cats: Cat[],
  time: number,
  dt: number,
  {
    drop,
    next,
    fake,
    sound,
  }: {
    drop: (cat: Cat) => void
    next: (cat: Cat) => void
    fake: (cat: Cat) => void
    sound: () => void
  },
) {
  for (const kitty of cats) {
    if (time < kitty.depart) {
      walk(kitty, kitty.target, dt * kitty.approach)
      continue
    }
    walk(kitty, kitty.target, dt * kitty.speed)
    const left = dist(kitty, kitty.target)
    kitty.sprinting = kitty.move === 'sprint' && left > 1
    if (kitty.move === 'stealth' && left <= kitty.passAt) {
      drop(kitty)
      kitty.move = 'leaving'
    }
    if (left > 1) continue
    if (time < kitty.next) {
      kitty.squat = kitty.move !== 'leaving' && kitty.next - time < 0.38
      continue
    }
    if (kitty.move === 'fake') {
      kitty.fakeUntil = time + 0.52
      fake(kitty)
    } else if (kitty.move !== 'leaving') {
      drop(kitty)
      sound()
    }
    next(kitty)
  }
}
