import { debugForm } from './debug'
import { digging, drawHole, type Hole, scratchFrame } from './dig'
import { context2D, required } from './dom'
import {
  drawBag,
  drawBones,
  drawFlies,
  drawReward,
  drawRobot,
  landscape,
  rainfall,
} from './effects'
import { drawDogHeart, drawHud, drawSpeech, resetHud } from './hud'
import { readCampaign } from './save'
import { Dialogue } from './speech'
import './style.css'
import { debugCalendar, rewardCalendar, rewards } from './bonuses'
import { attractsFlies, chooseMove, planMove, planNext, stepCats } from './cats'
import { targetPiles } from './dogs'
import type {
  Cat,
  Dog,
  Palette,
  Pile,
  Point,
  Reward,
  RewardKind,
  Robot,
  Trial,
  Walter,
} from './model'
import { dist, movePlayer, pos, walk } from './motion'
import {
  biscuitCoat,
  bone,
  c,
  canvas,
  cat,
  colors,
  dog,
  drawCloseup,
  garden,
  ink,
  man,
  oval,
  pile,
  poo,
  r,
  sprite,
  title,
} from './render'
import { stepRobot } from './robot'
import {
  difficulty,
  duration,
  extraRanks,
  items,
  lastDay,
  squeakCycle,
  squeakDuration,
  upgradePrice,
  weather,
} from './rules'

const $ = (s: string) => required<HTMLElement>(s)
const button = (s: string) => required<HTMLButtonElement>(s)
const home = $('#home'),
  panel = $('#panel'),
  score = $('#score'),
  toy = button('#toy'),
  story = $('#story'),
  sound = $('#sound')
let guest: Dog | null,
  pack: Dog[] = [],
  culprit: Dog | null
const dogDistance = (p: Point) => Math.min(...pack.map((h) => dist(h, p)))
let best = 0
try {
  best = +localStorage.winstonDailyBest || 0
} catch {}
function record() {
  score.innerHTML =
    '<svg viewBox="0 0 16 16"><path fill="#ffbf19" stroke="#542637" d="M4 2h8v1h3v4h-2v2h-3v2H9v2h3v2H4v-2h3v-2H6V9H3V7H1V3h3zM4 5H3v1h1zm8 0v1h1V5z"/><path fill="white" d="M5 3h2v4H5z"/></svg> Record ' +
    best
}
record()
let muted = false,
  ac: AudioContext
function beep(f: number, end: number, len = 0.13) {
  if (muted || !window.AudioContext) return
  ac ??= new AudioContext()
  const a = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime
  a.type = 'triangle'
  a.frequency.value = f
  a.frequency.exponentialRampToValueAtTime(end, t + len)
  v.gain.value = 0.14
  v.gain.exponentialRampToValueAtTime(0.001, t + len)
  a.connect(v).connect(ac.destination)
  a.start()
  a.stop(t + len)
}
function icon() {
  sound.innerHTML =
    '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M1 7h4l6-5v16l-6-5H1Z"/><path stroke="currentColor" stroke-width="2" fill="none" d="' +
    (muted ? 'M13 7l6 6m0-6-6 6' : 'M13 7q3 3 0 6M16 4q6 6 0 12') +
    '"/></svg>'
  sound.ariaLabel = muted ? 'Activer le son' : 'Couper le son'
}
icon()
sound.onclick = () => {
  muted = !muted
  icon()
  beep(440, 880)
}
// Les écrans partagent la progression. start() réinitialise les acteurs à chaque tentative.
let state:
  | 'menu'
  | 'opening'
  | 'run'
  | 'shop'
  | 'drama'
  | 'ending'
  | 'config'
  | 'pause' = 'menu'
let w: Walter, d: Dog, cats: Cat[], goal: Point | null, piles: Pile[]
let time = 0,
  cool = 0,
  freeze = 0,
  lost = 0,
  until = 0,
  msg = ''
let keys: Record<string, number> = {},
  action: () => void
function dialog(title: string, html: string, label: string, fn: () => void) {
  panel.hidden = false
  $('h2').textContent = title
  $('section').innerHTML = html
  $('#go').textContent = label
  action = fn
  keys = {}
}
$('#go').onclick = () => {
  panel.hidden = true
  action()
}
const intros = [
  'Les invités arrivent pour l’apéro.',
  'Félix a trouvé le pâté.',
  'Le voisin a apporté du chili.',
  'Le barbecue tourne à plein régime.',
  'Qui a donné du fromage à Félix ?',
  'Le dessert a des moustaches.',
  'Walter regrette le buffet à volonté.',
]
const holes: Hole[] = []
function tearUpLawn(h: Dog) {
  h.dugAt = time
  h.moving = false
  h.target = null
  holes.push({
    x: Math.max(22, Math.min(458, h.x - h.f * 32)),
    y: h.y,
    born: time,
    direction: h.f,
  })
}
function biteLimit() {
  return 3 + levels[5]
}
let day = 1,
  bank = 0,
  levels = items.map(() => 0),
  robot: Robot | null = null,
  earned = 0,
  cleared = false,
  stats: ReturnType<typeof difficulty>,
  sky: ReturnType<typeof weather>
let rewardDays = rewardCalendar()
let plus = false,
  finished = false,
  bones: Point[] = [],
  found = 0,
  ammo = 0,
  placed = 0,
  lure: (Point & { end: number }) | null = null
const throwBtn = button('#throw')
function quota() {
  return day === lastDay ? 3 : 2
}
function cap(i: number) {
  return items[i][3] + (plus ? extraRanks[i] : 0)
}
function fetchBone() {
  if (!plus || state !== 'run' || !ammo || lure || freeze) return
  ammo--
  const corners = [pos(35, 108), pos(445, 108), pos(35, 242), pos(445, 242)]
  lure = {
    ...corners.sort((a, b) => dogDistance(b) - dogDistance(a))[0],
    end: time + 1.85,
  }
  beep(510, 1160, 0.25)
  speak('Va chercher !')
}
throwBtn.onclick = fetchBone
function missions() {
  if (!plus) return
  if (placed < 3 && time >= [1, 8, 15][placed]) {
    let spot: Point = w
    for (let i = 0; i < 20; i++) {
      spot = remoteSpot(w, 135)
      if (bones.every((o) => dist(o, spot) > 62)) break
    }
    bones.push(spot)
    placed++
    beep(540, 950)
  }
  bones = bones.filter((o) => {
    if (dist(w, o) > 25) return true
    found++
    ammo++
    beep(820, 1640)
    say('Os d’or ! À toi de lancer !')
    return false
  })
  if (lure && lure.end <= time) lure = null
  throwBtn.disabled = !ammo || !!lure || !!freeze
  $('#ammo').textContent = `× ${ammo}`
}
let epilogue = false
function ending() {
  epilogue = false
  state = 'ending'
  $('main').classList.remove('playing')
  home.hidden = true
  throwBtn.hidden = story.hidden = toy.hidden = $('nav').hidden = true
  panel.classList.remove('shop')
  panel.classList.add('finale')
  const copy = plus
    ? 'De retour de vacances, le voisin vient chercher Biscuit. « Il a bien mangé ? » Walter hésite. Félix déterre quelque chose sous le trophée…'
    : 'Après onze ans à finir deuxième, Walter décroche la Pelouse d’or ! Le voisin enroule son gazon. Félix gratte la terre au pied du trophée…'
  dialog(
    plus ? 'Le casse des os d’or' : 'La Pelouse d’or !',
    '<p>' +
      copy +
      '</p><p>' +
      (plus
        ? 'Jour 12 · Le retour du voisin'
        : 'FIN · Les chats réclament une revanche.') +
      '</p>',
    plus ? 'Regarder sous la coupe' : 'Découvrir le New Game+',
    plus ? reveal : briefing,
  )
}
function reveal() {
  epilogue = true
  beep(490, 1200, 0.5)
  dialog(
    'La véritable fin',
    '<p>Félix avait enterré deux os en or gravés « Winston » et « Biscuit ». Pour une fois, les teckels délaissent la crotte. Walter peut enfin allumer le barbecue.</p><p>FIN · Douze jours pour faire griller une saucisse.</p>',
    'Rejouer en New Game+',
    briefing,
  )
}
function podium(t: number) {
  garden(true, t)
  for (let i = 0; i < 78; i++)
    r(
      (i * 97 + Math.sin(t * 3 + i) * 8 + 480) % 480,
      (i * 71 + t * 41) % 298,
      3,
      5,
      ['#ffe94f', '#ef594a', '#fffcce', '#32addd'][i % 4],
    )
  if (plus) {
    sprite(man, 429, 168, 3, -1, 0, {
      ...colors,
      t: '#913447',
      v: '#283860',
      h: '#bc7962',
    })
    sprite(dog, 346, 172, 2.5, -1, Math.round(Math.sin(t * 6) * 2), biscuitCoat)
    if (epilogue) {
      bone(300, 148 + Math.sin(t * 5) * 3)
      bone(178, 148 + Math.sin(t * 5) * 3)
      pile(239, 172, 1.3, t)
    }
  }
  sprite(
    dog,
    plus ? 130 : 128,
    172,
    plus ? 2.5 : 3,
    1,
    Math.round(Math.sin(t * 6) * 2),
  )
  sprite(man, 240, 172, 5)
  sprite(cat, plus ? 52 : 355, 172, plus ? 2 : 3, plus ? -1 : 1)
  const y = Math.round(23 + Math.sin(t * 3) * 3)
  for (const [i, row] of [
    'XXyyyyyXX',
    'yXyyyyyXy',
    'yXywyyyXy',
    'XyyyyyyyX',
    '..XyyyX..',
    '...XyX...',
    '....y....',
    '..XXXXX..',
  ].entries()) {
    for (let j = 0; j < row.length; j++)
      if (colors[row[j]]) r(222 + j * 4, y + i * 4, 4, 4, colors[row[j]])
  }
}
function briefing() {
  dialog(
    'New Game+ · Le voisin part en vacances',
    '<p>« Tu peux garder Biscuit ? Il mange de tout. » Les crottes avalées par les deux chiens se cumulent. Tu gardes tes achats et débloques de nouveaux rangs.</p><p>Récupère 2 os sur 3 par jour et les 3 en finale. B lance un os. Comme le PouikPouik, il distrait les deux chiens !</p><button id="back">Retour au podium</button>',
    'Commencer le jour 1',
    () => {
      plus = true
      finished = false
      day = 1
      rewardDays = trial ? debugCalendar(trial.seed, plus) : rewardCalendar()
      cleared = false
      time = earned = lost = bonus = found = extraPay = 0
      panel.classList.remove('finale')
      $('nav').hidden = false
      save()
      shop()
    },
  )
  $('#back').onclick = ending
}

function save() {
  if (testing) return
  try {
    localStorage.winstonGarden = JSON.stringify({
      day,
      bank,
      levels,
      plus,
      finished,
      rewardDays,
    })
    localStorage.winstonDailyBest = best
  } catch {}
}
try {
  const campaign = readCampaign(
    localStorage.getItem('winstonGarden'),
    rewardDays,
  )
  if (campaign) ({ day, bank, levels, plus, rewardDays, finished } = campaign)
} catch {
  /* Le navigateur peut interdire le stockage local. */
}
const hasSave = plus || day > 1 || bank || levels.some(Boolean)
const playLabel = $('#play').lastChild
if (hasSave && playLabel) playLabel.textContent = 'SUITE'
function intro() {
  beep(330, 660)
  dialog(
    '12 jours pour un trophée',
    '<p>Walter vise la Pelouse d’or. Les chats peuvent feinter ! Les mouches attirent les chiens vers les vieilles crottes.</p><p>Clique sur les crottes ou utilise les flèches pour les ramasser. Espace ou « PouikPouik ! » distrait Winston.</p><p>Tiens 25 secondes. Au départ, tu perds à la troisième crotte avalée. Guette les bonus violets !</p>',
    hasSave ? `Boutique · Jour ${day}` : 'Jour 1 · Au jardin !',
    hasSave ? shop : start,
  )
}
// Le prologue utilise sa propre horloge et ne lance pas la première journée.
let openingTime = 0
function opening() {
  state = 'opening'
  home.hidden = $('nav').hidden = true
  panel.classList.add('finale')
  dialog(
    'Le barbecue de Walter',
    '<p>Depuis 11 ans, Walter finit deuxième à la Pelouse d’or. Derrière le gazon en plastique du voisin. Dans 12 jours, le jury vient déjeuner ici !</p><p>Une crotte avalée, un trou dans le gazon ! Ramasse les crottes au toucher ou avec les flèches. PouikPouik (Espace) distrait Winston. Tiens 25 s !</p>',
    hasSave ? 'Continuer la partie' : 'Jour 1 · Au jardin !',
    () => {
      panel.classList.remove('finale')
      $('nav').hidden = false
      if (hasSave) shop()
      else start()
    },
  )
}
function drawOpening(t: number) {
  garden(true, t)
  const dash = Math.min(1, Math.max(0, (t - 1.4) / 1.2))
  const jump = Math.round(Math.sin(Math.PI * dash) * 10)
  sprite(man, 83, 152, 4, 1, -jump)
  const age = t - 2.6
  if (t >= 0.6 && age < 0) pile(312, 153, 2, t)
  if (age >= 0) drawHole({ x: 223, y: 153, born: 2.6, direction: 1 }, t, 1.45)
  sprite(
    cat,
    316 + Math.round(100 * Math.min(1, Math.max(0, t - 0.6))),
    151,
    3,
    1,
    t < 0.6 ? 4 : 0,
  )
  sprite(
    scratchFrame(age),
    164 +
      Math.round(105 * dash) +
      Math.round(45 * Math.max(0, Math.min(1, (age - 0.72) * 2))),
    155,
    3,
    1,
    Math.round(Math.sin(t * 7) * 2),
  )
  drawSpeech(
    t < 1.4
      ? 'Gazon impeccable !'
      : age < 0
        ? 'WINSTON, NON !'
        : 'J’AI SEMÉ HIER !',
    { x: 83, y: 152 - jump },
    [],
    [],
    false,
    32 - jump,
  )
}
if (hasSave) {
  const replay = document.createElement('button')
  replay.id = 'prologue'
  replay.textContent = 'Revoir l’intro'
  replay.onclick = opening
  home.append(replay)
}
$('#play').onclick = hasSave ? () => shop() : opening
$('#help').onclick = () => {
  if (state === 'menu') intro()
  else if (state === 'run') {
    state = 'pause'
    dialog(
      'Pause pipi',
      '<p>Jour ' +
        day +
        ' · ' +
        earned +
        ' crottes ramassées aujourd’hui</p><p>Clique ou utilise les flèches ou ZQSD. Le PouikPouik (Espace) attire les regards pendant ' +
        secondsLabel(squeakDuration(levels[6])) +
        '. Prochaine utilisation après ' +
        secondsLabel(squeakCycle(levels)) +
        '.</p><p>Les chiens oublient leurs cibles. Les crottes sans vapeur restent à ramasser, sans danger.</p>',
      'Reprendre',
      () => (state = 'run'),
    )
  }
}
let dialogue = new Dialogue(day)
function speak(text: string) {
  dialogue.speak(text, time)
}
let alertUntil = 0
function say(s: string, priority = false) {
  if (!priority && time < alertUntil) return
  msg = s
  until = time + 2.25
  if (priority) alertUntil = until
}

const crew: [string, Palette, number, number, number, number][] = [
  ['Félix', colors, 375, 120, 393, 215],
  [
    'Moka',
    { ...colors, a: '#925c48', o: '#603b38', g: '#f54b54' },
    72,
    198,
    115,
    123,
  ],
  [
    'Plume',
    { ...colors, a: '#a0adca', o: '#4f5c80', g: '#aa51bc' },
    290,
    248,
    244,
    126,
  ],
  [
    'Olive',
    { ...colors, a: '#504154', o: '#272033', g: '#74d445' },
    188,
    121,
    168,
    240,
  ],
]
function forecast() {
  if (plus)
    return `Winston et Biscuit · ${quota()} os sur 3 · B pour les distraire`
  if (day === lastDay)
    return 'Fin du monde dans 25 s. Le jury maintient le concours.'
  if (day === 3) return 'Première pluie ! Les crampons sont disponibles.'
  const n = difficulty(day, plus).count
  if (n > difficulty(day - 1, plus).count)
    return `${crew[n - 1][0]} rejoint la bande ! ${n} chats dans le jardin.`
  return (
    n +
    ' chat' +
    (n > 1 ? 's' : '') +
    ' · Attention aux feintes ! Sac noué = +4'
  )
}

let bag: (Point & { expires: number }) | null, bagAt: number, bonus: number
function remoteSpot(origin: Point, minRange: number) {
  let bestSpot: Point = origin,
    quality = -Infinity
  for (let i = 0; i < 32; i++) {
    const p = pos(38 + roll() * 404, 110 + roll() * 139)
    const value = Math.min(
      dist(p, origin) - minRange,
      dogDistance(p) - 105,
      dist(p, w) - 110,
      ...cats.map((a) => dist(a, p) - 55),
      ...piles.map((a) => dist(a, p) - 48),
      bag ? dist(p, bag) - 60 : 99,
      rare ? dist(p, rare) - 60 : 99,
      ...bones.map((b) => dist(p, b) - 55),
    )
    if (value > quality) {
      quality = value
      bestSpot = p
    }
    if (value >= 0) break
  }
  return bestSpot
}
function distractions() {
  if (!bag && time >= bagAt && time < duration - 2.95) {
    bag = { ...remoteSpot(w, 165), expires: time + 3 }
    bagAt = time + 6 + roll()
    beep(880, 1350)
    say('Sac déjà plein ! +4', true)
  }
  if (bag && time >= bag.expires) bag = null
  if (bag && dist(w, bag) < 23) {
    bag = null
    alertUntil = until = 0
    bonus += 4
    bank += 4
    beep(820, 1850, 0.32)
    speak('Déjà emballé ? Merci !')
  }
}
// Seule la simulation écrit les positions. Le rendu lit les mêmes acteurs.
function moveWalter(x: number, y: number, dt: number) {
  goal = movePlayer(w, goal, x, y, dt, sky, levels, time < coffeeUntil)
}
function price(i: number) {
  return upgradePrice(i, levels[i])
}
function cinema(t: number) {
  drawCloseup(t, deadline, !!guest && culprit === guest, cool)
}
function hasFlies(p: Pile) {
  return attractsFlies(p, time)
}
function dropPile(kitty: Cat, gold: true): Pile & Reward
function dropPile(kitty: Cat, gold?: false): Pile
function dropPile(kitty: Cat, gold = false): Pile | (Pile & Reward) {
  const p = {
    ...pos(kitty.x, kitty.y),
    born: time,
    ready: time + (gold ? 0 : stats.sniff),
    source: kitty.name,
  }
  const drop = gold ? { ...p, kind: 'gold' as const, expires: time + 4 } : p
  piles.push(drop)
  return drop
}
function nextMove(kitty: Cat) {
  planNext(kitty, time, stats, cats, w, dogDistance, roll)
}
function updateCats(dt: number) {
  stepCats(cats, time, dt, {
    drop: (cat) => dropPile(cat),
    next: nextMove,
    fake: (cat) => {
      say(`${cat.name} : « Tu y as cru ? »`)
      beep(660, 200, 0.22)
    },
    sound: () => beep(175, 95),
  })
}
function updateRobot(dt: number) {
  if (!robot) return
  const deposit = stepRobot(robot, piles, levels[3], time, dt)
  if (deposit) {
    collectPile(deposit)
    beep(330, 1320)
    dialogue.collected(time)
  }
}
let rare: Reward | null,
  scheduled: RewardKind | 'off' | 'auto',
  spawnTime: number,
  coffeeUntil: number,
  steakUntil: number,
  doublePay: boolean,
  extraPay: number

function planReward() {
  rare = null
  coffeeUntil = steakUntil = extraPay = 0
  doublePay = false
  scheduled = (testing && trial?.reward) || 'auto'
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
  const choices = (Object.keys(rewards) as RewardKind[]).filter(
    (k) => k !== 'paste' || lost > 0,
  )
  if (scheduled === 'off') return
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
  say(`${rewards[kind][0]} !`)
}

function collectPile(p: Pile) {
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
  if (scheduled === 'off') return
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
    say(`Aimant ! +${count}`)
  } else if (kind === 'paste') {
    lost = Math.max(0, lost - 1)
    say('Une crotte avalée en moins !')
  } else if (kind === 'gem') {
    doublePay = true
    say('Gains ×2 si tu gagnes !')
  }
}

function start() {
  if (trial) {
    rngState = trial.seed
    accum = 0
  }
  $('main').classList.toggle('ng', plus)
  bones = []
  placed = found = ammo = 0
  lure = null
  throwBtn.hidden = !plus
  panel.classList.remove('shop')
  beep(440, 1000)
  state = 'run'
  $('main').classList.add('playing')
  dialogue = new Dialogue(day)
  alertUntil = until = 0
  resetHud(bank)
  home.hidden = true
  story.hidden = toy.hidden = false
  $('#help').textContent = 'II'
  $('#help').ariaLabel = 'Pause'
  stats = difficulty(day, plus)
  sky = weather(day)
  w = { ...pos(215, 183), vx: 0, vy: 0 }
  d = { ...pos(51, 235), name: 'Winston' }
  goal = null
  guest = plus ? { ...pos(422, 110), name: 'Biscuit', f: -1 } : null
  pack = guest ? [d, guest] : [d]
  culprit = null
  piles = []
  holes.length = 0
  time = cool = freeze = lost = earned = bonus = 0
  bag = null
  planReward()
  bagAt = 3.6
  robot = levels[3]
    ? {
        ...pos(76, 120),
        waypoint: pos(410, 228),
        charge: 8 - levels[3],
        pulse: 0,
      }
    : null
  cats = crew.slice(0, stats.count).map(([name, palette, x, y, tx, ty]) => ({
    ...pos(x, y),
    name,
    palette,
    target: pos(tx, ty),
    move: 'normal',
    speed: 0,
    depart: 0,
    next: 0,
    approach: 0,
    passAt: 0,
    squat: false,
    sprinting: false,
    fakeUntil: 0,
  }))
  cats.forEach((kitty, i) => {
    const forced = testing && i === 0 && trial?.catMove
    planMove(
      kitty,
      forced && forced !== 'auto'
        ? forced
        : i === 0
          ? 'normal'
          : chooseMove(kitty, w, roll),
      1.28 + (i * stats.interval) / stats.count,
      time,
      stats,
    )
  })
  if (sky.apocalypse) speak('Qui a allumé le barbecue ?')
  else
    say(
      plus && day === 1
        ? 'Biscuit est en pension !'
        : sky.rain
          ? `${sky.label} · Attention, ça glisse !`
          : `Jour ${day} · ${intros[(day - 1) % intros.length]}`,
    )
  if (robot) dialogue.greet(time)
}
function secondsLabel(n: number) {
  return `${String(n).replace('.', ',')} s`
}
function shop() {
  if (finished) {
    ending()
    return
  }
  throwBtn.hidden = true
  state = 'shop'
  $('main').classList.remove('playing')
  story.hidden = toy.hidden = true
  if (!home.hidden) {
    score.textContent = `Jour ${cleared ? day - 1 : day} · Record ${best}`
  } else {
    title(0)
    home.hidden = true
    record()
  }
  panel.classList.add('shop')
  const heading =
    plus &&
    !cleared &&
    lost < biteLimit() &&
    time >= duration &&
    found < quota()
      ? 'Il manque des os !'
      : earned || lost
        ? cleared
          ? `Jour ${day - 1} réussi !`
          : `${culprit?.name || 'Winston'} a tout gobé !`
        : plus
          ? 'New Game+'
          : 'Chez Walter'
  let rows = items
    .map(([name, desc, , max], i) => {
      max = cap(i)
      const lv = levels[i],
        full = lv === max,
        locked = i === 4 && day < 3 && !plus
      if (i === 2)
        desc = full
          ? `Recharge en ${secondsLabel(squeakCycle(levels))}`
          : `Recharge ${secondsLabel(squeakCycle(levels))} → ${secondsLabel(squeakCycle(levels) - 1)}`
      if (i === 6)
        desc = full
          ? `Durée ${secondsLabel(squeakDuration(lv))}`
          : `Durée ${secondsLabel(squeakDuration(lv))} → ${secondsLabel(squeakDuration(lv + 1))}`
      if (i === 5)
        desc = full
          ? `${biteLimit()} crottes avalées max`
          : `Crottes avalées · ${biteLimit()} → ${biteLimit() + 1}`
      if (i === 4)
        desc = locked
          ? 'Disponible au jour 3'
          : [
              'Glisse réduite de 39 %',
              'Glisse réduite de 70 %',
              'Adhérence parfaite',
              'Vitesse sous pluie +15 %',
              'Vitesse sous pluie +15 %',
            ][lv]
      if (i === 3 && lv) desc = `Recharge en ${full ? 8 - lv : 7 - lv} s`
      return (
        '<button class="item" data-i="' +
        i +
        '" ' +
        (locked || full || bank < price(i) ? 'disabled' : '') +
        '><canvas width="12" height="12"></canvas><span>' +
        name +
        ' <small>' +
        lv +
        '/' +
        max +
        '</small><em>' +
        desc +
        '</em></span><b>' +
        (locked ? 'J3' : full ? 'MAX' : `${price(i)} <i></i>`) +
        '</b></button>'
      )
    })
    .join('')
  const outlook = weather(day)
  rows +=
    '<div class="weather ' +
    (outlook.apocalypse ? 'lava' : outlook.rain ? 'wet' : '') +
    '"><span>Jour ' +
    day +
    ' · ' +
    outlook.label +
    '</span><small>' +
    (outlook.rain
      ? levels[4] >= 3
        ? 'Crampons au maximum'
        : 'Terrain glissant'
      : 'Terrain sec') +
    ' · ' +
    difficulty(day, plus).count +
    ' chat' +
    (day === 1 && !plus ? '' : 's') +
    '</small></div>'
  let info =
    earned || bonus || lost
      ? '+' +
        earned +
        (bonus ? ` et +${bonus} de bonus` : ' ramassées') +
        ' · ' +
        lost +
        (lost === 1 ? ' crotte avalée' : ' crottes avalées')
      : 'Une crotte vaut 1, un sac vaut 4.'
  if (extraPay) info = `Diamant ! +${extraPay} en prime`
  dialog(
    heading,
    '<div class="summary">' +
      info +
      '<strong><i></i> Crottes ramassées ' +
      bank +
      '</strong></div><div class="grid">' +
      rows +
      '</div><div class="hint">' +
      forecast() +
      '</div>',
    (plus ? 'NG+ · ' : '') +
      ((!cleared && time >= duration) || (!cleared && lost)
        ? 'Retenter'
        : 'Jouer') +
      ' · Jour ' +
      day +
      '/12',
    start,
  )
  document.querySelectorAll<HTMLButtonElement>('.item').forEach((btn, i) => {
    const ctx = context2D(required<HTMLCanvasElement>('canvas', btn))
    items[i][4].forEach((l, y) => {
      ;[...l].forEach((ch, x) => {
        if (colors[ch]) {
          ctx.fillStyle = colors[ch]
          ctx.fillRect(x + 1, y + 1, 1, 1)
        }
      })
    })
    btn.onclick = () => {
      if (
        state !== 'shop' ||
        (i === 4 && day < 3 && !plus) ||
        levels[i] >= cap(i) ||
        bank < price(i)
      )
        return
      bank -= price(i)
      levels[i]++
      save()
      beep(550, 1540, 0.22)
      shop()
    }
  })
}
function end(win: boolean) {
  extraPay = win && doublePay ? earned + bonus : 0
  bank += extraPay
  cleared = win
  best = Math.max(earned, best)
  if (win && day === lastDay) finished = true
  else if (win) day++
  save()
  beep(win ? 400 : 250, win ? 1200 : 55, 0.55)
  shop()
}
// The garden clock stops at the final bite. Only a charged toy can interrupt it.
let closeup: { elapsed: number; p: Pile; beat: number; paused: boolean }
const deadline = 2.15
function threaten(p: Pile) {
  state = 'drama'

  throwBtn.hidden = true
  closeup = { elapsed: 0, p, beat: 0, paused: false }
  keys = {}
  $('nav').hidden = story.hidden = true
  toy.hidden = cool > 0
  toy.disabled = false
  setToy(0)
  beep(165, 46, 0.65)
}
function backToGarden() {
  throwBtn.hidden = !plus
  $('nav').hidden = story.hidden = toy.hidden = false
  toy.disabled = cool > 0
  setToy(cool)
  state = 'run'
}
function movieStep(dt: number) {
  const shot = closeup
  if (shot.paused) return
  const prev = shot.elapsed
  shot.elapsed += dt
  const t = shot.elapsed
  if (t < deadline && t >= shot.beat) {
    beep(185 + 35 * t, 48, 0.11)
    shot.beat = t + 0.235 - 0.087 * t
  }
  if (prev < deadline && t >= deadline) {
    toy.hidden = true
    beep(310, 36, 0.34)
  }
  if (prev < 2.86 && t >= 2.86) {
    piles.splice(piles.indexOf(shot.p), 1)
    lost = biteLimit()
    if (culprit) tearUpLawn(culprit)
  }
  if (t >= 2.86) {
    // Seule l’animation du dernier trou avance après le gros plan.
    draw(t - 2.86)
    if (t < 3.96) return
    backToGarden()
    end(false)
    return
  }
  cinema(t)
}
function listenToWalter(h: Dog) {
  h.target = null
  h.moving = false
  if (Math.abs(w.x - h.x) > 1) h.f = Math.sign(w.x - h.x)
}

function squeak() {
  if (
    state === 'drama' &&
    !closeup.paused &&
    closeup.elapsed < deadline &&
    cool <= 0
  ) {
    closeup.p.forgotten = true
    backToGarden()
    goal = null
  }
  if (state === 'run' && cool <= 0 && time >= steakUntil) {
    // Mark the pile itself so the two dogs cannot swap targets on waking.
    for (const h of pack) {
      if (h.target) h.target.forgotten = true
      listenToWalter(h)
    }
    freeze = squeakDuration(levels[6])
    cool = squeakCycle(levels)
    beep(1300, 380, 0.28)
    say(plus ? 'Les deux : « MON CANARD ! »' : 'Winston : « MON CANARD ! »')
    draw()
  }
}
toy.onclick = squeak
function aim(e: PointerEvent) {
  if (state !== 'run') return
  const b = canvas.getBoundingClientRect()
  const pointer = pos(
    ((e.clientX - b.left) * 480) / b.width,
    ((e.clientY - b.top) * 300) / b.height,
  )
  goal = pointer
  const hit = piles.find((p) => dist(pos(p.x, p.y - 12), pointer) < 25)
  if (hit) goal = pos(hit.x, hit.y)
  else
    for (const obj of [rare, ...bones, bag])
      if (obj && dist(pos(obj.x, obj.y - 13), goal) < 24) {
        goal = pos(obj.x, obj.y)
        break
      }
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  aim(e)
}
canvas.onpointermove = (e) => {
  if (e.buttons) aim(e)
}
window.onkeydown = (e) => {
  if (e.key === 'F2') {
    e.preventDefault()
    if (state !== 'config') debugMenu()
    return
  }
  if (state === 'config') return
  if (testing && e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault()
    trial && launch(trial)
    return
  }
  const a = e.key.toLowerCase()
  if (state === 'drama' && a === ' ') {
    e.preventDefault()
    if (!e.repeat) squeak()
    return
  }
  if (a === 'escape') {
    if (state === 'run') $('#help').click()
    else if (state === 'pause') $('#go').click()
  }
  if (state !== 'run') return
  if (a === ' ' || a.startsWith('arrow')) e.preventDefault()
  if (a === 'b' && !e.repeat) fetchBone()
  if (a === ' ' && !e.repeat) squeak()
  keys[a] = 1
}
window.onkeyup = (e) => delete keys[e.key.toLowerCase()]
window.onfocus = () => {
  if (state === 'drama') closeup.paused = false
}
window.onblur = () => {
  if (state === 'drama') closeup.paused = true
  if (state === 'run') $('#help').click()
}
function setToy(seconds: number) {
  const label = seconds > 0 ? `${Math.ceil(seconds)} s` : 'PouikPouik'
  const caption = $('#toyLabel')
  if (caption.textContent !== label) caption.textContent = label
  toy.style.setProperty(
    '--ready',
    `${Math.max(0, 1 - seconds / squeakCycle(levels))}turn`,
  )
  toy.ariaLabel = seconds > 0 ? `PouikPouik dans ${label}` : 'PouikPouik !'
}
// L'ordre compte en cas de contact simultané. On dépose les crottes avant
// le passage du robot, puis Walter peut ramasser avant la morsure.
function update(dt: number) {
  time += dt
  cool = Math.max(0, cool - dt)
  const justWoke = freeze > 0 && freeze <= dt
  freeze = Math.max(0, freeze - dt)
  const x =
      Number(Boolean(keys.arrowright || keys.d)) -
      Number(Boolean(keys.arrowleft || keys.q || keys.a)),
    y =
      Number(Boolean(keys.arrowdown || keys.s)) -
      Number(Boolean(keys.arrowup || keys.z || keys.w))
  moveWalter(x, y, dt)

  distractions()
  missions()
  updateCats(dt)
  updateReward()
  // Une courte réplique entre deux actions, jamais pendant le sprint.
  dialogue.tick(time, time < alertUntil ? dt : 0)
  if (!dialogue.current && time >= until) {
    if (time >= 3 && time - dt < 3)
      speak(
        sky.apocalypse ? 'Le jury arrive quand ?' : 'J’ai fermé la chatière…',
      )
    if (time >= 12 && time - dt < 12) speak('Félix, on avait dit quoi ?')
  }
  if (time >= duration - 6 && time - dt < duration - 6) {
    beep(370, 900)
    say(plus ? 'Les deux au sprint !' : 'Winston passe au sprint !', true)
  }
  // A fresh drop under a distracted dog must not cause an instant bite either.
  if (freeze || justWoke) {
    for (const p of piles) {
      if (dogDistance(p) < 14) p.forgotten = true
    }
  }
  piles.sort(
    (a, b) =>
      Number(!!a.forgotten) - Number(!!b.forgotten) ||
      dogDistance(a) - dogDistance(b),
  )
  updateRobot(dt)
  const ready =
    lure || freeze ? [] : piles.filter((p) => !p.forgotten && p.ready <= time)
  targetPiles(d, guest, ready, time)
  for (const h of pack) {
    if (freeze) {
      listenToWalter(h)
      continue
    }
    if (digging(h, time)) {
      h.target = null
      continue
    }
    const destination = lure || h.target
    const pace =
      stats.dog * (h === guest ? 0.86 : 1) * (time >= duration - 6 ? 1.32 : 1)
    walk(h, destination || h, dt * pace)
  }
  if (
    guest &&
    !freeze &&
    !pack.some((h) => digging(h, time)) &&
    dist(d, guest) < 36 &&
    !ready.some((p) => dogDistance(p) < 14)
  ) {
    const dir = guest.y >= d.y ? 1 : -1
    const gap = (36 - dist(d, guest)) * 0.5
    guest.y = Math.max(98, Math.min(259, guest.y + dir * gap))
    d.y = Math.max(98, Math.min(259, d.y - dir * gap))
  }
  for (const p of [...piles]) {
    if (dist(w, p) < 19 + 10 * levels[1]) {
      collectPile(p)
      if (!p.kind) beep(660, 1220)
      piles.splice(piles.indexOf(p), 1)
      if (!p.kind && earned % 5 === 0) speak('Félix, tu manges QUOI ?')
    } else if (
      !p.forgotten &&
      !freeze &&
      !lure &&
      time >= p.ready &&
      dogDistance(p) < 14
    ) {
      const hungry = pack.filter((h) => !digging(h, time) && dist(h, p) < 14)
      if (!hungry.length) continue
      culprit = hungry.reduce((a, b) => (dist(a, p) <= dist(b, p) ? a : b))
      if (lost === biteLimit() - 1) {
        threaten(p)
        return
      }
      if (p === rare) rare = null
      lost++
      tearUpLawn(culprit)
      piles.splice(piles.indexOf(p), 1)
      beep(220, 45, 0.35)
      const lines = [
        'J’ai semé hier !',
        'Onze ans de travail…',
        'C’est pas une carrière !',
        `${culprit.name}, ma pelouse !`,
      ]
      speak(lines[(day + holes.length - 2) % lines.length])
      if (lost >= biteLimit()) break
    }
  }
  score.textContent =
    (plus ? 'NG+ ' : 'Jour ') +
    day +
    '/12 · ' +
    (plus ? `Os ${found}/${quota()}` : sky.label) +
    '   •   Crottes ramassées ' +
    bank +
    '   •   Crottes avalées ' +
    lost +
    '/' +
    biteLimit() +
    '   •   ' +
    Math.max(0, Math.ceil(duration - time)) +
    ' s'
  setToy(Math.max(cool, steakUntil - time))
  toy.disabled = !!cool || time < steakUntil
  if (lost >= biteLimit() || time >= duration)
    end(lost < biteLimit() && (!plus || found >= quota()))
}
function draw(extra = 0) {
  garden(false, time, day, sky)
  landscape(time, sky, day)
  for (const hole of holes) drawHole(hole, time + extra)
  if (levels[1]) {
    c.beginPath()
    c.arc(w.x, w.y, 19 + 10 * levels[1], 0, Math.PI * 2)
    c.strokeStyle = '#ffffceaa'
    c.stroke()
  }
  if (goal) oval(goal.x, goal.y, 4, 2, 'white')
  for (const p of piles) {
    if (hasFlies(p)) drawFlies(p, time)
    if (p === rare) continue
    if (p.forgotten) sprite(poo, p.x, p.y, 2)
    else pile(p.x, p.y, 2, time)
  }

  drawBag(bag, time)
  drawBones(bones, lure, time)
  drawReward(rare, time, coffeeUntil, steakUntil, doublePay)
  const actors: (Walter | Dog | Cat | Robot)[] = [w, ...pack, ...cats]
  if (robot) actors.push(robot)
  for (const a of actors.sort((a, b) => a.y - b.y)) {
    if ('charge' in a) {
      drawRobot(a, time, levels[3], piles)
      continue
    }
    const kitty = 'palette' in a ? a : null
    const squat = kitty?.squat
    const bob = a.moving ? -Math.abs(Math.sin(time * 16)) * 4 : 0
    const age =
      'dugAt' in a && a.dugAt !== undefined ? time + extra - a.dugAt : -1
    sprite(
      a === w ? man : kitty ? cat : scratchFrame(age),
      a.x,
      a.y,
      a === w ? 2.5 : squat ? 1.75 : 2,
      kitty ? -a.f : a.f,
      bob,
      a === guest ? biscuitCoat : kitty?.palette,
      sky.apocalypse,
    )
    if (kitty?.sprinting) {
      for (let j = 0; j < 3; j++)
        r(a.x - a.f * (29 + 4 * j) - 6, a.y - 7 - j * 6, 13, 2, '#fffada')
    }
    if (kitty && kitty.fakeUntil > time) {
      c.font = '15px J'
      c.fillStyle = ink
      c.fillText('Ha !', a.x - 10, a.y - 46)
    } else if (squat) {
      const y = a.y - 54 + bob
      r(a.x - 3, y - 2, 7, 14, ink)
      r(a.x - 1, y, 3, 6, '#ffe343')
      r(a.x - 1, y + 8, 3, 2, '#ffe343')
    }
  }
  if (sky.rain) rainfall(time, sky, w)
  for (const h of pack) {
    const p = h.target
    if (p && piles.includes(p) && !freeze) {
      const y = p.y - 40 + Math.sin(time * 12) * 2
      const x =
        p.x + (guest && d.target === guest.target ? (h === guest ? 7 : -7) : 0)
      for (let j = 0; j < 7; j++) {
        r(x - 6 + j, y + j, 13 - 2 * j, 1, ink)
        if (j > 0 && j < 6)
          r(
            x - 5 + j,
            y + j,
            11 - 2 * j,
            1,
            h === guest ? '#46c7ff' : '#ff4534',
          )
      }
    }
    if (time >= duration - 6 && !freeze && h.moving) {
      for (let j = 0; j < 3; j++)
        r(h.x - h.f * (40 + (j % 2) * 4) - 5, h.y - 9 - j * 5, 10, 2, '#fff2ab')
    }
    if (freeze)
      drawDogHeart(h, squeakDuration(levels[6]) - freeze, time >= steakUntil)
  }
  drawHud({
    time,
    day,
    sky,
    plus,
    found,
    quota: quota(),
    bank,
    lost,
    limit: biteLimit(),
  })
  let caption = time < until ? msg : ''
  const line = dialogue.current
  if (line) {
    const mechanical = line.voice === 'Robot'
    const speaker = mechanical ? robot : w
    // Une fois déplacée, la phrase reste en bordure, sans saut entre deux positions.
    if (speaker && !line.docked) {
      const protectedObjects: Point[] = [...piles, ...bones]
      for (const item of [bag, rare, lure, goal])
        if (item) protectedObjects.push(item)
      line.docked = !drawSpeech(
        line.text,
        speaker,
        actors,
        protectedObjects,
        mechanical,
      )
    }
    if (line.docked && time >= alertUntil)
      caption = mechanical ? `Robot · ${line.text}` : `« ${line.text} »`
  }
  if (story.textContent !== caption) story.textContent = caption
}
const params = new URLSearchParams(location.search)
let testing = false,
  trial: Trial | null = null,
  rngState = 1,
  accum = 0
function roll() {
  if (!testing) return Math.random()
  rngState = (rngState * 16807) % 2147483647
  return rngState / 2147483647
}
function debugMenu() {
  state = 'config'
  $('main').classList.remove('playing')
  keys = {}
  $('#debugBar').hidden = true
  $('nav').hidden =
    home.hidden =
    story.hidden =
    toy.hidden =
    throwBtn.hidden =
      true
  panel.className = 'config'
  title(0)
  const config: Trial = trial || {
    day: Math.max(
      1,
      Math.min(12, parseInt(params.get('day') || '', 10) || day),
    ),
    plus: params.has('plus') ? params.get('plus') === '1' : plus,
    levels: [...levels],
    seed: 123,
    bank: bank,
  }
  debugForm(config, dialog, launch, () => {
    finished = true
    ending()
  })
}
function launch(settings: Trial) {
  testing = true
  trial = settings
  day = settings.day
  plus = settings.plus
  rewardDays = debugCalendar(settings.seed, plus)
  levels = [...settings.levels]
  bank = settings.bank
  cleared = finished = false
  keys = {}
  panel.hidden = true
  panel.className = ''
  $('#debugBar').hidden = false
  $('nav').hidden = false
  start()
}
$('#debug').onclick = $('#configure').onclick = debugMenu
$('#retry').onclick = () => trial && launch(trial)
if (
  params.get('debug') === '1' ||
  (params.get('debug') !== '0' &&
    document.documentElement.hasAttribute('data-debug'))
)
  debugMenu()

let last = 0
function frame(t: number) {
  const dt = Math.min(0.05, (t - last) / 1000)
  last = t
  if (state === 'opening') {
    openingTime += dt
    drawOpening(openingTime)
  } else if (state === 'ending') podium(t / 1000)
  else if (state === 'menu') title(t / 1000)
  else if (state === 'run') {
    if (testing) {
      // Le pas fixe rend les comparaisons entre deux essais reproductibles.
      accum += dt
      while (accum >= 1 / 60 && state === 'run') {
        update(1 / 60)
        accum -= 1 / 60
      }
    } else update(dt)
    if (state === 'run') draw()
  } else if (state === 'drama') movieStep(dt)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
