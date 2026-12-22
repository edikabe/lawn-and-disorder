// Every pile keeps its own position and age after the cat moves on.
function dropPile(kitty, gold = false) {
  const p = {
    ...pos(kitty.x, kitty.y),
    born: time,
    ready: time + (gold ? 0 : stats.sniff),
    source: kitty.name,
  }
  if (gold) Object.assign(p, { kind: 'gold', expires: time + 4 })
  piles.push(p)
  return p
}

function hasFlies(p) {
  return !p.forgotten && time - p.born >= 2
}

function drawFlies(p) {
  for (let i = 0; i < 3; i++) {
    const angle = time * 6 + p.x + i * 2.094
    const x = p.x + 14 * Math.cos(angle)
    const y = p.y - 27 + 6 * Math.sin(angle * 2)
    r(x - 2, y - 2, 6, 2, '#fffada')
    r(x, y, 3, 3, ink)
  }
}

function chooseMove(kitty) {
  const chance = roll()
  if (chance < 0.19 && kitty.move !== 'fake') return 'fake'
  if (chance < 0.4) return 'stealth'
  if (chance < 0.59) return 'double'
  if (chance < 0.8 || dist(w, kitty) < 80) return 'sprint'
  return 'normal'
}

function destinationFor(kitty, short) {
  let best,
    highest = -Infinity
  for (let i = 0; i < 32; i++) {
    const angle = roll() * Math.PI * 2
    const distance = short ? 62 + roll() * 26 : 100 + roll() * 120
    const b = pos(
      kitty.x + distance * Math.cos(angle),
      kitty.y + distance * Math.sin(angle),
    )
    if (b.x < 35 || b.x > 445 || b.y < 106 || b.y > 252) continue
    const score = Math.min(
      dogDistance(b) - 80,
      ...cats
        .filter((other) => other !== kitty)
        .map((other) => dist(other.target, b) - 58),
    )
    if (score >= 0) return b
    if (score > highest) {
      highest = score
      best = b
    }
  }
  return (
    best ||
    pos(kitty.x + (kitty.x < 240 ? 1 : -1) * (short ? 76 : 150), kitty.y)
  )
}

function planMove(kitty, move, interval) {
  kitty.move = move
  kitty.next = time + interval
  kitty.sprinting = false
  kitty.squat = false
  kitty.depart = time
  kitty.speed = stats.cat
  const distance = dist(kitty, kitty.target)
  // Run through the drop, leaving time to get clear of it.
  if (move === 'stealth') {
    kitty.speed = Math.min(stats.cat * 1.35, distance / interval)
    kitty.passAt = distance * 0.45
  } else if (move === 'sprint') {
    kitty.speed *= 2.35
    kitty.depart = Math.max(time, kitty.next - (distance * 0.65) / kitty.speed)
    kitty.approach = (distance * 0.35) / (kitty.depart - time || interval)
  } else {
    kitty.speed = Math.max(
      stats.cat,
      distance / Math.max(0.25, interval - 0.36),
    )
  }
}

function nextMove(kitty) {
  const second = kitty.move === 'double'
  const move = second ? 'second' : chooseMove(kitty)
  kitty.target = destinationFor(kitty, second)
  const gap =
    stats.interval * (1.03 - (0.2 * time) / duration) * (0.91 + 0.18 * roll())
  planMove(kitty, move, second ? 0.44 : gap)
}

function updateCats(dt) {
  for (const kitty of cats) {
    if (time < kitty.depart) {
      walk(kitty, kitty.target, dt * kitty.approach)
      continue
    }
    walk(kitty, kitty.target, dt * kitty.speed)
    const left = dist(kitty, kitty.target)
    kitty.sprinting = kitty.move === 'sprint' && left > 1
    if (kitty.move === 'stealth' && left <= kitty.passAt) {
      dropPile(kitty)
      kitty.move = 'leaving'
    }
    if (left > 1) continue
    if (time < kitty.next) {
      kitty.squat = kitty.move !== 'leaving' && kitty.next - time < 0.38
      continue
    }
    if (kitty.move === 'fake') {
      kitty.fakeUntil = time + 0.52
      say(kitty.name + ' : « Tu y as cru ? »')
      beep(660, 200, 0.22)
    } else if (kitty.move !== 'leaving') {
      dropPile(kitty)
      beep(175, 95)
    }
    nextMove(kitty)
  }
}
