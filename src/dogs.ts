import { attractsFlies } from './cats'
import type { Dog, Pile } from './model'
import { dist } from './motion'

// Les deux chiens partagent les mêmes priorités, mais Biscuit se démarque si possible.
export function targetPiles(
  d: Dog,
  guest: Dog | null,
  ready: Pile[],
  time: number,
) {
  const buzzing = ready.filter((p) => attractsFlies(p, time))
  d.target = (buzzing.length ? buzzing : ready).reduce<Pile | null>(
    (best, p) => (!best || dist(d, p) < dist(d, best) ? p : best),
    null,
  )
  if (guest) {
    const older = buzzing.filter((p) => p !== d.target)
    const other = older.length ? older : ready.filter((p) => p !== d.target)
    guest.target =
      other.reduce<Pile | null>(
        (last, p) => (!last || last.ready < p.ready ? p : last),
        null,
      ) || d.target
  }
  const jackpot = ready.find((p) => p.kind === 'gold')
  if (jackpot) {
    d.target = jackpot
    if (guest) guest.target = jackpot
  }
}
