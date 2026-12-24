import { expect, it } from 'vitest'
import { debugCalendar, rewardCalendar } from '../bonuses'
import {
  difficulty,
  squeakCycle,
  squeakDuration,
  upgradePrice,
  weather,
} from '../rules'

it('introduit les chats aux jours prévus et les réunit dès le début du NG+', () => {
  expect([1, 2, 4, 7].map((day) => difficulty(day).count)).toEqual([1, 2, 3, 4])
  expect(difficulty(1, true).count).toBe(4)
  expect(difficulty(12, true).sniff).toBe(0.14)
})
it('garde la finale sèche', () => {
  expect(weather(12)).toMatchObject({ apocalypse: true, rain: false })
})
it('arrondit les prix des Nerfs d’acier au supérieur', () => {
  expect([0, 1, 2].map((rank) => upgradePrice(5, rank))).toEqual([14, 24, 39])
})
it('espace les bonus et reproduit le calendrier de test', () => {
  expect(rewardCalendar(() => 0)).toEqual([2, 4, 6, 8, 10, 12])
  expect(rewardCalendar(() => 0.9)).toEqual([3, 6, 9, 12])
  for (const plus of [true, false]) {
    const days = debugCalendar(123, plus)
    expect(debugCalendar(123, plus)).toEqual(days)
    days.forEach((day, i) => {
      expect([2, 3]).toContain(day - (days[i - 1] ?? 0))
    })
  }
})

import { readCampaign } from '../save'

it('conserve les achats des versions à quatre à neuf améliorations', () => {
  for (const levels of [
    [2, 1, 2, 1],
    [2, 1, 2, 1, 0],
    [2, 1, 2, 1, 0, 0],
    [2, 1, 2, 1, 0, 0, 0],
    [2, 1, 2, 1, 0, 0, 0, 0],
    [2, 1, 2, 1, 0, 0, 0, 0, 0],
  ]) {
    const raw = JSON.stringify({ day: 7, bank: 31, levels })
    expect(readCampaign(raw, [2, 5])).toMatchObject({
      dogName: 'Digby',
      day: 7,
      bank: 31,
      levels: [2, 1, 2, 1, 0, 0, 0, 0, 0, 0],
      rewardDays: [2, 5],
    })
  }
})
it('vérifie les rangs selon la campagne et préserve le calendrier', () => {
  const data = {
    bank: 20,
    day: 12,
    levels: [6, 0, 0, 0, 0, 0, 4, 3, 0, 4],
    rewardDays: [3, 6, 9, 12],
  }
  expect(readCampaign(JSON.stringify(data), [])).toBeNull()
  expect(
    readCampaign(JSON.stringify({ ...data, plus: true }), []),
  ).toMatchObject(data)
  expect(readCampaign('corrompu', [])).toBeNull()
})

it('prolonge le PouikPouik sans permettre de figer les chiens en continu', () => {
  expect([0, 1, 2, 3, 4].map(squeakDuration)).toEqual([2, 2.5, 3, 3.5, 4])
  expect(squeakCycle([0, 0, 0, 0, 0, 0, 0])).toBe(8)
  expect(squeakCycle([0, 0, 5, 0, 0, 0, 4])).toBe(5)
})

it('restaure le nom du teckel sans perdre une sauvegarde au nom invalide', () => {
  const load = (dogName: unknown) =>
    readCampaign(
      JSON.stringify({ dogName, day: 4, bank: 18, levels: [1, 0, 0, 0] }),
      [],
    )
  expect(load('  P’tit  Loup ')?.dogName).toBe('P’tit Loup')
  for (const name of [null, 8, '', '<b>Toutou', 'BeaucoupTropLong']) {
    expect(load(name)).toMatchObject({ dogName: 'Digby', day: 4, bank: 18 })
  }
})
