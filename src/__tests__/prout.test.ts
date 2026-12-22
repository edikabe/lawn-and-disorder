import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { readProuts } from '../prout'

it('découpe les cinq extraits sans clic et à volume homogène', () => {
  const wav = readFileSync(new URL('../../assets/felix.wav', import.meta.url))
  expect(wav.readUInt32LE(24)).toBe(16000)
  const clips = readProuts(wav)
  expect(clips).toHaveLength(5)
  expect(clips.reduce((n, clip) => n + clip.length * 2, 44)).toBe(wav.length)
  for (const clip of clips) {
    expect(Math.abs(clip[0]) + Math.abs(clip[clip.length - 1])).toBe(0)
    expect(Math.max(...clip.map(Math.abs))).toBeLessThan(0.35)
    const rms = Math.sqrt(clip.reduce((sum, v) => sum + v * v, 0) / clip.length)
    expect(rms).toBeGreaterThan(0.04)
    expect(rms).toBeLessThan(0.06)
  }
})
