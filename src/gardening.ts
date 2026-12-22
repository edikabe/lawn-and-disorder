import type { Hole } from './dig'
import type { Walter } from './model'
import { dist } from './motion'

export const gardeningDay = 8
export const repairSeconds = [0, 1.5, 1, 0.75]

// Le joueur doit rester sur le même trou. Se déplacer annule la progression,
// sans dépenser l'unique réparation manuelle de la journée.
export class Gardening {
  target: Hole | null = null
  elapsed = 0
  used = false
  step(w: Walter, holes: Hole[], rank: number, time: number, dt: number) {
    const target =
      rank && !this.used && !w.moving
        ? (holes.find((h) => time - h.born >= 0.72 && dist(w, h) <= 19) ?? null)
        : null
    if (target !== this.target) this.elapsed = 0
    this.target = target
    if (!target) return null
    this.elapsed += dt
    if (this.elapsed + 1e-8 < repairSeconds[rank]) return null
    this.used = true
    this.target = null
    return target
  }
}
