// Le rendu des effets ne modifie ni les acteurs ni les compteurs.

import { rewards } from './bonuses'
import type { Palette, Pile, Point, Reward, Robot, Walter } from './model'
import { dist } from './motion'
import { bone, c, colors, ink, oval, poo, r } from './render'
import type { weather } from './rules'
export function drawBones(bones: Point[], lure: Point | null, time: number) {
  for (const o of bones) {
    oval(o.x, o.y, 16, 3, '#467942')
    const y = Math.round(o.y - 15 + Math.sin(time * 5) * 3)
    oval(o.x, y, 19, 13, '#fff1a080')
    bone(o.x, y)
    r(o.x + 14, y - 13, 1, 7, 'white')
    r(o.x + 11, y - 10, 7, 1, 'white')
  }
  if (lure) bone(lure.x, lure.y - 8)
}
export function landscape(
  t: number,
  sky: ReturnType<typeof weather>,
  day: number,
) {
  if (sky.rain) {
    r(0, 0, 480, 270, sky.type === 3 ? '#1b326b88' : '#19468061')
    for (let i = 0; i < 9; i++) {
      const x = 30 + ((i * 157 + day * 43) % 420),
        y = 89 + ((i * 49 + day * 27) % 169)
      oval(x, y, 26, 6, '#467a74')
      oval(x, y - 1, 24, 5, '#73aba9')
      r(x - 17, y - 3, 13, 1, '#c2e9db')
      const a = Math.floor((t * 12 + i * 3) % 10)
      r(x - a, y + 1, a * 2, 1, '#cdebea')
    }
  } else if (sky.type === 1) {
    r(0, 0, 480, 270, '#b5385836')
    for (let i = 0; i < 30; i++) {
      const x = (i * 157 + 7 * Math.sin(t + i) + 20) % 480,
        y = 65 + ((i * 43) % 191) + 5 * Math.sin(2 * t + i)
      if (Math.cos(t * 3 + i) > 0.1) {
        oval(Math.round(x), Math.round(y), 3, 3, '#ffec6e45')
        r(x, y, 2, 2, '#fff78e')
      }
    }
  }
}
export function rainfall(
  t: number,
  sky: ReturnType<typeof weather>,
  w: Walter,
) {
  for (let i = 0; i < (sky.type === 3 ? 192 : 110); i++) {
    const y = ((i * 131 + t * (190 + 35 * (i % 4))) % 280) - 12
    const x = (i * 179 + 560 - y * 0.24) % 500
    for (let j = 0; j < 3; j++)
      r(x - j, y + 3 * j, 1, 3, i % 3 ? '#d1efff99' : '#e4faffce')
  }
  if (w.moving) {
    for (let i = 0; i < 6; i++)
      r(w.x - 12 + i * 5, w.y - ((i * 3 + t * 36) % 8), 2, 2, '#c7efff')
  }
}

// Sac fermé, nœud jaune et empreinte blanche. Seul Walter peut le récupérer.
const bagSprite = [
  '....XXX...XXX....',
  '...XwttX.XttdX...',
  '...XdtwtXttddX...',
  '....XXttttdXX....',
  '.....XyyyyyX.....',
  '.....XoooooX.....',
  '....XattdttdX....',
  '...XawttttttdX...',
  '..XawttwtwtttdX..',
  '..XatwtwtwtwtdX..',
  '.XattwtttttwttdX.',
  '.XattttwwwttttdX.',
  '.XatttwwwwwttddX.',
  '.XdttwwwwwwwtddX.',
  '.XddtwwtttwwddDX.',
  '..XddtttttdddDX..',
  '...XDDDDDDDDDX...',
  '....XXXXXXXXX....',
]
const bagColors: Palette = {
  X: ink,
  w: '#fffced',
  a: '#7bfff3',
  t: '#00b9bf',
  d: '#00728b',
  D: '#164868',
  y: '#ffeb54',
  o: '#ff8a28',
}
export function drawBag(
  bag: (Point & { expires: number }) | null,
  time: number,
) {
  if (!bag) return
  const x = bag.x,
    y = bag.y - 19 + Math.round(Math.sin(time * 7) * 2)
  oval(x, bag.y, 15, 3, '#24443866')
  for (const [row, line] of bagSprite.entries()) {
    for (const [column, key] of [...line].entries()) {
      if (bagColors[key])
        r(x - 17 + column * 2, y - 18 + row * 2, 2, 2, bagColors[key])
    }
  }
  for (const side of [-1, 1]) {
    const sx = x + side * 18,
      sy = y + side * 7 + Math.sin(time * 10) * 3
    r(sx - 3, sy, 7, 1, 'white')
    r(sx, sy - 3, 1, 7, 'white')
  }
  r(x - 13, bag.y + 4, 26, 4, ink)
  r(x - 12, bag.y + 5, (24 * (bag.expires - time)) / 3, 2, '#ffd437')
}
export function drawFlies(p: Pile, time: number) {
  for (let i = 0; i < 3; i++) {
    const angle = time * 6 + p.x + i * 2.094
    const x = p.x + 14 * Math.cos(angle)
    const y = p.y - 27 + 6 * Math.sin(angle * 2)
    r(x - 2, y - 2, 6, 2, '#fffada')
    r(x, y, 3, 3, ink)
  }
}

export function drawRobot(
  bot: Robot,
  time: number,
  rank: number,
  piles: Pile[],
) {
  const x = bot.x,
    y = bot.y
  const active = bot.target && piles.includes(bot.target)
  if (active && bot.target) {
    const len = dist(bot, bot.target)
    for (let i = 0; i < 4; i++) {
      const f =
        ((i * 0.25 + 1 - ((time * 3) % 1)) % 1) * Math.min(1, 55 / (len || 1))
      r(
        x + (bot.target.x - x) * f - 1,
        y - 6 + (bot.target.y - y) * f,
        3,
        2,
        '#d7ffff',
      )
    }
  }
  oval(x, y, 18, 4, '#40583077')
  for (const side of [-1, 1]) {
    r(x + side * 14 - 3, y - 11, 6, 11, ink)
    r(x + side * 14 - 2, y - 9 + (Math.floor(time * 24) % 5), 4, 2, '#8e98ab')
    r(x + side * 10 - 5, y - 3, 11, 2, ink)
    r(x + side * 10 - 1, y - 4, 2, 6, '#daf5ee')
  }
  r(x - 15, y - 18, 30, 15, ink)
  r(x - 12, y - 22, 24, 5, ink)
  r(x - 13, y - 16, 26, 11, '#27989f')
  r(x - 10, y - 20, 20, 6, '#b5fff3')
  r(x - 10, y - 15, 20, 8, ink)
  for (const side of [-1, 1])
    r(x + side * 5 - 1 + bot.f, y - 13, 3, 4, active ? '#ffde52' : '#66ffe2')
  r(x - 7, y - 20, 14, 4, ink)
  r(
    x - 6,
    y - 19,
    12 * (1 - bot.charge / (8 - rank)),
    2,
    bot.charge ? '#ffac34' : '#62ff9a',
  )
  if (bot.pulse > time) {
    c.save()
    c.font = '16px J'
    c.fillStyle = ink
    c.fillText('+1', x + 14, y - 19 - 12 * (time + 0.65 - bot.pulse))
    c.restore()
  }
}
export function drawReward(
  rare: Reward | null,
  time: number,
  coffeeUntil: number,
  steakUntil: number,
  doublePay: boolean,
) {
  const gold = rare?.kind === 'gold'
  if (rare) {
    const { x, y, kind } = rare
    const bob = Math.round(Math.sin(time * 6) * 2)
    const cy = y - 13 + bob
    oval(x, cy, 20, 20, '#54265b')
    oval(x, cy, 18, 18, '#fff479')
    oval(x, cy, 16, 16, '#76377f')
    const pic = gold ? poo : (rewards[kind][2] ?? poo)
    const palette: Palette = gold
      ? { ...colors, o: '#fff692', b: '#ffb616' }
      : { ...colors, l: '#55edff', G: '#21833e' }
    pic.forEach((row, i) => {
      ;[...row].forEach((ch, j) => {
        if (palette[ch])
          r(x - 12 + 2 * j, cy - pic.length + 2 * i, 2, 2, palette[ch])
      })
    })
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + time * 2
      const sx = x + 21 * Math.cos(a),
        sy = cy + 21 * Math.sin(a)
      r(sx - 3, sy, 7, 1, '#fffbea')
      r(sx, sy - 3, 1, 7, '#fffbea')
    }
    r(x - 17, y + 10, 34, 5, ink)
    r(x - 16, y + 11, (32 * (rare.expires - time)) / 4, 3, '#ffec43')
  }
  const label = rare
    ? rewards[rare.kind][0] + (gold ? ' +10' : '')
    : time < coffeeUntil
      ? `Vitesse ×2 · ${Math.ceil(coffeeUntil - time)} s`
      : time < steakUntil
        ? `Entrecôte · ${Math.ceil(steakUntil - time)} s`
        : doublePay
          ? '×2 si victoire'
          : ''
  if (!label) return
  c.save()
  c.font = '14px J'
  r(11, 35, Math.ceil(c.measureText(label).width) + 14, 17, '#54265b')
  c.fillStyle = '#ffed76'
  c.fillText(label, 18, 47)
  c.restore()
}
