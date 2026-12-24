import { version } from '../package.json'
import { creditsEnd, drawCredits, scoreCredits, silenceAt } from './credits'
import { debugForm } from './debug'
import {
  coverPile,
  digging,
  drawHole,
  type Hole,
  scratchFrame,
  scratchTime,
  unearth,
} from './dig'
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
import { browserGamepads, type Controller, gamepadReader } from './gamepad'
import { Gardening, gardeningDay, repairSeconds } from './gardening'
import { drawDogHeart, drawHud, drawRepair, drawSpeech, resetHud } from './hud'
import { padIcons } from './pad-icons'
import { playProut } from './prout'
import {
  defaultDogName,
  dogNameLimit,
  parseDogName,
  readCampaign,
} from './save'
import { type Direction, shopNeighbor } from './shop-navigation'
import { Dialogue } from './speech'
import { pathDistance, Tumble, tumbleCycle, tumbleDuration } from './tumble'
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
  branches,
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
  resumeShot = button('#resumeShot'),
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
function prout(quiet = false) {
  if (muted || !window.AudioContext) return
  ac ??= new AudioContext()
  playProut(ac, quiet)
}
function beep(f: number, end: number, len = 0.13, volume = 0.14) {
  if (muted || !window.AudioContext) return
  ac ??= new AudioContext()
  const a = ac.createOscillator(),
    v = ac.createGain(),
    t = ac.currentTime
  a.type = 'triangle'
  a.frequency.value = f
  a.frequency.exponentialRampToValueAtTime(end, t + len)
  v.gain.value = volume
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
  | 'credits'
  | 'opening'
  | 'run'
  | 'celebration'
  | 'shop'
  | 'drama'
  | 'ending'
  | 'config'
  | 'pause' = 'menu'
let w: Walter, d: Dog, cats: Cat[], goal: Point | null, piles: Pile[]
let time = 0,
  cool = 0,
  freeze = 0,
  until = 0,
  msg = ''
let choice: HTMLButtonElement | null = null
let keys: Record<string, number> = {},
  action: () => void
function dialog(title: string, html: string, label: string, fn: () => void) {
  highlight(null)
  panel.hidden = false
  $('h2').textContent = title
  $('section').innerHTML = html
  button('#go').disabled = false
  $('#go').textContent = label
  action = fn
  keys = {}
}
$('#go').onclick = () => {
  highlight(null)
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
let gardening = new Gardening()
function fillHole(h: Hole) {
  holes.splice(holes.indexOf(h), 1)
  repair = { x: h.x, y: h.y, at: time }
  say('Trou rebouché ! +1 cœur', true)
  beep(730, 1990, 0.3)
}
let repair: (Point & { at: number }) | null = null
function tearUpLawn(h: Dog, p: Pile) {
  h.snack = p
  h.dugAt = time
  h.moving = false
  h.target = null
  holes.push({
    x: p.x,
    y: p.y,
    born: time,
    direction: h.f,
  })
}
function holeLimit() {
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
const tumbleBtn = button('#tumble')
const tumbleText = $('#tumble span')
let tumble = new Tumble()
function refreshTumble() {
  const wait = Math.ceil(tumble.cooldown)
  const label = wait ? `${wait} s` : 'Roulade'
  if (tumbleText.textContent !== label) {
    tumbleText.textContent = label
    tumbleBtn.ariaLabel = wait ? `Roulade dans ${label}` : 'Roulade'
  }
  tumbleBtn.disabled = !!wait
  tumbleBtn.style.setProperty(
    '--ready',
    `${100 * (1 - tumble.cooldown / tumbleCycle(levels[9]))}%`,
  )
}
function startTumble() {
  if (state !== 'run') return
  const direction = movement()
  if (!tumble.begin(w, direction, goal, piles, levels[9])) return
  if (direction.x || direction.y) goal = null
  refreshTumble()
}
tumbleBtn.onclick = startTumble
tumbleBtn.onpointerdown = (event) => {
  if (event.pointerType === 'touch') {
    event.preventDefault()
    startTumble()
  }
}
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
function shovelRadius() {
  return 19 + 10 * levels[1]
}
// Les objets gardent leur portée habituelle sans la Pelle aimantée.
function objectRadius(base: number) {
  return levels[8] && levels[1] ? shovelRadius() : base
}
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
    if (dist(w, o) > objectRadius(25)) return true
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
  tumbleBtn.hidden =
    throwBtn.hidden =
    story.hidden =
    toy.hidden =
    $('nav').hidden =
      true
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
    `<p>Félix avait enterré deux os en or gravés « ${dogName} » et « Biscuit ». Pour une fois, les teckels délaissent la crotte. Walter peut enfin allumer le barbecue.</p><p>FIN · Douze jours pour faire griller une saucisse.</p>`,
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
const plusTitle = 'New Game+ · Double peine'
function briefing() {
  dialog(
    plusTitle,
    `<p>Le voisin part en vacances. « Tu peux garder Biscuit ? Il mange de tout. » Les trous des deux chiens se cumulent. Tu gardes tes achats et débloques de nouveaux rangs.</p><p>Récupère 2 os sur 3 par jour et les 3 en finale. ${controller ? padIcons(controller).bone : 'B'} lance un os. Comme le PouikPouik, il distrait les deux chiens !</p><button id="back">Retour au podium</button>`,
    'Commencer le jour 1',
    () => {
      plus = true
      finished = false
      day = 1
      rewardDays = trial ? debugCalendar(trial.seed, plus) : rewardCalendar()
      cleared = false
      repair = null
      holes.length = 0
      time = earned = bonus = found = extraPay = 0
      panel.classList.remove('finale')
      $('nav').hidden = false
      save()
      shop()
    },
  )
  $('#back').onclick = ending
}

let dogName = defaultDogName
function save() {
  if (testing) return
  try {
    localStorage.winstonGarden = JSON.stringify({
      dogName,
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
  if (campaign)
    ({ dogName, day, bank, levels, plus, rewardDays, finished } = campaign)
} catch {
  /* Le navigateur peut interdire le stockage local. */
}
// Le menu suspend la simulation en mémoire. Seul un rechargement de page
// nécessite de revenir au dernier point de sauvegarde de la campagne.
let suspended = false
function canContinue() {
  return (
    suspended || plus || finished || day > 1 || bank > 0 || levels.some(Boolean)
  )
}
function mainMenu() {
  highlight(null)
  state = 'menu'
  panel.hidden =
    story.hidden =
    toy.hidden =
    tumbleBtn.hidden =
    throwBtn.hidden =
    $('#debugBar').hidden =
      true
  panel.className = ''
  $('main').classList.remove('playing', 'ng')
  home.hidden = $('nav').hidden = false
  $('#help').textContent = '?'
  $('#help').ariaLabel = 'Règles du jeu'
  $('#playLabel').textContent = canContinue() ? 'Continuer' : 'Nouvelle partie'
  $('#newGame').hidden = $('#prologue').hidden = !canContinue()
  record()
  title(0)
}
function continueGame() {
  if (!suspended) {
    shop()
    return
  }
  suspended = false
  enterGarden()
  draw()
}
function newGame() {
  mainMenu()
  suspended = false
  time = bonus = earned = extraPay = 0
  holes.length = 0
  repair = null
  day = 1
  bank = 0
  levels = items.map(() => 0)
  plus = finished = cleared = false
  rewardDays = rewardCalendar()
  save()
  beginCredits()
}
function confirmNewGame() {
  const restart = canContinue()
  dialog(
    'Quel nom pour ton chien ?',
    `<p><label for="puppy">Nom du teckel · ${dogNameLimit} caractères max.</label></p>
    <input id="puppy" maxlength="${dogNameLimit}" autocomplete="off" spellcheck="false" placeholder="${defaultDogName}">
    ${restart ? `<p>Recommencer efface ta progression du jour ${day}, tes crottes et tes améliorations. Ton record sera conservé.</p>` : '<p>Walter va souvent crier son nom !</p>'}`,
    restart ? 'Recommencer' : 'Commencer',
    () => {
      dogName = parseDogName(input.value) ?? defaultDogName
      newGame()
    },
  )
  const input = required<HTMLInputElement>('#puppy')
  input.value = dogName
  input.oninput = () => {
    const valid = parseDogName(input.value) !== null
    input.setCustomValidity(
      valid
        ? ''
        : 'Commence par une lettre. Utilise des lettres, espaces, traits d’union ou apostrophes.',
    )
    button('#go').disabled = !valid
    if (!valid) input.reportValidity()
  }
  input.onkeydown = (event) => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.stopPropagation()
      event.preventDefault()
      if (!event.repeat) button('#go').click()
    }
  }
  secondaryAction('cancel', 'Annuler', mainMenu)
  input.select()
}
function secondaryAction(id: string, label: string, fn: () => void) {
  const button = document.createElement('button')
  button.id = id
  button.textContent = label
  button.onclick = fn
  $('section').append(button)
}
function intro() {
  beep(330, 660)
  dialog(
    '12 jours pour un trophée',
    `<p>Walter vise la Pelouse d’or. Les chats peuvent feinter ! Les mouches attirent les chiens vers les vieilles crottes.</p><p>${controller ? `Stick gauche ou croix pour ramasser. ${padIcons(controller).squeak}` : 'Clique sur les crottes ou utilise les flèches pour les ramasser. Espace'} ou « PouikPouik ! » distrait ${dogName}.</p><p>Tiens 25 secondes. Au départ, Walter craque au troisième trou. Un sac de graines en rebouche un. Guette les bonus violets !</p>`,
    'Retour au menu',
    mainMenu,
  )
}
// Le prologue utilise sa propre horloge et ne lance pas la première journée.
let creditsTime = 0
let musicStart = 0
let stopScore: (() => void) | undefined
function beginCredits() {
  state = 'credits'
  creditsTime = 0
  home.hidden = $('nav').hidden = true
  $('#skip').hidden = false
  if (!muted && window.AudioContext) {
    ac ??= new AudioContext()
    void ac.resume()
    musicStart = ac.currentTime
    stopScore = scoreCredits(ac)
  }
  drawCredits(0)
}
function stopCredits() {
  stopScore?.()
  stopScore = undefined
  $('#skip').hidden = true
}
function creditsStep(dt: number) {
  const before = creditsTime
  // Rester synchronisé avec les accents même si le rendu ralentit.
  creditsTime =
    stopScore && ac.state === 'running'
      ? Math.max(before, ac.currentTime - musicStart)
      : before + dt
  if (
    before < silenceAt + 0.34 &&
    creditsTime >= silenceAt + 0.34 &&
    creditsTime < silenceAt + 0.65
  )
    prout()
  if (creditsTime >= creditsEnd) opening()
  else drawCredits(creditsTime)
}
$('#skip').onclick = opening
let openingTime = 0
function opening() {
  stopCredits()
  openingTime = 0
  state = 'opening'
  if (!muted && window.AudioContext) ac ??= new AudioContext()
  home.hidden = $('nav').hidden = true
  panel.classList.add('finale')
  dialog(
    'Le barbecue de Walter',
    `<p>Depuis 11 ans, Walter finit deuxième à la Pelouse d’or. Derrière le gazon en plastique du voisin. Dans 12 jours, le jury vient déjeuner ici !</p><p>Félix enterre ses crottes. ${dogName} en raffole ! Pour les manger, il arrache le gazon à coups de pattes. Au troisième trou, Walter craque.</p><p>Ramasse les crottes avant lui ou distrais-le avec le PouikPouik (${controller ? padIcons(controller).squeak : 'Espace'}).</p>`,
    canContinue() ? 'Continuer la partie' : 'Jour 1 · Au jardin !',
    () => {
      panel.classList.remove('finale')
      $('nav').hidden = false
      if (canContinue()) continueGame()
      else start()
    },
  )
}
function drawOpening(t: number) {
  // La boîte de dialogue occupe le bas du jardin. Remonter la clôture
  // pour que les quatre silhouettes (trou compris) restent sur le gazon.
  garden(true, t, 1, weather(1), 102)
  c.save()
  c.translate(0, -12)
  const dash = Math.min(1, Math.max(0, (t - 1.4) / 1.2))
  const jump = Math.round(Math.sin(Math.PI * dash) * 10)
  sprite(man, 83, 152, 4, 1, -jump)
  const age = t - 2.6
  if (t >= 0.6 && age < 0) pile(300, 153, 2, t)
  if (age >= 0) drawHole({ x: 300, y: 153, born: 2.6, direction: 1 }, t, 1.45)
  sprite(
    cat,
    330 + Math.round(84 * Math.min(1, Math.max(0, t - 1.12))),
    151,
    3,
    1,
    t < 0.6 ? 4 : 0,
  )
  if (t >= 0.6 && age < 0) coverPile({ x: 300, y: 153 }, t - 0.6, 1)
  sprite(
    scratchFrame(age),
    186 +
      Math.round(
        83 * dash - 69 * Math.max(0, Math.min(1, (age - scratchTime) * 2)),
      ),
    155,
    3,
    1,
    Math.round(Math.sin(t * 7) * 2),
  )
  unearth({ x: 300, y: 153 }, { x: 269, y: 155 }, 1, age, 3)
  drawSpeech(
    t < 1.4
      ? 'Gazon impeccable !'
      : age < 0
        ? `${dogName.toUpperCase()}, NON !`
        : 'J’AI SEMÉ HIER !',
    { x: 83, y: 152 - jump },
    [],
    [],
    false,
    32 - jump,
  )
  c.restore()
}
$('#prologue').onclick = beginCredits
$('#play').onclick = () => (canContinue() ? continueGame() : confirmNewGame())
$('#newGame').onclick = confirmNewGame
$('#help').onclick = () => {
  if (state === 'menu') intro()
  else if (state === 'run') showPause()
}
function returnToMenu() {
  if (testing) {
    // Quitter l'essai isolé sans toucher à la sauvegarde de la campagne.
    location.replace(`${location.href.split(/[?#]/)[0]}?debug=0`)
    return
  }
  suspended = state === 'pause'
  mainMenu()
}
function showPause() {
  state = 'pause'
  dialog(
    'Pause pipi',
    `<p>Jour ${day} · ${Math.ceil(duration - time)} s restantes · ${earned} ramassée${earned === 1 ? '' : 's'}</p><p>${controller ? `${controller.name} · Stick gauche ou croix · ${padIcons(controller).pause} : pause` : 'Touche la pelouse ou utilise les flèches ou ZQSD.'} Le PouikPouik (${controller ? padIcons(controller).squeak : 'Espace'}) distrait les chiens pendant ${secondsLabel(squeakDuration(levels[6]))}. Recharge en ${secondsLabel(squeakCycle(levels))}.</p><p>Roulade (${controller ? padIcons(controller).tumble : 'Maj'}) · recharge ${tumbleCycle(levels[9])} s. Les crottes sans vapeur ne tentent plus les chiens.</p>`,
    'Reprendre',
    () => (state = 'run'),
  )
  secondaryAction('menuButton', 'Menu principal', returnToMenu)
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
  if (levels[7])
    return `Reste sur un trou ${secondsLabel(repairSeconds[levels[7]])} pour le reboucher · 1 fois par jour`
  if (day === gardeningDay && !plus)
    return 'Nouveau · Main verte dans la branche Pelouse !'
  if (plus)
    return `${dogName} et Biscuit · ${quota()} os sur 3 · ${controller ? padIcons(controller).bone : 'B'} pour les distraire`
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
  if (bag && dist(w, bag) < objectRadius(23)) {
    bag = null
    alertUntil = until = 0
    bonus += 4
    bank += 4
    beep(820, 1850, 0.32)
    speak('Déjà emballé ? Merci !')
  }
}
// Seule la simulation écrit les positions. Le rendu lit les mêmes acteurs.
function movement() {
  const x =
      Number(Boolean(keys.arrowright || keys.d)) -
      Number(Boolean(keys.arrowleft || keys.q || keys.a)),
    y =
      Number(Boolean(keys.arrowdown || keys.s)) -
      Number(Boolean(keys.arrowup || keys.z || keys.w))
  return !x && !y && padMove ? padMove : { x, y }
}
function moveWalter(x: number, y: number, dt: number) {
  goal = movePlayer(w, goal, x, y, dt, sky, levels, time < coffeeUntil)
}
function price(i: number) {
  return upgradePrice(i, levels[i])
}
function cinema(t: number) {
  drawCloseup(
    t,
    deadline,
    !!guest && culprit === guest,
    cool,
    culprit?.name ?? dogName,
    closeup.variant,
  )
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
    side: kitty.f,
    source: kitty.name,
  }
  const drop = gold ? { ...p, kind: 'gold' as const, expires: time + 4 } : p
  piles.push(drop)
  prout(kitty.move === 'stealth')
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
    },
  })
}
function updateRobot(dt: number) {
  if (!robot) return
  const deposit = stepRobot(robot, piles, levels[3], time, dt)
  if (deposit) {
    collectPile(deposit)
    beep(330, 1320, 0.09, 0.055)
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
  // En debug, simuler un dégât ancien sans immobiliser Digby.
  if (scheduled === 'seeds') {
    holes.push({ x: 155, y: 203, born: -2, direction: 1 })
  }
}

function spawnReward() {
  const choices = (Object.keys(rewards) as RewardKind[]).filter(
    (k) => k !== 'seeds' || holes.length > 0,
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
  if (kind !== 'gold') beep(500, 1650, 0.36)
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
  if (rare.kind === 'gold' || dist(w, rare) > objectRadius(24)) return
  if (scheduled === 'off') return
  const kind = rare.kind
  rare = null
  if (kind !== 'seeds') beep(730, 1990, 0.3)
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
  } else if (kind === 'seeds') {
    if (holes[0]) fillHole(holes[0])
  } else if (kind === 'gem') {
    doublePay = true
    say('Gains ×2 si tu gagnes !')
  }
}

function enterGarden() {
  state = 'run'
  $('main').classList.add('playing')
  $('main').classList.toggle('ng', plus)
  tumbleBtn.hidden = false
  throwBtn.hidden = !plus
  home.hidden = true
  story.hidden = toy.hidden = false
  $('#help').textContent = 'II'
  $('#help').ariaLabel = 'Pause'
}
function start() {
  if (trial) {
    rngState = trial.seed
    accum = 0
  }
  bones = []
  placed = found = ammo = 0
  lure = null
  panel.classList.remove('shop')
  beep(440, 1000)
  tumble = new Tumble()
  refreshTumble()
  enterGarden()
  dialogue = new Dialogue(day)
  alertUntil = until = 0
  resetHud(bank)
  stats = difficulty(day, plus)
  sky = weather(day)
  w = { ...pos(215, 183), vx: 0, vy: 0 }
  d = { ...pos(51, 235), name: dogName }
  goal = null
  guest = plus ? { ...pos(422, 110), name: 'Biscuit', f: -1 } : null
  pack = guest ? [d, guest] : [d]
  culprit = null
  piles = []
  gardening = new Gardening()
  repair = null
  holes.length = 0
  time = cool = freeze = earned = bonus = 0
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
  tumbleBtn.hidden = throwBtn.hidden = true
  state = 'shop'
  $('main').classList.remove('playing')
  story.hidden = toy.hidden = true
  home.hidden = true
  title(0)
  record()
  panel.classList.add('shop')
  const damage = holes.length
  const heading =
    plus &&
    !cleared &&
    holes.length < holeLimit() &&
    time >= duration &&
    found < quota()
      ? 'Il manque des os !'
      : cleared || earned || damage
        ? cleared
          ? `Jour ${day - 1} réussi !`
          : 'Le trou de trop !'
        : plus
          ? plusTitle
          : 'Chez Walter'
  const available = (i: number) =>
    i === 8
      ? levels[1] > 0
      : plus || day >= (i === 4 ? 3 : i === 7 ? gardeningDay : 1)
  function card(i: number) {
    let [name, desc, , max] = items[i]
    max = cap(i)
    const lv = levels[i],
      full = lv === max
    if (i === 2)
      desc = full
        ? `Recharge en ${secondsLabel(squeakCycle(levels))}`
        : `Recharge ${secondsLabel(squeakCycle(levels))} → ${secondsLabel(squeakCycle(levels) - 1)}`
    if (i === 9)
      desc = full
        ? `Recharge en ${tumbleCycle(lv)} s`
        : `Recharge ${tumbleCycle(lv)} s → ${tumbleCycle(lv + 1)} s`
    if (i === 6)
      desc = full
        ? `Durée ${secondsLabel(squeakDuration(lv))}`
        : `Durée ${secondsLabel(squeakDuration(lv))} → ${secondsLabel(squeakDuration(lv + 1))}`
    if (i === 5)
      desc = full
        ? `Limite · ${holeLimit()} trous`
        : `Limite de trous · ${holeLimit()} → ${holeLimit() + 1}`
    if (i === 4)
      desc = [
        'Glisse réduite de 39 %',
        'Glisse réduite de 70 %',
        'Adhérence parfaite',
        'Vitesse sous pluie +15 %',
        'Vitesse sous pluie +15 %',
      ][lv]
    if (i === 7)
      desc = `1 trou/jour · ${secondsLabel(repairSeconds[full ? lv : lv + 1])}`
    if (i === 3 && lv) desc = `Recharge en ${full ? 8 - lv : 7 - lv} s`
    return (
      '<button class="item" data-i="' +
      i +
      '" ' +
      (full || bank < price(i) ? 'disabled' : '') +
      '><canvas width="12" height="12"></canvas><span>' +
      name +
      ' <small>' +
      lv +
      '/' +
      max +
      '</small><em>' +
      desc +
      '</em></span><b>' +
      (full ? 'MAX' : `${price(i)} <i></i>`) +
      '</b></button>'
    )
  }
  const rows = branches
    .map((branch) => {
      const skills = branch.skills.filter(available)
      return skills.length
        ? `<div class="branch"><div>${branch.name}</div>${skills.map(card).join('')}</div>`
        : ''
    })
    .join('')
  const outlook = weather(day)
  const weatherPanel =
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
    cleared || earned || bonus || damage
      ? '+' +
        earned +
        (bonus ? ` et +${bonus} de bonus` : ' ramassées') +
        ' · ' +
        damage +
        (damage === 1 ? ' trou' : ' trous')
      : 'Une crotte vaut 1, un sac vaut 4.'
  if (extraPay)
    info = `Diamant ! +${extraPay} · ${damage} ${damage === 1 ? 'trou' : 'trous'}`
  dialog(
    heading,
    '<div class="summary">' +
      info +
      '<strong><i></i> Crottes ramassées ' +
      bank +
      '</strong></div>' +
      weatherPanel +
      '<div class="grid">' +
      rows +
      '</div><div class="hint">' +
      forecast() +
      '</div>',
    (plus ? 'NG+ · ' : '') +
      ((!cleared && time >= duration) || (!cleared && holes.length)
        ? 'Retenter'
        : 'Jouer') +
      ' · Jour ' +
      day +
      '/12',
    start,
  )
  secondaryAction('closeShop', '‹ Retour au menu', returnToMenu)
  document.querySelectorAll<HTMLButtonElement>('.item').forEach((btn) => {
    const i = Number(btn.dataset.i)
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
        !available(i) ||
        levels[i] >= cap(i) ||
        bank < price(i)
      )
        return
      const focused =
        document.activeElement === btn && btn.matches(':focus-visible')
      bank -= price(i)
      levels[i]++
      save()
      beep(550, 1540, 0.22)
      shop()
      if (focused)
        (
          panel.querySelector<HTMLButtonElement>(`[data-i="${i}"]:enabled`) ??
          button('#go')
        ).focus()
    }
  })
}
const dayComplete = $('#dayComplete')
let celebrationLeft = 0
function finishCelebration() {
  if (state !== 'celebration') return
  dayComplete.hidden = true
  shop()
}
$('#nextScreen').onclick = finishCelebration
function celebrate(completedDay: number) {
  state = 'celebration'
  keys = {}
  celebrationLeft = 1.8
  $('#dayTitle').textContent = `Jour ${completedDay} fini !`
  const gain = earned + bonus + extraPay
  const result =
    holes.length === 0
      ? 'Pas un trou !'
      : `${holes.length} ${holes.length === 1 ? 'trou' : 'trous'}`
  $('#dayResult').textContent =
    `${result} · +${gain} ${gain === 1 ? 'crotte' : 'crottes'}`
  dayComplete.hidden = false
}
function end(win: boolean) {
  const completedDay = day
  extraPay = win && doublePay ? earned + bonus : 0
  bank += extraPay
  cleared = win
  best = Math.max(earned, best)
  // Figer le jardin à zéro avec le numéro du jour qui vient de finir.
  if (win) draw()
  if (win && day === lastDay) finished = true
  else if (win) day++
  save()
  beep(win ? 400 : 250, win ? 1200 : 55, 0.55)
  if (win) celebrate(completedDay)
  else shop()
}
// The garden clock stops at the final bite. Only a charged toy can interrupt it.
// Le tirage visuel ne consomme pas la séquence de simulation du mode debug.
const reactions = ['sniff', 'love', 'classic'] as const

let closeup: {
  variant: (typeof reactions)[number]
  elapsed: number
  p: Pile
  beat: number
  paused: boolean
}
const deadline = 2.15
const gulpDuration = 0.64
function threaten(p: Pile) {
  state = 'drama'
  toy.classList.add('rescue')

  tumbleBtn.hidden = throwBtn.hidden = true
  const choices = reactions.filter((variant) => variant !== closeup?.variant)
  closeup = {
    variant: choices[Math.floor(Math.random() * choices.length)],
    elapsed: 0,
    p,
    beat: 0,
    paused: false,
  }
  keys = {}
  $('nav').hidden = story.hidden = true
  toy.hidden = cool > 0
  toy.disabled = false
  setToy(0)
  beep(165, 46, 0.65)
}
function backToGarden() {
  toy.classList.remove('rescue')
  tumbleBtn.hidden = false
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
    piles.splice(piles.indexOf(shot.p), 1)
    if (culprit) tearUpLawn(culprit, shot.p)
  }
  if (t >= deadline) {
    // Le gros plan précède le premier coup de patte. Le chrono reste arrêté.
    const elapsed = t - deadline
    if (elapsed < gulpDuration) cinema(t)
    else draw(elapsed - gulpDuration)
    if (elapsed < 1.78) return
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
    say(plus ? 'Les deux : « MON CANARD ! »' : `${dogName} : « MON CANARD ! »`)
    draw()
  }
}
// Un deuxième doigt ne produit pas toujours un clic quand le premier
// guide Walter. Déclencher dès le contact, même pendant le gros plan.
toy.onpointerdown = (event) => {
  if (event.pointerType === 'touch' && !toy.disabled) {
    event.preventDefault()
    squeak()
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
  if (debugEnabled && e.key === 'F2') {
    e.preventDefault()
    if (state !== 'config') debugMenu()
    return
  }
  if (state === 'celebration') {
    if (['Escape', ' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      if (!e.repeat) finishCelebration()
    }
    return
  }
  if (state === 'credits' && ['Escape', ' ', 'Enter'].includes(e.key)) {
    e.preventDefault()
    opening()
    return
  }
  if (state === 'config') return
  if (state === 'shop') {
    const arrows: Record<string, Direction> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    }
    const direction = arrows[e.key]
    if (direction) {
      e.preventDefault()
      const next = shopNeighbor(
        panel,
        choice ?? document.activeElement,
        direction,
      )
      inputDevice(null)
      next.focus()
      return
    }
  }
  if (testing && e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault()
    trial && launch(trial)
    return
  }
  const a = e.key.toLowerCase()
  if (
    state === 'drama' &&
    !resumeShot.hidden &&
    ['enter', 'escape', ' '].includes(a)
  ) {
    e.preventDefault()
    resumeShot.click()
    return
  }
  if (state === 'drama' && a === ' ') {
    e.preventDefault()
    if (!e.repeat) squeak()
    return
  }
  if (a === 'escape') {
    if (e.repeat) return
    if (state === 'shop') {
      returnToMenu()
      return
    }
    if (state === 'menu' && !panel.hidden) mainMenu()
    if (state === 'run') $('#help').click()
    else if (state === 'pause') $('#go').click()
  }
  if (state !== 'run') return
  if (a === ' ' || a.startsWith('arrow')) e.preventDefault()
  if (a === 'shift' && !e.repeat) startTumble()
  if (a === 'b' && !e.repeat) fetchBone()
  if (a === ' ' && !e.repeat) squeak()
  keys[a] = 1
}
window.onkeyup = (e) => delete keys[e.key.toLowerCase()]
window.onfocus = () => {
  if (state === 'drama' && resumeShot.hidden) closeup.paused = false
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
  const before = tumble.active ? { x: w.x, y: w.y } : null
  if (!tumble.step(w, dt)) {
    const { x, y } = movement()
    moveWalter(x, y, dt)
  }
  if (tumbleBtn.disabled) refreshTumble()

  distractions()
  missions()
  updateCats(dt)
  updateReward()
  const restored = gardening.step(w, holes, levels[7], time, dt)
  if (restored) fillHole(restored)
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
    say(plus ? 'Les deux au sprint !' : `${dogName} passe au sprint !`, true)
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
    if ((before ? pathDistance(before, w, p) : dist(w, p)) < shovelRadius()) {
      collectPile(p)
      if (!p.kind) beep(660, 1220, 0.09, 0.055)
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
      if (holes.length === holeLimit() - 1) {
        threaten(p)
        return
      }
      if (p === rare) rare = null
      tearUpLawn(culprit, p)
      piles.splice(piles.indexOf(p), 1)
      beep(220, 45, 0.35)
      const lines = [
        'J’ai semé hier !',
        'Onze ans de travail…',
        'C’est pas une carrière !',
        `${culprit.name}, ma pelouse !`,
      ]
      speak(lines[(day + holes.length - 2) % lines.length])
      if (holes.length >= holeLimit()) break
    }
  }
  score.textContent =
    (plus ? 'NG+ ' : 'Jour ') +
    day +
    '/12 · ' +
    (plus ? `Os ${found}/${quota()}` : sky.label) +
    '   •   Crottes ramassées ' +
    bank +
    '   •   Trous ' +
    holes.length +
    '/' +
    holeLimit() +
    '   •   ' +
    Math.max(0, Math.ceil(duration - time)) +
    ' s'
  setToy(Math.max(cool, steakUntil - time))
  toy.disabled = !!cool || time < steakUntil
  if (holes.length >= holeLimit() || time >= duration)
    end(holes.length < holeLimit() && (!plus || found >= quota()))
}
function draw(extra = 0) {
  garden(false, time, day, sky)
  landscape(time, sky, day)
  for (const hole of holes) {
    drawHole(hole, time + extra)
    if (levels[7] && !gardening.used && time - hole.born >= scratchTime) {
      r(hole.x - 1, hole.y - 14, 3, 11, '#ccff67')
      r(hole.x - 6, hole.y - 14, 6, 4, '#a0ed41')
      r(hole.x + 1, hole.y - 17, 6, 4, '#c7ff58')
    }
  }
  if (levels[1]) {
    c.beginPath()
    c.arc(w.x, w.y, shovelRadius(), 0, Math.PI * 2)
    c.strokeStyle = '#ffffceaa'
    c.stroke()
  }
  if (goal) oval(goal.x, goal.y, 4, 2, 'white')
  for (const p of piles) {
    if (hasFlies(p)) drawFlies(p, time)
    if (p === rare) continue
    if (p.forgotten) sprite(poo, p.x, p.y, 2)
    else pile(p.x, p.y, 2, time)
    if (time - p.born >= 0.46) coverPile(p, time - p.born, p.side ?? 1)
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
    if (a === w && tumble.active) {
      const phase = tumble.elapsed / tumbleDuration
      const lift = Math.sin(phase * Math.PI)
      oval(w.x, w.y, 19, 3, sky.apocalypse ? '#743b34' : '#568e38')
      c.save()
      c.translate(w.x, w.y - 27 - 6 * lift)
      c.rotate(w.f * phase * Math.PI * 2)
      c.scale(1, 1 - 0.32 * lift)
      sprite(man, 0, 27, 2.5, w.f, 0, colors, sky.apocalypse, false)
      c.restore()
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
    // La dernière crotte a déjà été avalée en gros plan.
    if ('snack' in a && a.snack && !(state === 'drama' && a === culprit))
      unearth(a.snack, a, a.f, age, 2, a.snack.kind === 'gold')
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
  for (const p of piles) {
    if (!p.kind && time - p.born < 0.46)
      coverPile(p, time - p.born, p.side ?? 1)
  }
  if (gardening.target) {
    c.save()
    c.strokeStyle = '#fffbab'
    c.lineWidth = 3
    c.beginPath()
    c.arc(
      w.x,
      w.y - 5,
      23,
      -Math.PI / 2,
      (2 * Math.PI * gardening.elapsed) / repairSeconds[levels[7]] -
        Math.PI / 2,
    )
    c.stroke()
    c.restore()
  }
  if (repair) drawRepair(repair, time - repair.at)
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
    holeCount: holes.length,
    limit: holeLimit(),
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
for (const label of document.querySelectorAll('.version')) {
  label.textContent = `v${version}`
}
document.title += ` · v${version}`
const debugEnabled = import.meta.env.DEV
  ? import.meta.env.MODE === 'debug'
  : document.documentElement.hasAttribute('data-debug')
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
  if (!debugEnabled) return
  dayComplete.hidden = true
  resumeShot.hidden = true
  toy.classList.remove('rescue')
  stopCredits()
  state = 'config'
  $('main').classList.remove('playing')
  keys = {}
  $('#debugBar').hidden = true
  $('nav').hidden =
    home.hidden =
    story.hidden =
    toy.hidden =
    tumbleBtn.hidden =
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
  levels = items.map((_, i) => settings.levels[i] ?? 0)
  bank = settings.bank
  cleared = finished = false
  keys = {}
  panel.hidden = true
  panel.className = ''
  $('#debugBar').hidden = false
  $('nav').hidden = false
  start()
}
if (debugEnabled) {
  $('#debug').hidden = false
  $('#debug').onclick = $('#configure').onclick = debugMenu
  $('#retry').onclick = () => trial && launch(trial)
}
if (debugEnabled && params.get('debug') !== '0') debugMenu()
else mainMenu()

const readPad = gamepadReader()
let padMove: Point | null = null
let controller: Controller | null = null

function highlight(next: HTMLButtonElement | null) {
  if (next === choice) return
  choice?.classList.remove('pad-choice')
  choice = next
  choice?.classList.add('pad-choice')
  choice?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
function inputDevice(next: Controller | null) {
  if (next === controller) return
  controller = next
  const labels = next && padIcons(next)
  $('main').classList.toggle('pad-mode', !!next)
  $('#toy kbd').innerHTML = labels?.squeak ?? 'Espace'
  $('#tumble kbd').innerHTML = labels?.tumble ?? 'Maj'
  $('#throw kbd').innerHTML = labels?.bone ?? 'B'
  $('#padHint').hidden = !labels
  if (labels && next)
    $('#padHint').innerHTML =
      `${next.name} · ${labels.accept} Valider · ${labels.back} Retour`
  else highlight(null)
}
window.addEventListener('keydown', () => inputDevice(null))
window.addEventListener('pointerdown', () => inputDevice(null), true)
resumeShot.onclick = () => {
  resumeShot.hidden = true
  if (state === 'drama') closeup.paused = false
}
function padMenu(direction: Direction | null, accept: boolean) {
  const step =
    direction === null ? 0 : direction === 'up' || direction === 'left' ? -1 : 1
  if (state === 'shop' && direction) {
    const next = shopNeighbor(
      panel,
      choice ?? document.activeElement,
      direction,
    )
    if (document.activeElement instanceof HTMLButtonElement)
      document.activeElement.blur()
    highlight(next)
  } else if (
    !choice?.isConnected ||
    choice.disabled ||
    !choice.getClientRects().length ||
    step
  ) {
    const buttons = panel.hidden
      ? [
          button('#play'),
          button('#newGame'),
          button('#prologue'),
          button('#help'),
          button('#sound'),
        ]
      : [
          button('#go'),
          ...panel.querySelectorAll<HTMLButtonElement>('section button'),
        ]
    const options = buttons.filter(
      (el) => !el.disabled && el.getClientRects().length,
    )
    if (!options.length) return highlight(null)
    const index = choice ? options.indexOf(choice) : -1
    highlight(
      options[(Math.max(0, index) + step + options.length) % options.length],
    )
  }
  if (accept) {
    const item = choice?.dataset.i
    choice?.click()
    if (item && state === 'shop') {
      highlight(
        panel.querySelector<HTMLButtonElement>(`[data-i="${item}"]:enabled`),
      )
    }
  }
}
function pollGamepad() {
  padMove = null
  const devices = browserGamepads()
  // La saisie au clavier (nom du chien, etc.) ne débranche pas la manette.
  document.documentElement.classList.toggle(
    'pad-connected',
    devices.some(
      (device) => device?.connected && device.mapping === 'standard',
    ),
  )
  const pad = readPad(devices)
  if (!pad) return
  if (pad.disconnected) {
    const wasUsingPad = !!controller
    inputDevice(null)
    if (wasUsingPad && state === 'run') showPause()
    if (wasUsingPad && state === 'drama') {
      closeup.paused = true
      resumeShot.hidden = false
    }
    return
  }
  if (document.hidden || !document.hasFocus()) return
  if (pad.active || (pad.changed && state === 'menu')) inputDevice(pad.profile)
  if (!controller) return
  if (state === 'run') {
    if (pad.pause) return showPause()
    padMove = pad.move
    if (pad.tumble) startTumble()
    if (pad.squeak) squeak()
    else if (pad.bone) fetchBone()
    return
  }
  if (state === 'drama') {
    if (!resumeShot.hidden) {
      if (pad.pause || pad.accept) resumeShot.click()
    } else if (pad.squeak) squeak()
    return
  }
  if (state === 'celebration') {
    if (pad.accept) finishCelebration()
    return
  }
  if (state === 'credits') {
    if (pad.accept || pad.back || pad.pause) opening()
    return
  }
  if (state === 'pause' && (pad.pause || pad.back)) return button('#go').click()
  if (pad.back) {
    if (state === 'menu' && !panel.hidden) mainMenu()
    else if (state === 'shop') returnToMenu()
    else if (state === 'ending')
      panel.querySelector<HTMLButtonElement>('#back')?.click()
    return
  }
  if (!choice || pad.navigation || pad.accept)
    padMenu(pad.navigation, pad.accept)
}

let last = 0
function frame(t: number) {
  const dt = Math.min(0.05, (t - last) / 1000)
  last = t
  pollGamepad()
  if (state === 'celebration') {
    celebrationLeft -= dt
    if (celebrationLeft <= 0) finishCelebration()
  } else if (state === 'credits') creditsStep(dt)
  else if (state === 'opening') {
    if (openingTime < 0.6 && openingTime + dt >= 0.6) prout()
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
