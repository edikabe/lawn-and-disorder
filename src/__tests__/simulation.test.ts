import { describe, it, expect } from 'vitest'
import type { Dog, Pile, Robot, Walter } from '../model'
import { targetPiles } from '../dogs'
import { attractsFlies } from '../cats'
import { movePlayer, pos, walk } from '../motion'
import { stepRobot } from '../robot'
import { weather } from '../rules'

const pile = (x: number, born = 0): Pile => ({
  x,
  y: 150,
  born,
  ready: born + 0.2,
  source: 'Félix',
})
const dog = (name: string): Dog => ({ ...pos(100, 150), name })

describe('Odorat', () => {
  it('attire Winston après deux secondes sauf en cas d’oubli', () => {
    const p = pile(120, 1)
    expect(attractsFlies(p, 2.99)).toBe(false)
    expect(attractsFlies(p, 3)).toBe(true)
    p.forgotten = true
    expect(attractsFlies(p, 4)).toBe(false)
  })
  it('répartit les cibles et donne la priorité à l’or', () => {
    const w = dog('Winston'),
      b = dog('Biscuit')
    const fresh = pile(102, 2),
      old = pile(320)
    targetPiles(w, b, [fresh, old], 3)
    expect(w.target).toBe(old)
    expect(b.target).toBe(fresh)
    fresh.kind = 'gold'
    targetPiles(w, b, [fresh, old], 3)
    expect([w.target, b.target]).toEqual([fresh, fresh])
    targetPiles(w, b, [], 3)
    expect([w.target, b.target]).toEqual([null, null])
  })
})
describe('Aspire-crottes', () => {
  const robot = (): Robot => ({
    ...pos(100, 150),
    charge: 0,
    pulse: 0,
    waypoint: pos(350, 150),
  })
  it('ne consomme la charge qu’au contact', () => {
    const bot = robot(),
      p = pile(180),
      piles = [p]
    expect(stepRobot(bot, piles, 1, 1, 0.05)).toBeUndefined()
    expect(bot.target).toBe(p)
    expect(stepRobot(bot, piles, 1, 1.2, 0.15)).toBe(p)
    expect(bot.charge).toBe(7)
    expect(piles).toHaveLength(0)
  })
  it('remplace une cible déjà prise et ignore la dorée', () => {
    const bot = robot(),
      gold: Pile = { ...pile(103), kind: 'gold' },
      other = pile(280)
    bot.target = pile(130)
    stepRobot(bot, [gold, other], 2, 1, 0.01)
    expect(bot.target).toBe(other)
    expect(bot.charge).toBe(0)
  })
})
describe('Déplacement', () => {
  it('limite la course à la cible et aux bords', () => {
    const a = pos(120, 150)
    walk(a, pos(122, 150), 20)
    expect(a.x).toBe(122)
    walk(a, pos(500, 150), 400)
    expect(a.x).toBe(458)
  })
  function advance(day: number, rank: number) {
    const w: Walter = { ...pos(100, 150), vx: 0, vy: 0 }
    movePlayer(w, null, 1, 0, 0.1, weather(day), [0, 0, 0, 0, rank], false)
    return w.x
  }
  it('réduit l’inertie à chaque rang de crampons', () => {
    expect(advance(7, 0)).toBeLessThan(advance(3, 0))
    for (let rank = 0; rank < 4; rank++)
      expect(advance(7, rank)).toBeLessThan(advance(7, rank + 1))
    expect(advance(7, 3)).toBe(advance(1, 0))
    expect(advance(1, 4)).toBe(advance(1, 0))
  })
})
