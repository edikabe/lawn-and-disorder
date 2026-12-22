import type { Point } from './model'

// Les coordonnées sont celles du canevas. On protège aussi les indicateurs
// qui dépassent des sprites (flèches des chiens, mouches, alerte des chats).
export function bubblePosition(
  speaker: Point,
  width: number,
  actors: Point[],
  objects: Point[],
  robot = false,
) {
  const x = Math.max(
    5,
    Math.min(475 - width, Math.round(speaker.x - width / 2)),
  )
  const y = Math.round(speaker.y) - (robot ? 56 : 87)
  if (y < 56) return null
  const intersects = (p: Point, halfWidth: number, height: number) =>
    p.x + halfWidth >= x &&
    p.x - halfWidth <= x + width &&
    p.y + 14 >= y &&
    p.y - height <= y + 27
  if (
    actors.some((a) => a !== speaker && intersects(a, 43, 65)) ||
    objects.some((p) => intersects(p, 26, 52))
  )
    return null
  return { x, y }
}

export type Voice = 'Walter' | 'Robot'
interface Line {
  voice: Voice
  text: string
}

const greetings = [
  'Bip. Ça sent le boulot.',
  'J’ai fait bac + pelle.',
  'J’aspire à mieux.',
  'Où sont mes congés ?',
]
const pickups = [
  'Miam. Enfin… non.',
  'Encore du fait maison !',
  'Merci pour le pourboire.',
  'Mon filtre démissionne.',
  'Ça, c’est du lourd.',
  'Je préférais la poussière.',
]

// Une seule phrase en attente pour éviter les réactions décalées.
// Les répliques ne consomment aucun tirage de la simulation.
export class Dialogue {
  current: (Line & { end: number; docked: boolean }) | null = null
  private next: (Line & { ready: number }) | null = null
  private index = 0
  constructor(private day: number) {}
  private show(line: Line, time: number) {
    this.current = {
      voice: line.voice,
      text: line.text,
      end: time + (line.voice === 'Walter' ? 3.6 : 3),
      docked: false,
    }
  }
  speak(text: string, time: number) {
    if (!this.current) this.show({ voice: 'Walter', text }, time)
    else if (!this.next) this.next = { voice: 'Walter', text, ready: time }
  }
  greet(time: number) {
    const text = greetings[(this.day - 1) % greetings.length]
    if (!this.current) this.show({ voice: 'Robot', text }, time)
    else this.next = { voice: 'Robot', text, ready: time }
  }
  collected(time: number) {
    // Laisser le +1 s'effacer et le robot reprendre sa patrouille.
    if (this.next?.voice === 'Robot') return
    const text = pickups[(this.day - 1 + this.index++) % pickups.length]
    this.next = { voice: 'Robot', text, ready: time + 0.65 }
  }
  tick(time: number, alertDuration = 0) {
    // Une alerte prioritaire masque le bandeau. Ce temps ne compte pas
    // dans les secondes de lecture si la bulle a déjà quitté le terrain.
    if (this.current?.docked) this.current.end += alertDuration
    if (this.current && time >= this.current.end) this.current = null
    if (!this.current && this.next && time >= this.next.ready) {
      this.show(this.next, time)
      this.next = null
    }
  }
}
