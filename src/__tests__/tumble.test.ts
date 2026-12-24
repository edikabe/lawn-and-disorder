import { expect, it } from 'vitest'
import { dist, pos } from '../motion'
import { readCampaign } from '../save'
import { pathDistance, Tumble, tumbleCycle } from '../tumble'

const walter = () => ({ ...pos(200, 150), vx: 15, vy: 0 })
const idle = { x: 0, y: 0 }
it('verrouille la direction et parcourt la même distance en diagonale quel que soit le pas', () => {
  for (const hz of [20, 60, 120]) {
    const w = walter(),
      tumble = new Tumble()
    expect(tumble.begin(w, pos(0.5, 0.5), pos(40, 150), [], 0)).toBe(true)
    for (let i = 0; i < hz / 5; i++) tumble.step(w, 1 / hz)
    expect(dist(w, walter())).toBeCloseTo(120)
    expect(w.vx).toBe(0)
    expect(tumble.active).toBe(false)
  }
})
it('vise la destination avant la crotte la plus proche et ne la dépasse pas', () => {
  const piles = [pos(100, 190), pos(185, 150)]
  for (const goal of [pos(230, 150), null]) {
    const w = walter(),
      tumble = new Tumble()
    tumble.begin(w, idle, goal, piles, 0)
    tumble.step(w, 0.2)
    expect(w.x).toBe(goal?.x ?? 185)
  }
})
it('ne consomme pas la roulade contre la clôture et ne permet pas de la relancer trop tôt', () => {
  const w = walter(),
    tumble = new Tumble()
  w.x = 458
  expect(tumble.begin(w, idle, null, [], 3)).toBe(false)
  expect(tumble.begin(w, pos(-1, 0), null, [], 3)).toBe(true)
  expect(tumble.cooldown).toBe(3)
  tumble.step(w, 2.99)
  expect(tumble.begin(w, idle, null, [], 3)).toBe(false)
  tumble.step(w, 0.01)
  expect(tumble.begin(w, idle, null, [], 3)).toBe(true)
})
it('mesure la collecte sur le trajet et non sur sa prolongation', () => {
  expect(pathDistance(pos(0, 0), pos(30, 0), pos(15, 18))).toBe(18)
  expect(pathDistance(pos(0, 0), pos(30, 0), pos(50, 0))).toBe(20)
})
it('conserve les rangs et réserve la recharge de deux secondes au New Game+', () => {
  expect([0, 1, 2, 3, 4].map(tumbleCycle)).toEqual([6, 5, 4, 3, 2])
  const campaign = { day: 5, bank: 20, levels: [1, 1, 0, 0, 0, 0, 0, 0, 1, 4] }
  expect(readCampaign(JSON.stringify(campaign), [])).toBeNull()
  expect(
    readCampaign(JSON.stringify({ ...campaign, plus: true }), [])?.levels,
  ).toEqual(campaign.levels)
})
