import type { Pile, Robot } from './model'
import { dist, pos, walk } from './motion'
// Start moving a little before the charge completes so travel doesn't cost
// another whole cooldown. Only a successful pickup spends the charge.
export function stepRobot(
  bot: Robot,
  piles: Pile[],
  rank: number,
  time: number,
  dt: number,
) {
  bot.charge = Math.max(0, bot.charge - dt)
  if (bot.target && !piles.includes(bot.target)) bot.target = null
  if (bot.charge <= 0.65 && !bot.target) {
    bot.target = piles.find((p) => p.kind !== 'gold')
  }
  if (!bot.target) {
    if (dist(bot, bot.waypoint) < 2)
      bot.waypoint = pos(bot.x < 240 ? 410 : 70, bot.y < 175 ? 228 : 122)
    walk(bot, bot.waypoint, dt * 38)
    return
  }
  walk(bot, bot.target, dt * 480)
  if (bot.charge > 0 || dist(bot, bot.target) > 13) return
  piles.splice(piles.indexOf(bot.target), 1)
  const collected = bot.target
  bot.target = null
  bot.charge = 8 - rank
  bot.pulse = time + 0.65
  return collected
}
