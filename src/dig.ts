import type { Dog, Point } from './model'
import { dog, kick, oval, r } from './render'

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
