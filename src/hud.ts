import type { Palette, Point } from './model'
import { c, colors, ink, man, oval, poo, r } from './render'
import { duration, type weather } from './rules'
import { bubblePosition } from './speech'

const paper = '#fff6d8'
const heart = [
  '.XX.XX.',
  'XrrXrrX',
  'XwrrrrX',
  'XrrrrrX',
  '.XrrrX.',
  '..XrX..',
  '...X...',
]
function pixels(
  rows: string[],
  x: number,
  y: number,
  scale: number,
  palette: Palette = colors,
) {
  for (const [i, row] of rows.entries())
    for (const [j, key] of [...row].entries()) {
      const color = palette[key]
      if (color) r(x + j * scale, y + i * scale, scale, scale, color)
    }
}
function plate(x: number, y: number, width: number, h: number, fill: string) {
  r(x + 2, y, width - 4, h + 1, ink)
  r(x, y + 2, width, h - 3, ink)
  r(x + 2, y + 2, width - 4, h - 4, fill)
  r(x + 2, y + h - 5, width - 4, 3, '#893f292e')
}
function label(
  text: string,
  x: number,
  y: number,
  size: number,
  color = ink,
  max = 150,
) {
  c.fillStyle = color
  c.font = `${size}px J`
  c.fillText(text, x, y, max)
}

function forecastIcon(type: number, t: number) {
  const rain = type === 2 || type === 3
  if (!rain) {
    const sun = type === 4 ? '#ff6439' : '#ffd431'
    for (let i = 0; i < 8; i++) {
      const a = t * 0.65 + (i * Math.PI) / 4
      r(20 + 10 * Math.cos(a), 17 + 10 * Math.sin(a), 3, 3, sun)
    }
    oval(21, 18, 8, 8, ink)
    oval(21, 18, 6, 6, sun)
    if (type === 4 || type === 1)
      oval(24, 16, 5, 5, type === 4 ? ink : '#575384')
    return
  }
  for (const offset of [1, 0]) {
    const color = offset ? ink : '#def3ff'
    oval(21, 14, 7 + offset, 6 + offset, color)
    r(11 - offset, 14 - offset, 20 + 2 * offset, 5 + 2 * offset, color)
  }
  for (let i = 0; i < 4; i++)
    r(13 + i * 5, 20 + ((Math.floor(t * 14) + i * 2) % 5), 2, 4, '#80eaff')
  if (type === 3) pixels(['..yy', '.yy.', 'yyyy', '.yy.', '.y..'], 17, 14, 2)
}

function clock(t: number) {
  const left = duration - t,
    urgent = left <= 6
  const color = urgent ? '#ff5448' : left <= 10 ? '#ffb22b' : '#44d995'
  const x = 240 + (urgent ? Math.round(Math.sin(t * 35)) : 0)
  for (const side of [-1, 1]) {
    oval(x + 14 * side, 7, 7, 5, ink)
    oval(x + 14 * side, 7, 5, 3, '#ff9944')
  }
  oval(x, 21, 19, 19, ink)
  oval(x, 21, 13, 13, paper)
  c.beginPath()
  c.strokeStyle = color
  c.lineWidth = 3
  c.arc(
    x,
    21,
    16,
    -Math.PI / 2,
    -Math.PI / 2 + Math.PI * 2 * Math.max(0, left / duration),
  )
  c.stroke()
  c.textAlign = 'center'
  label(
    String(Math.max(0, Math.ceil(left))),
    x,
    27,
    21,
    urgent ? '#b32529' : ink,
  )
  c.textAlign = 'left'
}

function nerves(limit: number, lost: number) {
  const lives = limit - lost
  const angry = lives <= 1
  const face = man.slice(0, 12)
  face[9] = angry
    ? '.....XshhXXXXXhX...'
    : lost
      ? '.....XshhhXXXhX...'
      : '.....XshhXhhhXhX...'
  if (!lost) face[10] = '....XXssssXXXsXX...'
  pixels(face, 2, 272, 2, {
    ...colors,
    h: angry ? '#ff6852' : lost ? '#ff996a' : colors.h,
  })
  if (angry) {
    r(16, 282, 5, 2, ink)
    r(20, 284, 3, 2, ink)
    r(28, 282, 5, 2, ink)
    r(26, 284, 3, 2, ink)
  }
  for (let i = 0; i < limit; i++)
    pixels(
      heart,
      42 + 16 * i,
      278,
      2,
      i < lives
        ? { ...colors, r: '#ff4559' }
        : { ...colors, r: '#647584', w: '#647584' },
    )
}

interface HudStats {
  time: number
  day: number
  sky: ReturnType<typeof weather>
  plus: boolean
  found: number
  quota: number
  bank: number
  lost: number
  limit: number
}
let previousBank = 0,
  gain = 0,
  gainAt = -1
export function resetHud(bank: number) {
  previousBank = bank
  gainAt = -1
}
export function drawHud({
  time,
  day,
  sky,
  plus,
  found,
  quota,
  bank,
  lost,
  limit,
}: HudStats) {
  c.save()
  // Panneau de jardin et médaillon météo.
  for (const x of [18, 94]) r(x, 27, 6, 8, '#76402a')
  plate(6, 4, 109, 27, '#c57339')
  r(9, 7, 103, 2, '#ffbf63')
  r(9, 25, 103, 1, '#874029')
  r(36, 9, 75, 15, '#703922')
  oval(21, 18, 14, 14, ink)
  oval(21, 18, 12, 12, sky.type === 0 ? '#64cbff' : '#575384')
  forecastIcon(sky.type, time)
  label(`${(plus ? 'NG+ ' : 'Jour ') + day}/12`, 41, 22, 17, paper, 65)
  if (plus) {
    plate(120, 6, 66, 23, paper)
    label(`Os ${found}/${quota}`, 127, 22, 16, found >= quota ? '#146443' : ink)
  }
  clock(time)
  if (bank > previousBank) {
    gain = bank - previousBank
    gainAt = time
  }
  previousBank = bank
  const progress = (time - gainAt) / 0.68
  const bounce = progress < 1 ? Math.round(Math.sin(progress * Math.PI) * 3) : 0
  plate(314, 6 - bounce, 87, 25, '#ffdf76')
  pixels(poo, 320, 7 - bounce, 2)
  label(String(bank), 348, 24 - bounce, 20, ink, 47)
  if (progress < 1) {
    c.textAlign = 'right'
    label(`+${gain}`, 308, 25 - 7 * progress, 19, '#55253a')
  }
  nerves(limit, lost)
  c.restore()
}

// Si un acteur entre dans la bulle, la réplique reste dans le bandeau
// jusqu'à la fin de la phrase. Elle ne saute pas entre les deux positions.
let docked = false
export function beginSpeech() {
  docked = false
}
export function drawSpeech(
  text: string,
  w: Point,
  actors: Point[],
  objects: Point[],
) {
  if (docked) return false
  c.save()
  c.font = '15px J'
  const width = Math.min(190, Math.ceil(c.measureText(text).width) + 16)
  const box = bubblePosition(w, width, actors, objects)
  if (box) {
    const { x, y } = box
    plate(x, y, width, 21, paper)
    const tip = Math.round(w.x)
    for (let i = 0; i < 6; i++) {
      r(tip - 6 + i, y + 19 + i, 13 - i * 2, 2, ink)
      if (i < 4) r(tip - 4 + i, y + 18 + i, 9 - i * 2, 2, paper)
    }
    label(text, x + 8, y + 15, 15, ink, width - 16)
  } else docked = true
  c.restore()
  return !docked
}
