import { extraRanks, items, lastDay } from './rules'

export interface Campaign {
  day: number
  bank: number
  levels: number[]
  plus: boolean
  finished: boolean
  rewardDays: number[]
}
const integer = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value)

// Les anciens tableaux s’arrêtent avant les crampons ou les nerfs d’acier.
// Garder l’ordre de la boutique pour ne pas déplacer les achats du joueur.
export function readCampaign(
  raw: string | null,
  fallbackCalendar: number[],
): Campaign | null {
  if (!raw) return null
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }
  if (!data || typeof data !== 'object') return null
  const { day, bank, levels, plus, finished, rewardDays } =
    data as Partial<Campaign>
  if (
    !integer(day) ||
    day < 1 ||
    !integer(bank) ||
    bank < 0 ||
    !Array.isArray(levels)
  )
    return null
  if (levels.length < 4 || levels.length > items.length) return null
  while (levels.length < items.length) levels.push(0)
  const ng = plus === true
  if (
    !items.every(
      (item, i) =>
        integer(levels[i]) &&
        levels[i] >= 0 &&
        levels[i] <= item[3] + (ng ? extraRanks[i] : 0),
    )
  )
    return null
  return {
    day: Math.min(day, lastDay),
    bank,
    levels,
    plus: ng,
    finished: finished === true || day > lastDay,
    rewardDays:
      Array.isArray(rewardDays) &&
      rewardDays.every((n) => integer(n) && n >= 1 && n <= lastDay)
        ? rewardDays
        : fallbackCalendar,
  }
}
