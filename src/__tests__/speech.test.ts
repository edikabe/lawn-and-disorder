import { expect, it } from 'vitest'
import { bubblePosition, Dialogue } from '../speech'

const walter = { x: 200, y: 200 }
it('place la réplique au-dessus de Walter et la garde dans le jardin', () => {
  expect(bubblePosition(walter, 100, [walter], [])).toEqual({ x: 150, y: 113 })
  for (const x of [22, 458]) {
    const box = bubblePosition({ x, y: 200 }, 180, [], [])
    expect(box?.x).toBeGreaterThanOrEqual(5)
    expect(box?.x).toBeLessThanOrEqual(295)
  }
})
it('libère la zone du chronomètre et des alertes', () => {
  expect(bubblePosition({ x: 200, y: 120 }, 100, [], [])).toBeNull()
})
it('cède la place aux personnages, aux objectifs et aux flèches', () => {
  expect(bubblePosition(walter, 100, [{ x: 280, y: 160 }], [])).toBeNull()
  expect(bubblePosition(walter, 100, [], [{ x: 200, y: 180 }])).toBeNull()
  expect(bubblePosition(walter, 100, [], [{ x: 390, y: 120 }])).not.toBeNull()
})

it('place la bulle au-dessus du petit robot en protégeant Walter', () => {
  const robot = { x: 76, y: 120 }
  expect(bubblePosition(robot, 100, [robot], [], true)).toEqual({
    x: 26,
    y: 64,
  })
  expect(
    bubblePosition(robot, 100, [robot, { x: 100, y: 145 }], [], true),
  ).toBeNull()
})
it('laisse Walter finir et affiche ensuite la réaction du robot', () => {
  const dialogue = new Dialogue(1)
  dialogue.speak('Bonjour', 0)
  dialogue.collected(1)
  dialogue.speak('Autre phrase', 2)
  dialogue.tick(3.59)
  expect(dialogue.current?.text).toBe('Bonjour')
  dialogue.tick(3.6)
  expect(dialogue.current?.voice).toBe('Robot')
  dialogue.tick(6.61)
  expect(dialogue.current).toBeNull()
})
it('varie les blagues et attend la fin de l’animation de collecte', () => {
  const d = new Dialogue(1)
  d.greet(0)
  d.tick(3)
  d.collected(4)
  d.tick(4.5)
  expect(d.current).toBeNull()
  d.tick(4.66)
  const first = d.current?.text
  expect(first).toBeTruthy()
  d.collected(7)
  d.tick(7.7)
  expect(d.current?.text).toBeTruthy()
  expect(d.current?.text).not.toBe(first)
})

it('préserve le temps de lecture quand une alerte occupe le bandeau', () => {
  const dialogue = new Dialogue(2)
  dialogue.greet(0)
  if (!dialogue.current) throw new Error('Bulle absente')
  dialogue.current.docked = true
  dialogue.tick(2, 1)
  dialogue.tick(3.9)
  expect(dialogue.current?.voice).toBe('Robot')
  dialogue.tick(4)
  expect(dialogue.current).toBeNull()
})
