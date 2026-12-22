import type { Dog, Point } from './model'
import { colors, dog, kick, oval, poo, r } from './render'

export const scratchTime = 0.72
export interface Hole extends Point {
  born: number
  direction: number
}
export function digging(h: Dog, t: number) {
  return h.dugAt !== undefined && t - h.dugAt < scratchTime
}

export function scratchFrame(age: number) {
  return age >= 0 && age < scratchTime && Math.floor(age * 18) % 2 === 0
    ? kick
    : dog
}

// La terre reste derrière les acteurs. Les mottes suivent des arcs fixes
// pour ne pas modifier la séquence aléatoire du mode debug.
export function drawHole(h: Hole, t: number, scale = 1) {
  const age = t - h.born
  const size = scale * Math.min(1, 0.35 + age * 1.6)
  const { x, y } = h
  const a = Math.round(21 * size),
    b = Math.round(8 * size)
  oval(x, y + 2, a + 2, b + 1, '#57712c')
  oval(x, y, a, b, '#c68646')
  oval(x, y - 1, a - 3, Math.max(1, b - 2), '#68382e')
  oval(x, y - 2, Math.round(a * 0.65), Math.max(1, b - 4), '#402333')
  for (let i = 0; i < 9; i++) {
    const u = (age - i * 0.068) / 0.43
    if (u < 0) continue
    const k = Math.min(1, u)
    const dx = k * (14 + ((i * 17) % 47)) * scale
    const dy =
      (k * (((i * 7) % 17) - 8) - 4 * k * (1 - k) * (19 + ((i * 13) % 26))) *
      scale
    const px = x - h.direction * dx,
      py = y + dy
    const w = u >= 1 ? 3 : (4 + (i % 4)) * scale
    r(px, py, w, w * 0.8, '#67352b')
    r(px, py, w - 1, w * 0.45, '#bc773c')
    if (i % 2 === 0) r(px - 1, py - 2, w + 1, 2, '#83ba35')
  }
}

// Deux coups de patte ramènent la terre sur la base de la crotte.
export function coverPile(p: Point, age: number, side: number) {
  const progress = Math.min(1, age / 0.46)
  const height = Math.round(6 * progress)
  if (height > 0) {
    oval(p.x, p.y, 15, height, '#76432b')
    oval(p.x, p.y - 2, 14, height, '#bf8146')
    for (let i = -1; i <= 1; i++)
      r(p.x + i * 9 - 2, p.y - 2 - (i % 2), 5, 2, '#83ba35')
  }
  if (progress >= 1) return
  const u = (progress * 2) % 1
  const x = p.x + side * (23 - 16 * u)
  const y = p.y - 3 - Math.sin(u * Math.PI) * 5
  oval(x, y, 5, 3, '#382137')
  oval(x, y - 1, 4, 2, '#fff1c8')
  for (let i = 0; i < 3; i++)
    r(
      x - side * (5 + i * 3),
      y - 6 * Math.sin(u * Math.PI) + i * 2,
      3,
      3,
      '#a46737',
    )
}

// Une fois la terre dégagée, le goûter remonte jusqu'au museau.
export function unearth(
  p: Point,
  dog: Point,
  f: number,
  age: number,
  z: number,
  gold = false,
) {
  if (age < 0 || age >= scratchTime) return
  const u = Math.min(1, Math.max(0, (age - 0.38) / 0.34))
  const x = p.x + (dog.x + f * 10 * z - p.x) * u
  const y = p.y + (dog.y - 8 * z - p.y) * u - 10 * Math.sin(Math.PI * u)
  const size = 2 * (1 - u * 0.85)
  for (const [i, row] of poo.entries())
    for (const [j, key] of [...row].entries()) {
      if (colors[key])
        r(
          x + (j - 6) * size,
          y + (i - 11) * size,
          Math.ceil(size),
          Math.ceil(size),
          gold && key !== 'X' ? '#ffcd35' : colors[key],
        )
    }
  if (age < 0.3) coverPile(p, 1, 1)
}
