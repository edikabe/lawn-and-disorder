import { expect, it } from 'vitest'
import { makeProut } from '../prout'

it('varie les sons courts sans saturation ni clic aux extrémités', () => {
  for (const rate of [44100, 48000]) {
    const lengths = new Set()
    for (let i = 0; i < 5; i++) {
      const data = makeProut(rate, i)
      lengths.add(data.length)
      expect(Math.abs(data[0]) + Math.abs(data[data.length - 1])).toBe(0)
      const peak = Math.max(...data.map(Math.abs))
      expect(peak).toBeGreaterThan(0.05)
      expect(peak).toBeLessThan(0.35)
    }
    expect(lengths.size).toBe(5)
  }
})
