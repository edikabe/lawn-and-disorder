import { expect, it } from 'vitest'
import { controllerProfile, gamepadReader } from '../gamepad'
import { movePlayer, pos } from '../motion'
import { padIcons } from '../pad-icons'
import { weather } from '../rules'

function setup() {
  const pad = {
    index: 0,
    id: 'Wireless Controller (Vendor: 054c Product: 0ce6)',
    mapping: 'standard',
    connected: true,
    axes: [0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
  } as const
  const read = gamepadReader()
  function poll() {
    const result = read([null, pad])
    if (!result || result.disconnected) throw Error('Manette non reconnue')
    return result
  }
  return { pad, read, poll }
}
it('identifie la DualSense par USB et affiche les boutons selon la position physique', () => {
  const { poll } = setup()
  expect(poll().profile.name).toBe('DualSense')
  const icons = padIcons(controllerProfile('DualSense Edge'))
  expect(icons.accept).toBe(icons.squeak)
  expect(icons.tumble).toBe(icons.back)
  expect(icons.accept).toContain('aria-label="Croix"')
  expect(icons.tumble).toContain('aria-label="Rond"')
  expect(icons.bone).toContain('aria-label="Carré"')
  for (const icon of Object.values(icons)) {
    expect(icon).toContain('<svg')
    expect(icon).not.toContain('<text')
  }
  expect(padIcons(controllerProfile('Xbox')).accept).toContain('aria-label="A"')
  expect(padIcons(controllerProfile('Switch Pro')).accept).toContain(
    'aria-label="B"',
  )
})
it('ignore la dérive et limite le défilement à un cran par inclinaison', () => {
  const { pad, poll } = setup()
  const axes: number[] = [0.1, 0.1]
  const read = gamepadReader()
  expect(read([{ ...pad, axes }])).toMatchObject({ active: false })
  pad.buttons[15].pressed = true
  expect(poll().navigation).toBe('right')
  expect(poll().navigation).toBeNull()
  pad.buttons[15].pressed = false
  poll()
  pad.buttons[12].pressed = true
  expect(poll().navigation).toBe('up')
})
it('ne répète pas les actions maintenues et signale une perte une seule fois', () => {
  const { pad, poll, read } = setup()
  for (const [index, action] of [
    [0, 'accept'],
    [1, 'back'],
    [1, 'tumble'],
    [2, 'bone'],
    [0, 'squeak'],
    [9, 'pause'],
  ] as const) {
    pad.buttons[index].pressed = true
    expect(poll()[action]).toBe(true)
    expect(poll()[action]).toBe(false)
    pad.buttons[index].pressed = false
    poll()
  }
  expect(read([])).toEqual({ disconnected: true })
  expect(read([{ ...pad, mapping: '' }])).toBeNull()
  expect(poll().changed).toBe(true)
})
it('module la vitesse de Walter même sous la pluie sans accélérer en diagonale', () => {
  const { pad, read } = setup()
  expect(read([{ ...pad, axes: [0.59, 0] }])?.move?.x).toBeCloseTo(0.5)
  for (const day of [1, 3]) {
    function travel(x: number, y: number) {
      const w = { ...pos(100, 150), vx: 0, vy: 0 }
      movePlayer(w, null, x, y, 0.05, weather(day), [0, 0, 0, 0, 0], false)
      return Math.hypot(w.x - 100, w.y - 150)
    }
    expect(travel(0.5, 0)).toBeCloseTo(travel(1, 0) / 2)
    expect(travel(1, 1)).toBeCloseTo(travel(1, 0))
  }
})
