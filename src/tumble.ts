import type { Point, Walter } from './model'
import { dist } from './motion'

export const tumbleDuration = 0.2
const reach = 120
export function tumbleCycle(rank = 0) {
  return 6 - rank
}

// La direction est verrouillée au départ. Une cible proche arrête Walter dessus.
export class Tumble {
  cooldown = 0
  elapsed = tumbleDuration
  private from: Point = { x: 0, y: 0 }
  private to: Point = { x: 0, y: 0 }
  get active() {
    return this.elapsed < tumbleDuration
  }
  begin(
    w: Walter,
    direction: Point,
    goal: Point | null,
    piles: Point[],
    rank: number,
  ) {
    if (this.cooldown > 0) return false
    const manual = direction.x || direction.y
    let target = goal && dist(goal, w) > 1 ? goal : null
    if (!manual && !target) {
      for (const pile of piles) {
        if (!target || dist(w, pile) < dist(w, target)) target = pile
      }
    }
    const dx = manual ? direction.x : target ? target.x - w.x : w.f
    const dy = manual ? direction.y : target ? target.y - w.y : 0
    const length = Math.hypot(dx, dy)
    if (!length) return false
    const scale =
      manual || !target ? reach / length : Math.min(1, reach / length)
    this.from = { x: w.x, y: w.y }
    this.to = {
      x: Math.max(22, Math.min(458, w.x + dx * scale)),
      y: Math.max(98, Math.min(259, w.y + dy * scale)),
    }
    if (dist(w, this.to) < 1) return false
    if (dx) w.f = Math.sign(dx)
    w.vx = w.vy = 0
    this.elapsed = 0
    this.cooldown = tumbleCycle(rank)
    return true
  }
  step(w: Walter, dt: number) {
    this.cooldown = Math.max(0, this.cooldown - dt)
    if (this.cooldown < 1e-8) this.cooldown = 0
    if (!this.active) return false
    this.elapsed = Math.min(tumbleDuration, this.elapsed + dt)
    if (tumbleDuration - this.elapsed < 1e-8) this.elapsed = tumbleDuration
    const progress = this.elapsed / tumbleDuration
    w.x = this.from.x + (this.to.x - this.from.x) * progress
    w.y = this.from.y + (this.to.y - this.from.y) * progress
    w.moving = this.active
    return true
  }
}

// Une crotte frôlée entre deux images doit aussi être ramassée.
export function pathDistance(a: Point, b: Point, p: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const t = Math.max(
    0,
    Math.min(
      1,
      ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1),
    ),
  )
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y)
}
