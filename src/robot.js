// Start moving a little before the charge completes so travel doesn't cost
// another whole cooldown. Only a successful pickup spends the charge.
function updateRobot(dt) {
  if (!robot) return
  const bot = robot
  bot.charge = Math.max(0, bot.charge - dt)
  if (!piles.includes(bot.target)) bot.target = null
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
  collectPile(bot.target)
  bot.target = null
  bot.charge = 8 - levels[3]
  bot.pulse = time + 0.65
  beep(330, 1320)
  say('Aspire-crottes : « SLURP ! »')
}

function drawRobot(bot) {
  const x = bot.x,
    y = bot.y
  const active = bot.target && piles.includes(bot.target)
  if (active) {
    const len = dist(bot, bot.target)
    for (let i = 0; i < 4; i++) {
      const f =
        ((i * 0.25 + 1 - ((time * 3) % 1)) % 1) * Math.min(1, 55 / (len || 1))
      r(
        x + (bot.target.x - x) * f - 1,
        y - 6 + (bot.target.y - y) * f,
        3,
        2,
        '#d7ffff',
      )
    }
  }
  oval(x, y, 18, 4, '#40583077')
  for (const side of [-1, 1]) {
    r(x + side * 14 - 3, y - 11, 6, 11, ink)
    r(x + side * 14 - 2, y - 9 + (Math.floor(time * 24) % 5), 4, 2, '#8e98ab')
    r(x + side * 10 - 5, y - 3, 11, 2, ink)
    r(x + side * 10 - 1, y - 4, 2, 6, '#daf5ee')
  }
  r(x - 15, y - 18, 30, 15, ink)
  r(x - 12, y - 22, 24, 5, ink)
  r(x - 13, y - 16, 26, 11, '#27989f')
  r(x - 10, y - 20, 20, 6, '#b5fff3')
  r(x - 10, y - 15, 20, 8, ink)
  for (const side of [-1, 1])
    r(x + side * 5 - 1 + bot.f, y - 13, 3, 4, active ? '#ffde52' : '#66ffe2')
  r(x - 7, y - 20, 14, 4, ink)
  r(
    x - 6,
    y - 19,
    12 * (1 - bot.charge / (8 - levels[3])),
    2,
    bot.charge ? '#ffac34' : '#62ff9a',
  )
  if (bot.pulse > time) {
    c.save()
    c.font = '16px J'
    c.fillStyle = ink
    c.fillText('+1', x - 6, y - 25 - 12 * (time + 0.65 - bot.pulse))
    c.restore()
  }
}
