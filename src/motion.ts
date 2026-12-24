import type { Actor, Point, Walter } from './model'
import type { weather } from './rules'
export function pos(x: number, y: number) {
  return { x, y, f: 1 }
}
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export function walk(a: Actor, b: Point, s: number) {
  const l = dist(a, b)
  a.moving = l > 1
  if (!a.moving) return
  const v = Math.min(1, s / l)
  if (Math.abs(b.x - a.x) > 1) a.f = Math.sign(b.x - a.x)
  a.x = Math.max(22, Math.min(458, a.x + v * (b.x - a.x)))
  a.y = Math.max(98, Math.min(259, a.y + v * (b.y - a.y)))
}
// Sur sol humide, la vitesse converge vers la consigne. Le coefficient
// exponentiel préserve la même inertie lorsque la fréquence change.
export function movePlayer(
  w: Walter,
  goal: Point | null,
  x: number,
  y: number,
  dt: number,
  sky: ReturnType<typeof weather>,
  levels: number[],
  coffee: boolean,
) {
  const speed =
    (x || y ? Math.min(1, Math.hypot(x, y)) : 1) *
    164 *
    (coffee ? 2 : 1) *
    (1 + 0.2 * levels[0]) *
    (sky.rain && levels[4] === 4 ? 1.15 : 1)
  if (x || y) goal = null
  if (!sky.rain || levels[4] >= 3) {
    walk(w, x || y ? pos(w.x + x * 100, w.y + y * 100) : goal || w, speed * dt)
    return goal
  }
  const tau = (sky.type === 3 ? 0.28 : 0.21) * [1, 0.61, 0.3][levels[4]]
  const dx = x || y ? x : goal ? goal.x - w.x : 0,
    dy = x || y ? y : goal ? goal.y - w.y : 0
  const length = Math.hypot(dx, dy)
  const factor =
    (x || y ? speed : Math.min(speed, length / (tau * 0.56))) / (length || 1)
  const grip = 1 - Math.exp(-dt / tau)
  w.vx += (dx * factor - w.vx) * grip
  w.vy += (dy * factor - w.vy) * grip
  if (goal && length < 7) goal = null
  w.x += w.vx * dt
  w.y += w.vy * dt
  if (w.x < 22 || w.x > 458) {
    w.x = Math.max(22, Math.min(458, w.x))
    w.vx = 0
  }
  if (w.y < 98 || w.y > 259) {
    w.y = Math.max(98, Math.min(259, w.y))
    w.vy = 0
  }
  w.moving = Math.hypot(w.vx, w.vy) > 12
  if (Math.abs(w.vx) > 10) w.f = Math.sign(w.vx)
  return goal
}
