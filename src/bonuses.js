// One rare pickup per scheduled day, independent of the regular coins.
const rewards = {
  gold: ['Crotte dorée', 'Vaut 10 crottes. Les chiens foncent dessus !'],
  steak: [
    'Entrecôte',
    'Occupe les chiens pendant 5 secondes.',
    [
      '....XXXXX...',
      '..XXwwwwwX..',
      '.XwwrrrrrwX.',
      'XwrrrwwrrwX.',
      'XwrrwrrwrwX.',
      'XwrrrwwrrrwX',
      'XwwrrrwwrrwX',
      '.XwwwwrrwwX.',
      '..XXXXwwwX..',
      '......XXX...',
    ],
  ],
  coffee: [
    'Café',
    'Double la vitesse de Walter pendant 5 secondes.',
    [
      '..w..w..w...',
      '...w..w..w..',
      '.XXXXXXXX...',
      '.XbbbbbbXXX.',
      '.XwwwwwwXwX.',
      '.XwwrrwwX.X.',
      '.XwwrrwwXXX.',
      '..XwwwwX....',
      'XXXXXXXXXXX.',
      '.XwwwwwwwX..',
      '..XXXXXXX...',
    ],
  ],
  magnet: [
    'Aimant',
    'Ramasse toutes les crottes présentes.',
    [
      'XXXX....XXXX',
      'XwwX....XwwX',
      'XXXX....XXXX',
      'XrrX....XrrX',
      'XrrX....XrrX',
      'XrrX....XrrX',
      'XrrX....XrrX',
      '.XrrXXXXrrX.',
      '.XrrrrrrrrX.',
      '..XrrrrrrX..',
      '...XXXXXX...',
    ],
  ],
  paste: [
    'Dentifrice',
    'En test, départ à 1 bouchée. Annule une bouchée.',
    [
      '.......XXXX.',
      '......XwwwwX',
      '.....XwwwwX.',
      '....XuuwwX..',
      '...XuuuuX...',
      '..XwwuuX....',
      '.XwrwwX.....',
      '..XwwX......',
      '.XXXXX......',
      'XggX........',
      '.XX.........',
    ],
  ],
  gem: [
    'Diamant',
    'Double les gains du jour en cas de victoire.',
    [
      '..XXXXXXXX..',
      '.XwllwlllgX.',
      'XwllwllwllgX',
      'XllllllllllX',
      '.XgglllgggX.',
      '..XglllggX..',
      '...XgllgX...',
      '....XggX....',
      '.....XX.....',
    ],
  ],
}
// Roll the gaps once per campaign, not once per attempt.
function rewardCalendar(random = Math.random) {
  const days = []
  let next = 0
  while (true) {
    next += random() < 0.5 ? 2 : 3
    if (next > lastDay) return days
    days.push(next)
  }
}

// Debug previews must not consume the gameplay random stream.
function debugCalendar(seed, plus) {
  let value = seed + (plus ? 1000000 : 0)
  return rewardCalendar(() => {
    value = (value * 16807) % 2147483647
    value = (value * 16807) % 2147483647
    return value / 2147483647
  })
}
let rare, scheduled, spawnTime, coffeeUntil, steakUntil, doublePay, extraPay

function planReward() {
  rare = null
  coffeeUntil = steakUntil = extraPay = 0
  doublePay = false
  scheduled = (testing && trial.reward) || 'auto'
  spawnTime =
    scheduled === 'auto'
      ? rewardDays.includes(day)
        ? 7 + roll() * 2
        : Infinity
      : 2
  // Give the toothpaste a bite to undo in isolated tests.
  if (scheduled === 'paste') lost = 1
}

function spawnReward() {
  const choices = Object.keys(rewards).filter((k) => k !== 'paste' || lost > 0)
  const kind =
    scheduled === 'auto'
      ? choices[Math.floor(roll() * choices.length)]
      : scheduled
  spawnTime = Infinity
  if (kind === 'gold') {
    // Use a real cat, preferably one with some distance from the dogs.
    const candidates = cats.filter((cat) => cat.move !== 'fake')
    const kitty = (candidates.length ? candidates : cats).reduce((a, b) =>
      dogDistance(a) > dogDistance(b) ? a : b,
    )
    rare = dropPile(kitty, true)
    kitty.move = 'leaving'
    nextMove(kitty)
  } else {
    rare = { ...remoteSpot(w, 130), kind, expires: time + 4, ready: time }
  }
  beep(500, 1650, 0.36)
  say(rewards[kind][0] + ' !')
}

function collectPile(p) {
  earned++
  bank++
  if (p.kind === 'gold') {
    rare = null
    bonus += 9
    bank += 9
    beep(440, 1900, 0.4)
    say('Crotte dorée ! +10')
  }
}

function updateReward() {
  if (scheduled !== 'off' && time >= spawnTime) spawnReward()
  if (!rare) return
  if (time >= rare.expires) {
    if (rare.kind === 'gold') piles = piles.filter((p) => p !== rare)
    rare = null
    return
  }
  if (rare.kind === 'gold' || dist(w, rare) > 24) return
  const kind = rare.kind
  rare = null
  beep(730, 1990, 0.3)
  if (kind === 'steak') {
    steakUntil = time + 5
    freeze = 5
    say('À table ! 5 s de répit')
  } else if (kind === 'coffee') {
    coffeeUntil = time + 5
    say('Café ! Vitesse ×2')
  } else if (kind === 'magnet') {
    const count = piles.length
    piles.forEach(collectPile)
    piles = []
    say('Aimant ! +' + count)
  } else if (kind === 'paste') {
    lost = Math.max(0, lost - 1)
    say('Une bouchée annulée !')
  } else if (kind === 'gem') {
    doublePay = true
    say('Gains ×2 si tu gagnes !')
  }
}

function drawReward() {
  const gold = rare?.kind === 'gold'
  if (rare) {
    const { x, y, kind } = rare
    const bob = Math.round(Math.sin(time * 6) * 2)
    const cy = y - 13 + bob
    oval(x, cy, 20, 20, '#54265b')
    oval(x, cy, 18, 18, '#fff479')
    oval(x, cy, 16, 16, '#76377f')
    const pic = gold ? poo : rewards[kind][2]
    const palette = gold
      ? { ...colors, o: '#fff692', b: '#ffb616' }
      : { ...colors, l: '#55edff' }
    pic.forEach((row, i) =>
      [...row].forEach((ch, j) => {
        if (palette[ch])
          r(x - 12 + 2 * j, cy - pic.length + 2 * i, 2, 2, palette[ch])
      }),
    )
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + time * 2
      const sx = x + 21 * Math.cos(a),
        sy = cy + 21 * Math.sin(a)
      r(sx - 3, sy, 7, 1, '#fffbea')
      r(sx, sy - 3, 1, 7, '#fffbea')
    }
    r(x - 17, y + 10, 34, 5, ink)
    r(x - 16, y + 11, (32 * (rare.expires - time)) / 4, 3, '#ffec43')
  }
  let label = rare
    ? rewards[rare.kind][0] + (gold ? ' +10' : '')
    : time < coffeeUntil
      ? 'Vitesse ×2 · ' + Math.ceil(coffeeUntil - time) + ' s'
      : time < steakUntil
        ? 'Entrecôte · ' + Math.ceil(steakUntil - time) + ' s'
        : doublePay
          ? '×2 si victoire'
          : ''
  if (!label) return
  c.save()
  c.font = '14px J'
  r(11, 35, Math.ceil(c.measureText(label).width) + 14, 17, '#54265b')
  c.fillStyle = '#ffed76'
  c.fillText(label, 18, 47)
  c.restore()
}
