import { expect, it } from 'vitest'
import { bubblePosition } from '../speech'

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
