const $ = (s) => document.querySelector(s),
  canvas = $('canvas'),
  c = canvas.getContext('2d'),
  home = $('#home'),
  panel = $('#panel'),
  score = $('#score'),
  toy = $('#toy'),
  story = $('#story'),
  sound = $('#sound')
const ink = '#342036',
  r = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h))
  }
function oval(x, y, a, b, col) {
  for (let i = -b; i <= b; i++) {
    let d = Math.round(a * Math.sqrt(1 - (i * i) / (b * b)))
    r(x - d, y + i, d * 2 + 1, 1, col)
  }
}
let seed = 23
function rand(n) {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
function cloud(x, y) {
  for (let k of [3, 0]) {
    let col = k ? '#bce3ed' : '#fffce7'
    for (let [a, b, d, e] of [
      [0, 0, 52, 5],
      [6, -5, 40, 7],
      [14, -12, 21, 9],
      [18, -16, 13, 5],
      [34, -8, 7, 5],
      [-7, 3, 68, 2],
    ])
      r(x + a, y + b + k, d, e, col)
  }
}
function tree(x, y, s) {
  r(x - 5, y, 11, 45, '#623845')
  r(x - 3, y, 4, 43, '#a85e39')
  for (let [a, b] of [
    [-19, 5],
    [21, 4],
    [0, -14],
    [0, 9],
  ]) {
    for (let [dy, sz, col] of [
      [3, 2, '#20534a'],
      [0, 0, '#30814e'],
      [-5, -3, '#58ae45'],
      [-10, -8, '#92d649'],
    ])
      oval(x + a, y + b + dy, s + sz, s + sz, col)
    for (let j = 0; j < 14; j++)
      r(x + a + rand(28) - 14, y + b + rand(22) - 22, 3, 2, '#b3e654')
  }
}
function flower(x, y, color) {
  r(x, y, 1, 7, '#307343')
  r(x - 2, y + 4, 2, 1, '#307343')
  r(x - 2, y - 1, 5, 3, color)
  r(x - 1, y - 2, 3, 5, color)
  r(x, y, 1, 1, '#f19532')
}
// Final day. Keep visual randomness separate from gameplay and replay seeds.
function apocalypse(t) {
  seed = 12012
  const finale = t > duration - 6
  const skyGradient = c.createLinearGradient(0, 0, 0, 69)
  skyGradient.addColorStop(0, '#4b163b')
  skyGradient.addColorStop(0.52, finale ? '#ff3922' : '#dc3430')
  skyGradient.addColorStop(1, '#ffb338')
  r(0, 0, 480, 80, skyGradient)
  for (let i = 0; i < 32; i++)
    r(
      ((rand(540) + t * 5) % 540) - 60,
      rand(53),
      12 + rand(56),
      1 + rand(4),
      '#77153955',
    )

  // Eclipse and trails behind the skyline
  const x = 282
  const y = 31 + Math.floor((12 * t) / duration)
  for (const [radius, colour] of [
    [43, '#ff672833'],
    [36, '#ff912a66'],
    [31, '#ff952e'],
    [28, '#fff075'],
    [25, '#38152e'],
  ])
    oval(x, y, radius, radius, colour)
  for (let i = 0; i < (finale ? 13 : 7); i++) {
    const h = ((t * (22 + i * 3) + i * 31) % 111) - 22
    const px = ((i * 139 + 73) % 510) - h * 1.35
    for (let j = 16; j >= 0; j--)
      r(
        px + j * 2,
        h - j * 1.5,
        j < 7 ? 5 : 3,
        j < 8 ? 4 : 2,
        j < 3 ? '#fff9ad' : j < 10 ? '#ff9b27' : '#ff6238',
      )
  }
  for (let i = 0; i < 45; i++) {
    const left = rand(480),
      top = 38 + rand(25),
      width = 10 + rand(15)
    r(left, top, width, 70 - top, '#752239')
    r(left + 2, top - 5, 2, 7, '#752239')
    for (let j = 0; j < 5; j++)
      r(left + rand(width - 2), top + rand(16), 2, 2, '#ff8b38')
  }
  // Volcanic cone, lava and cinders
  for (let j = 0; j < 44; j++) {
    const width = 11 + Math.floor(j * 1.5) + rand(3)
    r(345 - width, 23 + j, width * 2, 1, '#37172c')
    for (let side of [-1, 1]) {
      const channel = 345 + side * (4 + j * 0.79 + 3 * Math.sin(j / 4))
      r(channel, 23 + j, 5, 1, '#e34322')
      r(
        channel + 1,
        23 + j,
        2,
        1,
        Math.sin(j * 0.5 - 7 * t) > 0 ? '#ffe046' : '#ff9426',
      )
    }
  }
  oval(345, 23, 14, 3, '#ff6327')
  for (let j = 0; j < 24; j++) {
    const f = (t * 1.2 + j * 0.37) % 1
    r(
      345 + (j % 2 ? 1 : -1) * f * (10 + j),
      22 - 69 * f * (1 - f) + f * f * 15,
      2,
      3,
      j % 3 ? '#ffa72c' : '#fff885',
    )
  }
  for (let i = 0; i < 480; i += 9) oval(i, 69, 11, rand(12) + 6, '#291729')
  // Burnt lawn, garden fence, and glowing fissures around the outside.
  const grass = c.createLinearGradient(0, 71, 0, 270)
  grass.addColorStop(0, '#da8642')
  grass.addColorStop(0.29, '#c29a52')
  grass.addColorStop(1, '#986342')
  r(0, 71, 480, 200, grass)
  for (let j = 0; j < 750; j++)
    r(
      rand(480),
      72 + rand(198),
      2 + rand(6),
      1,
      j % 2 ? '#ffca5955' : '#54263b33',
    )
  for (let h of [61, 70]) r(0, h, 480, 4, '#653237')
  for (let a = 1; a < 480; a += 14) {
    let h = 52 + rand(11)
    r(a, h, 10, 78 - h, '#4e2531')
    r(a + 2, h, 6, 74 - h, '#ad5240')
    r(a + 2, h - 2, 6, 3, '#ff9743')
    if (rand(4) === 0) r(a, h, 10, 8, '#2d172a')
  }
  for (let side of [0, 479]) {
    for (let j = 0; j < 6; j++) {
      let row = 88 + j * 35
      for (let k = 0; k < 15; k++) {
        row += rand(5) - 2
        let left = side ? side - 3 * k : 3 * k
        r(left, row, 5, Math.max(3, 10 - k), '#622333')
        r(left, row + 1, 4, Math.max(1, 6 - k), '#ff6325')
        if (k < 6) r(left, row + 2, 4, 2, '#ffdc52')
      }
    }
  }
  for (let j = 0; j < 55; j++) {
    const a = rand(480),
      base = 74 + rand(5)
    let size = 7 + rand(13) + Math.round(4 * Math.sin(t * 9 + j))
    if (a > 35 && a < 445) size = Math.floor(size * 0.63)
    for (let k = 0; k < size; k += 2) {
      let w = Math.max(1, Math.floor((size - k) * 0.4))
      r(
        a - w + 2 * Math.sin(k * 0.35 - t * 8),
        base - k,
        w * 2,
        2,
        k < size * 0.4 ? '#ffe458' : k < size * 0.75 ? '#ff8626' : '#f33b23',
      )
    }
  }
  for (let i = 0; i < (finale ? 82 : 45); i++) {
    const h = (t * (25 + (i % 14)) + i * 73) % 220
    r(
      (i * 107 + h * 0.25 + 8 * Math.sin(i + t * 2) + 20) % 480,
      267 - h,
      2,
      2,
      i % 3 ? '#ffd060' : '#ff5826',
    )
  }
  r(0, 270, 480, 30, '#361729')
}

function garden(menu, t) {
  if (!menu && sky.apocalypse) return apocalypse(t)
  seed = menu ? 51 : 51 + day * 71
  let h = menu ? 151 : 58
  let g = c.createLinearGradient(0, 0, 0, h)
  const tone = menu ? 0 : sky.type
  g.addColorStop(0, ['#50baf4', '#935391', '#6e849f', '#474865'][tone])
  g.addColorStop(1, ['#d1f6ee', '#ffba64', '#ccd5e2', '#93a4c8'][tone])
  r(0, 0, 480, h, g)
  for (let [x, y] of [
    [14, 64],
    [91, 35],
    [356, 49],
    [429, 83],
    [254, 24],
    [67, 105],
    [326, 111],
  ])
    cloud(((x + t * 2) % 570) - 24, y)
  for (let i = -15; i < 520; i += 14) oval(i, h, 28, rand(22) + 16, '#68b99b')
  for (let x of menu
    ? [38, 364]
    : [
        [38, 364],
        [86, 276],
        [170, 376],
      ][(day - 1) % 3]) {
    r(x, h - 37, 62, 47, '#ffe2a6')
    r(x + 39, h - 59, 8, 21, '#aa5250')
    for (let j = 0; j < 24; j++)
      r(
        x + 16 - j,
        h - 60 + j,
        31 + 2 * j,
        1,
        j > 20 ? '#933f48' : j > 3 ? '#e46542' : '#ff9260',
      )
    for (let a of [9, 40]) {
      r(x + a, h - 30, 14, 19, '#fffada')
      r(x + a + 2, h - 28, 10, 15, '#527597')
      r(x + a + 6, h - 28, 2, 15, '#fffada')
    }
  }
  for (let x of menu
    ? [6, 474, 116, 331]
    : [
        [6, 474, 116, 331],
        [6, 474, 186, 382],
        [6, 474, 102, 267],
      ][(day - 1) % 3])
    tree(x, h - 36, x === 6 || x === 474 ? 34 : 20)
  for (let x = 0; x < 510; x += 9) {
    let y = h - rand(9)
    oval(x, y, 15, 13, '#297444')
    oval(x, y - 5, 13, 10, '#5eaf42')
  }
  r(0, h, 480, 300, tone >= 2 ? '#7ec287' : '#9bdb51')
  for (let i = 0; i < 480; i += 62)
    r(i, h, 31, 300, tone >= 2 ? '#73b97d' : '#95d54c')
  r(0, h, 480, 8, '#65b447')
  for (let y of [h - 16, h - 5]) {
    r(0, y, 480, 5, '#b48258')
    r(0, y, 480, 3, '#ffdea0')
  }
  for (let x = -3; x < 480; x += 13) {
    r(x, h - 21, 10, 25, '#c28d64')
    r(x, h - 21, 8, 23, '#fff0c1')
    r(x + 2, h - 23, 5, 2, '#fff0c1')
    r(x + 3, h - 15, 2, 2, '#bc946b')
  }
  for (let i = 0; i < 640; i++) {
    let x = rand(480),
      y = h + 5 + rand(293 - h)
    r(x, y, rand(6) + 1, 1, i % 2 ? '#7ec448' : '#b8e760')
    if (i % 6 === 0) {
      r(x, y - 2, 1, 2, '#65ae40')
      r(x + 2, y - 1, 1, 2, '#65ae40')
    }
  }
  for (let i = 0; i < 75; i++)
    flower(rand(480), h + rand(10), ['#fffbd9', '#ff8675', '#ffd93d'][i % 3])
  if (menu) {
    for (let side of [0, 480])
      for (let i = 0; i < 60; i++) {
        let x = side + (side ? -1 : 1) * rand(127),
          y = 254 + rand(70) + Math.floor(Math.abs(side - x) / 5)
        oval(x, y, 17, 14, '#409744')
        oval(x, y - 5, 15, 10, '#65b43d')
        flower(x, y - 10, ['#fffbd9', '#ff8675', '#ffdc41'][i % 3])
      }
  } else r(0, 270, 480, 30, '#244438')
}
const colors = {
  X: ink,
  b: '#783930',
  d: '#4a272e',
  o: '#c76a31',
  a: '#ffab46',
  w: '#fff4d6',
  p: '#ff6576',
  r: '#ed3c39',
  y: '#ffdb44',
  g: '#519595',
  s: '#f7a878',
  u: '#3866a4',
}
const coat = {
  ...colors,
  X: '#090910',
  o: '#22222b',
  b: '#15151d',
  d: '#101018',
  a: '#ce793e',
  L: '#43434f',
}
const biscuitCoat = {
  ...coat,
  o: '#dc8033',
  a: '#ffda91',
  b: '#9e4929',
  d: '#713329',
  r: '#207aff',
  L: '#ffb34e',
}
let guest,
  pack = [],
  culprit
const dogDistance = (p) => Math.min(...pack.map((h) => dist(h, p)))
const dog = [
  '.....................XXXXXXX',
  '...................XXoooooooXX',
  '..................XbbbbbboaaaoX',
  '.................XbbbbbbboooooX',
  '.................XbbLbbbboowXXoX',
  '.................XbbLbbbbowwXXoXXXX',
  'X................XbbLbbbbowwXXaaaXXX',
  'XoX..............XbbbbbbboaaaaaaaXXX',
  'XooX.............XdbbbbbXoaaaaaaaaX',
  '.XooX............XddbbbXoooXXXXXXX',
  '..XooXXXXXXXXXXXXrXdddXooaXppX',
  '...XooooooooooooorXXXXXrrXXppX',
  '..XoLLLLLLLLLooooorrXrrrX..XX',
  '..XoooooooooooooooooyyooX',
  '..XoooooooooooooooooyyooX',
  '..XbooooooooooooooooooobX',
  '..XbboXXbbbbbbbbbbbbXooX',
  '..XooXbbXXXXXXXXXXXXbooX',
  '..XoaXXaX.........XbXoaXX',
  '..XaaaXXX.........XXXaaaX',
  '..XXXXX.............XXXXX',
]
const cat = [
  '..XX.........XX',
  '..XaXX.....XXaX',
  '..XapaXXXXXapaX',
  '..XapaaaaaaaapX',
  '.XaaaaoaaoaaaaaX',
  '.XaaaaoaaoaaaaaX',
  '.XaXXXaaaaaXXXaX',
  '.XaaaaawwwaaaaaX',
  'XaaaawwwXwwwaaaaX',
  '.XawwwXXwXXwwwaX',
  '..XXwwwwwwwwwXX......XXX',
  '...XggggyygggX......XwwwX',
  '...XaawwywwaaX......XwwwX',
  '...XaawwwwwaaaX.....XaaaX',
  '...XoawwwwwaaooX....XoooX',
  '...XaawwwwwaaaaX...XaaaX',
  '...XaawwwwwaaooX.XXoooX',
  '...XaaXwwwXaaaaXXaaaaX',
  '..XwwwXwwwXwwwaXooXXX',
  '..XXXXXXXXXXXXXXXX',
]
const poo = [
  '.....XX',
  '.....XoX',
  '....XoobX',
  '...XoobbbX',
  '...XbbbXX',
  '..XooooobbX',
  '.XbbbbbbbbX',
  '..XXXXXXXX',
  'XoooobbbbbbX',
  'XbbbbbbbbbbX',
  '.XXXXXXXXXX',
]
Object.assign(colors, {
  h: '#ffcb93',
  l: '#a6e8ed',
  t: '#008e8c',
  m: '#ef7541',
  v: '#665584',
})
const man = [
  '.......XXXXX......',
  '.....XXhhhhhXX....',
  '....XshhwwhhhsX...',
  '...XwwshhhhhhhsX..',
  '...XwwhhhhhhhhhX..',
  '...XwwXXXXXXXXXXX.',
  '...XssXwlwXXwlwXX.',
  '...XhsXllXXsXllX..',
  '....XssXXshssXX...',
  '.....XshhhXXXhX...',
  '....XXsssssssXX...',
  '...XttXhhhshXttX..',
  '..XtywtXhhsXtywtX.',
  '.XtwyyttXhXttwyttX',
  '.XtttttttXtttttttX',
  '.XssXtywtyttywXssX',
  '.XhhXwyytttwyyXhhX',
  '..XXvvvvvvvvvvvXX.',
  '....XvvvXXXvvvX...',
  '....XhhhX.XhhhX...',
  '...XshXhhXXshXhhX.',
  '...XXXXXXXXXXXXXX.',
]
function sprite(
  pic,
  x,
  y,
  z,
  flip = 1,
  bob = 0,
  palette = pic === dog ? coat : colors,
) {
  let w = Math.max(...pic.map((l) => l.length))
  const shadow = state === 'run' && sky?.apocalypse ? '#743b34' : '#568e38'
  oval(x, y, Math.round(w * z * 0.46), Math.ceil(z * 1.35), shadow)
  pic.forEach((l, i) =>
    [...l].forEach((a, j) => {
      if (palette[a])
        r(
          x + flip * (j - w / 2) * z - (flip < 0 ? z : 0),
          y - (pic.length - i) * z + bob,
          Math.ceil(z),
          Math.ceil(z),
          palette[a],
        )
    }),
  )
}
function pile(x, y, z, t) {
  sprite(poo, x, y, z)
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 7; j++)
      r(
        x + i * 3 * z + Math.sin(j * 0.7 + t * 4 + i) * z,
        y - (12 + j) * z,
        z,
        z,
        '#fff6b8',
      )
}
function title(t) {
  garden(true, t)
  sprite(dog, 117, 220, 4, 1, Math.round(Math.sin(t * 5) * 2))
  sprite(cat, 369, 217, 4, 1, Math.round(Math.sin(t * 3) * 1.5))
  pile(240, 217, 3, t)
  for (let [x, y, a] of [
    [184, 140, -0.4],
    [196, 144, 0.4],
    [204, 152, 1],
  ]) {
    c.save()
    c.translate(x, y + Math.sin(t * 6) * 2)
    c.rotate(a)
    r(-2, -6, 5, 12, ink)
    r(-1, -5, 3, 10, '#ffec50')
    c.restore()
  }
}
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
  ac
function beep(f, end, len = 0.13) {
  if (muted || !window.AudioContext) return
  ac ??= new AudioContext()
  let a = ac.createOscillator(),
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
let state = 'menu',
  w,
  d,
  cats,
  goal,
  piles,
  time,
  cool,
  freeze,
  lost,
  keys = {},
  msg,
  until,
  action
function dialog(title, html, label, fn) {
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
const duration = 25
const intros = [
  'Les invités arrivent pour l’apéro.',
  'Félix a trouvé le pâté.',
  'Le voisin a apporté du chili.',
  'Le barbecue tourne à plein régime.',
  'Qui a donné du fromage à Félix ?',
  'Le dessert a des moustaches.',
  'Walter regrette le buffet à volonté.',
]
const items = [
  [
    'Baskets turbo',
    'Vitesse de Walter +20 %',
    6,
    5,
    [
      '....XX....',
      '...XrrX...',
      '...XrrwX..',
      '..XrrrwXX.',
      '.XrrrwwrrX',
      'XrrwwrrrrX',
      'XwwwwwwwwX',
      'XXXXXXXXXX',
    ],
  ],
  [
    'Pelle XXL',
    'Portée de collecte +10 px',
    5,
    5,
    [
      '......XXX',
      '.....XwwX',
      '.....XwXX',
      '....XoX..',
      '..XXoX...',
      '.XggX....',
      'XgwggX...',
      'XgggX....',
      'XXXX.....',
    ],
  ],
  [
    'Super Pouic',
    'Recharge du jouet −1 s',
    8,
    4,
    [
      '...XXX...',
      '..XyyyX..',
      '..XyXyX..',
      '..XyyyoX.',
      'X.XyyyX..',
      'XyyyyyyX.',
      'XyyyyyyX.',
      '.XooooX..',
      '..XXXX...',
    ],
  ],
  [
    'Aspire-crottes',
    'Ramasse 1 crotte toutes les 7 s',
    18,
    4,
    [
      '....X....',
      '..XXXXX..',
      '.XgggggX.',
      'XgXXXXXgX',
      'XgXyXyXgX',
      'XgggggggX',
      '.XXXXXXX.',
      '.XX...XX.',
    ],
  ],
  [
    'Crampons',
    'Moins de glissades',
    9,
    3,
    [
      '.XXXX.....',
      '.XggX.....',
      '.XggwX....',
      '.XgggwXXX.',
      '.XgggggggX',
      '.XXXXXXXXX',
      '..X.X.X.X.',
    ],
  ],
  [
    'Nerfs d’acier',
    '+1 crotte tolérée',
    14,
    2,
    [
      '..XX..XX..',
      '.XrrXXrrX.',
      'XrwrrrrrrX',
      'XrrrrrrrrX',
      '.XrrrrrrX.',
      '..XrrrrX..',
      '...XrrX...',
      '....XX....',
    ],
  ],
]
const extraRanks = [2, 2, 1, 1, 1, 1]
function biteLimit() {
  return 3 + levels[5]
}
let day = 1,
  bank = 0,
  levels = items.map(() => 0),
  robot = 0,
  earned = 0,
  cleared = false,
  stats,
  sky
const lastDay = 12
let rewardDays = rewardCalendar()
let plus = false,
  finished = false,
  bones = [],
  found = 0,
  ammo = 0,
  placed = 0,
  lure = null
const throwBtn = $('#throw')
function quota() {
  return day === lastDay ? 3 : 2
}
function cap(i) {
  return items[i][3] + (plus ? extraRanks[i] : 0)
}
function bone(x, y) {
  for (const [delta, col] of [
    [2, ink],
    [0, '#ffcb29'],
  ]) {
    r(x - 9, y - 3 - delta, 18, 6 + delta * 2, col)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        oval(x + a * 10, y + b * 3, 4 + delta, 4 + delta, col)
  }
  r(x - 10, y - 2, 18, 2, '#fff7b4')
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
  say('Walter : « Va chercher ! »')
}
throwBtn.onclick = fetchBone
function missions() {
  if (!plus) return
  if (placed < 3 && time >= [1, 8, 15][placed]) {
    let spot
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
    say('Os d’or ! Lance-le avec B')
    return false
  })
  if (lure && lure.end <= time) lure = null
  throwBtn.disabled = !ammo || !!lure || !!freeze
  throwBtn.textContent = 'Lancer (B) × ' + ammo
}
function drawBones() {
  for (const o of bones) {
    oval(o.x, o.y, 16, 3, '#467942')
    const y = Math.round(o.y - 15 + Math.sin(time * 5) * 3)
    oval(o.x, y, 19, 13, '#fff1a080')
    bone(o.x, y)
    r(o.x + 14, y - 13, 1, 7, 'white')
    r(o.x + 11, y - 10, 7, 1, 'white')
  }
  if (lure) bone(lure.x, lure.y - 8)
}
let epilogue = false
function ending() {
  epilogue = false
  state = 'ending'
  home.hidden = true
  throwBtn.hidden = story.hidden = toy.hidden = $('nav').hidden = true
  panel.classList.remove('shop')
  panel.classList.add('finale')
  const copy = plus
    ? 'De retour de vacances, le voisin vient chercher Biscuit. « Il a bien mangé ? » Walter hésite. Félix déterre quelque chose sous le trophée…'
    : 'Après douze jours de barbecue, Walter décroche le prix du plus beau jardin. Félix gratte la terre au pied du trophée…'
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
function podium(t) {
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
  for (let [i, row] of [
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
    '<p>« Tu peux garder Biscuit ? Il mange de tout. » Les deux chiens partagent la limite de bouchées. Tu gardes tes achats et débloques de nouveaux rangs.</p><p>Récupère 2 os sur 3 par jour et les 3 en finale. B lance un os. Comme le Pouic, il distrait les deux chiens !</p><button id="back">Retour au podium</button>',
    'Commencer le jour 1',
    () => {
      plus = true
      finished = false
      day = 1
      rewardDays = testing ? debugCalendar(trial.seed, plus) : rewardCalendar()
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
  let s = JSON.parse(localStorage.winstonGarden)
  if (s && s.levels.length === 4) s.levels.push(0)
  if (s && s.levels.length === 5) s.levels.push(0)
  if (
    s &&
    Number.isInteger(s.day) &&
    s.day > 0 &&
    Number.isInteger(s.bank) &&
    s.bank >= 0 &&
    s.levels.length === items.length &&
    items.every(
      (i, j) =>
        Number.isInteger(s.levels[j]) &&
        s.levels[j] >= 0 &&
        s.levels[j] <= i[3] + (s.plus === true ? extraRanks[j] : 0),
    )
  ) {
    day = Math.min(lastDay, s.day)
    bank = s.bank
    levels = s.levels
    plus = s.plus === true
    if (Array.isArray(s.rewardDays)) rewardDays = s.rewardDays
    finished = s.finished === true || s.day > lastDay
  }
} catch {}
const hasSave = plus || day > 1 || bank || levels.some(Boolean)
if (hasSave) $('#play').lastChild.textContent = 'SUITE'
function intro() {
  beep(330, 660)
  dialog(
    '12 jours pour un trophée',
    '<p>Walter vise la Pelouse d’or. Félix feinte si tu le suis ! Surveille les mouches, elles révèlent des crottes cachées.</p><p>Clique sur les crottes ou utilise les flèches pour les ramasser. Espace ou « Pouic ! » distrait Winston.</p><p>Tiens 25 secondes. Au départ, la troisième bouchée est fatale. Guette les bonus violets !</p>',
    hasSave ? 'Boutique · Jour ' + day : 'Jour 1 · Au jardin !',
    hasSave ? shop : start,
  )
}
$('#play').onclick = hasSave ? () => shop() : intro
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
        ' crottes ramassées aujourd’hui</p><p>Clique ou utilise les flèches ou ZQSD. Le Pouic (Espace) attire les regards pendant 2 s et se recharge en ' +
        (8 - levels[2]) +
        ' s.</p><p>Les chiens oublient leurs cibles. Les crottes sans vapeur restent à ramasser, sans danger.</p>',
      'Reprendre',
      () => (state = 'run'),
    )
  }
}
function pos(x, y) {
  return { x, y, f: 1 }
}
function say(s) {
  msg = s
  until = time + 2.25
}

const crew = [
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
function difficulty(n) {
  if (plus) n = 6 + n * 1.1
  const count = n >= 7 ? 4 : n >= 4 ? 3 : n >= 2 ? 2 : 1
  const gap = 1.48 / (1 + 0.14 * (n - 1))
  return {
    count,
    dog: 130 + 9 * (n - 1),
    interval: gap * count,
    sniff: Math.max(0.14, 0.34 - 0.02 * n),
    cat: 220 + 6 * n,
  }
}
function weather(n) {
  const type = [0, 1, 2, 0, 2, 1, 3, 0, 1, 2, 1, 4][(n - 1) % 12]
  return {
    type,
    rain: type === 2 || type === 3,
    apocalypse: type === 4,
    label: ['Grand soleil', 'Crépuscule', 'Pluie', 'Averse', 'Apocalypse'][
      type
    ],
  }
}
function moveWalter(x, y, dt) {
  const speed =
    164 *
    (time < coffeeUntil ? 2 : 1) *
    (1 + 0.2 * levels[0]) *
    (sky.rain && levels[4] === 4 ? 1.15 : 1)
  if (x || y) goal = null
  if (!sky.rain || levels[4] >= 3) {
    walk(w, x || y ? pos(w.x + x * 100, w.y + y * 100) : goal || w, speed * dt)
    return
  }
  const tau = (sky.type === 3 ? 0.28 : 0.21) * [1, 0.61, 0.3][levels[4]]
  const dx = x || y ? x : goal ? goal.x - w.x : 0,
    dy = x || y ? y : goal ? goal.y - w.y : 0
  const length = Math.hypot(dx, dy)
  const factor =
    (x || y ? speed : Math.min(speed, length / (tau * 0.56))) / (length || 1)
  const grip = 1 - Math.exp(-dt / tau)
  w.vx += (dx * factor - w.vx) * grip
  w.vy += (dy * factor - w.vy) * grip
  if (goal && length < 7) goal = null
  w.x += w.vx * dt
  w.y += w.vy * dt
  if (w.x < 22 || w.x > 458) {
    w.x = Math.max(22, Math.min(458, w.x))
    w.vx = 0
  }
  if (w.y < 98 || w.y > 259) {
    w.y = Math.max(98, Math.min(259, w.y))
    w.vy = 0
  }
  w.moving = Math.hypot(w.vx, w.vy) > 12
  if (Math.abs(w.vx) > 10) w.f = Math.sign(w.vx)
}
function landscape(t) {
  if (sky.rain) {
    r(0, 0, 480, 270, sky.type === 3 ? '#1b326b88' : '#19468061')
    for (let i = 0; i < 9; i++) {
      let x = 30 + ((i * 157 + day * 43) % 420),
        y = 89 + ((i * 49 + day * 27) % 169)
      oval(x, y, 26, 6, '#467a74')
      oval(x, y - 1, 24, 5, '#73aba9')
      r(x - 17, y - 3, 13, 1, '#c2e9db')
      const a = Math.floor((t * 12 + i * 3) % 10)
      r(x - a, y + 1, a * 2, 1, '#cdebea')
    }
  } else if (sky.type === 1) {
    r(0, 0, 480, 270, '#b5385836')
    for (let i = 0; i < 30; i++) {
      let x = (i * 157 + 7 * Math.sin(t + i) + 20) % 480,
        y = 65 + ((i * 43) % 191) + 5 * Math.sin(2 * t + i)
      if (Math.cos(t * 3 + i) > 0.1) {
        oval(Math.round(x), Math.round(y), 3, 3, '#ffec6e45')
        r(x, y, 2, 2, '#fff78e')
      }
    }
  }
}
function rainfall(t) {
  for (let i = 0; i < (sky.type === 3 ? 192 : 110); i++) {
    let y = ((i * 131 + t * (190 + 35 * (i % 4))) % 280) - 12
    let x = (i * 179 + 560 - y * 0.24) % 500
    for (let j = 0; j < 3; j++)
      r(x - j, y + 3 * j, 1, 3, i % 3 ? '#d1efff99' : '#e4faffce')
  }
  if (w.moving) {
    for (let i = 0; i < 6; i++)
      r(w.x - 12 + i * 5, w.y - ((i * 3 + t * 36) % 8), 2, 2, '#c7efff')
  }
}

function forecast() {
  if (plus)
    return (
      'Winston et Biscuit · ' + quota() + ' os sur 3 · B pour les distraire'
    )
  if (day === lastDay)
    return 'Fin du monde dans 25 s. Le jury maintient le concours.'
  if (day === 3) return 'Première pluie ! Les crampons sont disponibles.'
  const n = difficulty(day).count
  if (n > difficulty(day - 1).count)
    return (
      crew[n - 1][0] + ' rejoint la bande ! ' + n + ' chats dans le jardin.'
    )
  return (
    n +
    ' chat' +
    (n > 1 ? 's' : '') +
    ' · Attention aux feintes ! Pièce d’or = +4'
  )
}

let coin, coinAt, bonus, cache, bluffAt
function remoteSpot(origin, minRange) {
  let bestSpot,
    quality = -Infinity
  for (let i = 0; i < 32; i++) {
    const p = pos(38 + roll() * 404, 110 + roll() * 139)
    const value = Math.min(
      dist(p, origin) - minRange,
      dogDistance(p) - 105,
      dist(p, w) - 110,
      ...cats.map((a) => dist(a, p) - 55),
      ...piles.map((a) => dist(a, p) - 48),
      coin ? dist(p, coin) - 60 : 99,
      cache ? dist(p, cache) - 60 : 99,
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
  if (cache && time >= cache.reveal) {
    piles.push({ ...cache, ready: time + stats.sniff })
    cache = null
    beep(175, 95)
  }
  if (!coin && time >= coinAt && time < duration - 2.95) {
    coin = { ...remoteSpot(w, 165), expires: time + 3 }
    coinAt = time + 6 + roll()
    beep(880, 1350)
    say('Pièce d’or ! +4 en boutique')
  }
  if (coin && time >= coin.expires) coin = null
  if (coin && dist(w, coin) < 23) {
    coin = null
    bonus += 4
    bank += 4
    beep(820, 1850, 0.32)
    say('Walter : « Quatre de plus ! »')
  }
}
function drawLoot() {
  if (cache) {
    const { x, y } = cache
    oval(x, y, 13, 4, '#649a35')
    for (let i = 0; i < 5; i++) {
      const h = 7 + (i % 3) * 3
      r(x - 9 + i * 4, y - h, 3, h, '#4e852c')
      r(x - 8 + i * 4, y - h, 2, h - 2, '#83bd37')
    }
    for (let i = 0; i < 4; i++) {
      let fx = x + 13 * Math.cos(time * 9 + i * 1.6),
        fy = y - 21 + 6 * Math.sin(time * 12 + i * 2)
      r(fx - 2, fy - 2, 6, 2, '#fffada')
      r(fx, fy, 3, 3, ink)
    }
    r(x - 12, y + 5, 24, 3, ink)
    r(x - 11, y + 6, (22 * (cache.reveal - time)) / 0.8, 1, '#ffee64')
  }
  if (!coin) return
  const x = coin.x,
    y = coin.y - 15 + Math.round(Math.sin(time * 7) * 2)
  oval(x, coin.y, 12, 3, '#63973a')
  for (const [size, col] of [
    [12, ink],
    [10, '#ff9126'],
    [8, '#ffde37'],
  ])
    oval(x, y, size, size, col)
  r(x - 1, y - 6, 3, 12, '#ba641d')
  r(x - 3, y - 4, 2, 3, '#ba641d')
  r(x - 7, y - 7, 4, 2, '#fffbd9')
  for (const side of [-1, 1]) {
    const sx = x + side * 15,
      sy = y + side * 7 + Math.sin(time * 10) * 3
    r(sx - 3, sy, 7, 1, 'white')
    r(sx, sy - 3, 1, 7, 'white')
  }
  r(x - 13, coin.y + 4, 26, 4, ink)
  r(x - 12, coin.y + 5, (24 * (coin.expires - time)) / 3, 2, '#ffd437')
}
function updateCats(dt) {
  for (const kitty of cats) {
    walk(kitty, kitty.target, dt * stats.cat)
    if (time < kitty.next || dist(kitty, kitty.target) > 1) continue
    const close = dist(kitty, w) < 80
    if (
      time >= bluffAt &&
      time < duration - 1.6 &&
      (time - bluffAt > 2.6 || roll() < (close ? 0.92 : 0.31))
    ) {
      cache = { ...remoteSpot(kitty, 170), reveal: time + 0.8 }
      bluffAt = time + (close ? 2.2 : 3.4)
      kitty.fakeUntil = time + 0.52
      say(kitty.name + ' feinte ! Repère les mouches !')
      beep(660, 200, 0.22)
    } else {
      piles.push({ ...pos(kitty.x, kitty.y), ready: time + stats.sniff })
      beep(175, 95)
    }
    kitty.next =
      time +
      stats.interval * (1.03 - (0.2 * time) / duration) * (0.91 + 0.18 * roll())
    for (let tries = 0; tries < 50; tries++) {
      const b = pos(35 + roll() * 410, 106 + roll() * 146)
      if (
        tries < 49 &&
        (dist(b, kitty) < 80 ||
          dist(b, kitty) > 220 ||
          dogDistance(b) < 80 ||
          cats.some((other) => other !== kitty && dist(other.target, b) < 68))
      )
        continue
      kitty.target = b
      break
    }
  }
}
function start() {
  if (testing) {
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
  home.hidden = true
  story.hidden = toy.hidden = false
  $('#help').textContent = 'II'
  $('#help').ariaLabel = 'Pause'
  stats = difficulty(day)
  sky = weather(day)
  w = { ...pos(215, 183), vx: 0, vy: 0 }
  d = { ...pos(51, 235), name: 'Winston' }
  goal = null
  guest = plus ? { ...pos(422, 110), name: 'Biscuit', f: -1 } : null
  pack = plus ? [d, guest] : [d]
  culprit = null
  piles = [{ ...pos(285, 147), ready: stats.sniff }]
  time = cool = freeze = lost = earned = bonus = 0
  coin = cache = null
  planReward()
  coinAt = 3.6
  bluffAt = 2.3
  robot = 8 - levels[3]
  cats = crew.slice(0, stats.count).map(([name, palette, x, y, tx, ty], i) => ({
    ...pos(x, y),
    name,
    palette,
    target: pos(tx, ty),
    next: 1.28 + (i * stats.interval) / stats.count,
  }))
  say(
    plus && day === 1
      ? 'Biscuit est en pension !'
      : sky.apocalypse
        ? 'Walter : « Qui a allumé le barbecue ? »'
        : sky.rain
          ? sky.label + ' · Attention, ça glisse !'
          : 'Jour ' + day + ' · ' + intros[(day - 1) % intros.length],
  )
}
function price(i) {
  return Math.ceil(items[i][2] * 1.65 ** levels[i])
}
function shop() {
  if (finished) {
    ending()
    return
  }
  throwBtn.hidden = true
  state = 'shop'
  if (!home.hidden) {
    score.textContent =
      'Jour ' + (cleared ? day - 1 : day) + ' · Record ' + best
  } else {
    title(0)
    home.hidden = true
    record()
  }
  panel.classList.add('shop')
  let heading =
    plus &&
    !cleared &&
    lost < biteLimit() &&
    time >= duration &&
    found < quota()
      ? 'Il manque des os !'
      : earned || lost
        ? cleared
          ? 'Jour ' + (day - 1) + ' réussi !'
          : (culprit?.name || 'Winston') + ' a tout gobé !'
        : plus
          ? 'New Game+'
          : 'Chez Walter'
  let rows = items
    .map(([name, desc, base, max], i) => {
      max = cap(i)
      let lv = levels[i],
        full = lv === max,
        locked = i === 4 && day < 3 && !plus
      if (i === 5)
        desc = full
          ? 'Limite de ' + biteLimit() + ' bouchées'
          : 'Limite de ' + biteLimit() + ' à ' + (biteLimit() + 1) + ' bouchées'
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
      if (i === 3 && lv)
        desc = '1 collecte auto toutes les ' + (full ? 8 - lv : 7 - lv) + ' s'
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
        (locked ? 'J3' : full ? 'MAX' : price(i) + ' <i></i>') +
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
    difficulty(day).count +
    ' chat' +
    (day === 1 && !plus ? '' : 's') +
    '</small></div>'
  let info =
    earned || lost
      ? '+' +
        earned +
        (bonus ? ' et +' + bonus + ' en or' : ' ramassées') +
        ' · ' +
        lost +
        ' avalée' +
        (lost === 1 ? '' : 's')
      : 'Chaque crotte vaut une pièce.'
  if (extraPay) info = 'Diamant ! +' + extraPay + ' en prime'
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
  document.querySelectorAll('.item').forEach((btn, i) => {
    let ctx = btn.querySelector('canvas').getContext('2d')
    items[i][4].forEach((l, y) =>
      [...l].forEach((ch, x) => {
        if (colors[ch]) {
          ctx.fillStyle = colors[ch]
          ctx.fillRect(x + 1, y + 1, 1, 1)
        }
      }),
    )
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
function end(win) {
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
// The garden clock stops at the third bite. Only a charged toy can interrupt it.
let closeup
const deadline = 2.15
function threaten(p) {
  state = 'drama'
  throwBtn.hidden = true
  closeup = { elapsed: 0, p, beat: 0, paused: false }
  keys = {}
  $('nav').hidden = story.hidden = true
  toy.hidden = cool > 0
  toy.disabled = false
  toy.textContent = 'POUIC !  [Espace]'
  beep(165, 46, 0.65)
}
function backToGarden() {
  throwBtn.hidden = !plus
  $('nav').hidden = story.hidden = toy.hidden = false
  toy.disabled = cool > 0
  toy.textContent = cool
    ? 'Pouic dans ' + Math.ceil(cool) + ' s'
    : 'Pouic !  [Espace]'
  state = 'run'
}
function movieStep(dt) {
  const shot = closeup
  if (shot.paused) return
  const prev = shot.elapsed
  const t = (shot.elapsed += dt)
  if (t < deadline && t >= shot.beat) {
    beep(185 + 35 * t, 48, 0.11)
    shot.beat = t + 0.235 - 0.087 * t
  }
  if (prev < deadline && t >= deadline) {
    toy.hidden = true
    beep(310, 36, 0.34)
  }
  if (t >= 2.86) {
    piles.splice(piles.indexOf(shot.p), 1)
    lost = biteLimit()
    backToGarden()
    draw()
    end(false)
    return
  }
  cinema(t)
}
function cinema(t) {
  const clamp = (v) => Math.min(1, Math.max(0, v))
  const slow = clamp(t / deadline),
    snap = clamp((t - deadline) / 0.17)
  const open = clamp((t - 0.18) / 1.8) * (1 - snap)
  const blond = !!guest && culprit === guest
  const black = '#100e19',
    fur = blond ? '#dc8033' : '#232330',
    tan = blond ? '#ffda91' : '#da7c3d'
  c.save()
  const bg = c.createRadialGradient(356, 181, 4, 356, 181, 365)
  bg.addColorStop(0, '#fff6a4')
  bg.addColorStop(0.4, '#ffb32f')
  bg.addColorStop(0.74, '#e1432f')
  bg.addColorStop(1, '#651a3f')
  r(0, 0, 480, 300, bg)
  c.translate(360, 183)
  for (let i = 0; i < 64; i++) {
    c.rotate(Math.PI / 32)
    const inner = 53 + ((((i * 97 + 200 - t * 80) % 117) + 117) % 117)
    c.fillStyle = i % 2 ? '#fff5b34d' : '#9e103338'
    c.beginPath()
    c.moveTo(inner, 0)
    c.lineTo(480, -20)
    c.lineTo(480, 13)
    c.fill()
  }
  c.translate(-360, -183)
  const z = 0.81 + 0.19 * Math.sqrt(slow)
  c.translate(295, 165)
  c.scale(z, z)
  c.translate(-295, -165)
  if (snap < 0.74) {
    const px = 363 - 71 * snap,
      py = 226 - 21 * snap
    oval(px, py, 55, 7, '#963325')
    const size = 6 * (1 - snap * 0.65)
    poo.forEach((row, i) =>
      [...row].forEach((ch, j) => {
        if (colors[ch])
          r(
            px + (j - 6) * size,
            py + (i - 10) * size,
            size + 0.75,
            size + 0.75,
            colors[ch],
          )
      }),
    )
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 10; j++)
        r(
          px + i * 15 + 4 * Math.sin(j * 0.7 + t * 6 + i),
          py - 68 - j * 3,
          3,
          4,
          '#fffce7',
        )
    for (let i = 0; i < 4; i++) {
      const x = px + (i < 2 ? -1 : 1) * (42 + (i % 2) * 9),
        y = py - 15 - (i % 2) * 48
      const h = Math.round(5 + 3 * Math.sin(i + t * 8))
      r(x - 1, y - h, 3, 2 * h + 1, 'white')
      r(x - h, y - 1, 2 * h + 1, 3, 'white')
    }
  }
  c.save()
  c.translate(-53 + slow * 68 + 88 * snap, slow * 10 + 42 * snap)
  // Neck, collar and tag
  r(-190, 118, 323, 175, black)
  r(-190, 126, 316, 167, fur)
  r(-170, 192, 300, 42, black)
  r(-170, 198, 294, 26, blond ? '#207aff' : '#d72b37')
  r(-170, 198, 285, 7, blond ? '#6bcfff' : '#ff6446')
  oval(103, 229, 17, 18, black)
  oval(103, 229, 12, 13, '#ffb82e')
  r(95, 222, 10, 5, '#fff0a1')
  // Mouth interior follows the hinge of the lower jaw.
  const angle = 0.08 + 0.49 * open
  c.save()
  c.translate(146, 139)
  c.fillStyle = '#51142d'
  c.beginPath()
  c.moveTo(-20, -8)
  c.lineTo(122, -5)
  c.lineTo(115 * Math.cos(angle), 115 * Math.sin(angle))
  c.lineTo(-20, 17)
  c.fill()
  c.rotate(angle)
  r(-10, 0, 155, 25, black)
  r(145, 2, 7, 17, black)
  r(-5, 5, 148, 13, tan)
  r(40, -8, 81, 12, '#b4254a')
  r(68, -13, 62, 12, '#fc5c76')
  r(80, -13, 41, 4, '#ff9b94')
  r(132, -9, 9, 13, '#fff2d6')
  r(135, -14, 6, 6, '#fff2d6')
  c.restore()
  // Face and muzzle
  oval(118, 87, 98, 90, black)
  oval(118, 87, 91, 84, fur)
  r(130, 86, 163, 58, black)
  r(160, 94, 125, 43, tan)
  r(190, 95, 84, 8, '#f8ad5a')
  r(150, 124, 80, 13, tan)
  r(266, 77, 39, 41, black)
  r(259, 84, 53, 24, black)
  r(271, 83, 21, 6, '#534e63')
  for (let x of [206, 220, 234]) r(x, 115 + (x % 3) * 3, 4, 4, '#794137')
  for (let i = 0; i < 5; i++) r(246 + i, 143 + i * 3, 12 - i * 2, 3, '#fff6d8')
  // One huge eye fixed on the prize
  oval(176, 70, 29, 34, black)
  oval(176, 70, 23, 28, '#fff3d4')
  oval(185, 78, 13 + Math.floor(slow * 4), 18, black)
  r(181, 66, 8, 8, 'white')
  r(192, 82, 4, 4, 'white')
  r(146, 28 - 7 * open, 34, 10, tan)
  r(140, 32 - 7 * open, 12, 8, tan)
  // Ears and drool
  const swing = Math.round(5 * Math.sin(t * 5) - 12 * snap)
  oval(62 + swing, 110, 59, 86, black)
  oval(62 + swing, 108, 52, 80, blond ? '#9e4929' : '#191924')
  r(29 + swing, 68, 9, 66, blond ? '#e99141' : '#383847')
  r(38 + swing, 54, 10, 21, blond ? '#e99141' : '#383847')
  if (t > 0.72 && !snap) {
    const drop = (t - 0.72) % 0.68
    r(269, 144, 4, 7 + drop * 18, '#c7ffff')
    oval(271, Math.round(151 + drop * drop * 150), 4, 6, '#affaff')
  }
  c.restore()
  c.restore()
  r(0, 0, 480, 29, black)
  r(0, 249, 480, 51, black)
  c.save()
  c.textAlign = 'center'
  c.font = '22px J'
  c.fillStyle = '#ffe692'
  c.fillText(snap ? 'GLOUPS !' : 'LA DERNIÈRE BOUCHÉE', 240, 21)
  c.font = '27px J'
  c.fillStyle = '#fff4d7'
  if (snap || cool > 0)
    c.fillText(
      snap ? 'Trop tard…' : blond ? 'Biscuit… NON !' : 'Winston… NON !',
      240,
      281,
    )
  else {
    c.textAlign = 'left'
    c.fillText(blond ? 'BISCUIT, NON !' : 'WINSTON, NON !', 16, 278)
    r(16, 285, 218, 5, '#55253b')
    r(16, 285, 218 * (1 - slow), 5, '#ff5257')
  }
  c.restore()
}

function listenToWalter(h) {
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
    freeze = 2
    cool = 8 - levels[2]
    beep(1300, 380, 0.28)
    say(plus ? 'Les deux : « MON CANARD ! »' : 'Winston : « MON CANARD ! »')
    draw()
  }
}
toy.onclick = squeak
function aim(e) {
  if (state !== 'run') return
  let b = canvas.getBoundingClientRect()
  goal = pos(
    ((e.clientX - b.left) * 480) / b.width,
    ((e.clientY - b.top) * 300) / b.height,
  )
  let hit = piles.find((p) => dist(pos(p.x, p.y - 12), goal) < 25)
  if (hit) goal = pos(hit.x, hit.y)
  else
    for (const obj of [rare, ...bones, coin, cache])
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
onkeydown = (e) => {
  if (e.key === 'F2') {
    e.preventDefault()
    if (state !== 'config') debugMenu()
    return
  }
  if (state === 'config') return
  if (testing && e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) {
    e.preventDefault()
    launch(trial)
    return
  }
  let a = e.key.toLowerCase()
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
onkeyup = (e) => delete keys[e.key.toLowerCase()]
onfocus = () => {
  if (state === 'drama') closeup.paused = false
}
onblur = () => {
  if (state === 'drama') closeup.paused = true
  if (state === 'run') $('#help').click()
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
function walk(a, b, s) {
  let l = dist(a, b)
  a.moving = l > 1
  if (!a.moving) return
  let v = Math.min(1, s / l)
  if (Math.abs(b.x - a.x) > 1) a.f = Math.sign(b.x - a.x)
  a.x = Math.max(22, Math.min(458, a.x + v * (b.x - a.x)))
  a.y = Math.max(98, Math.min(259, a.y + v * (b.y - a.y)))
}
function update(dt) {
  time += dt
  cool = Math.max(0, cool - dt)
  const justWoke = freeze > 0 && freeze <= dt
  freeze = Math.max(0, freeze - dt)
  let x =
      !!(keys.arrowright || keys.d) - !!(keys.arrowleft || keys.q || keys.a),
    y = !!(keys.arrowdown || keys.s) - !!(keys.arrowup || keys.z || keys.w)
  moveWalter(x, y, dt)

  distractions()
  missions()
  updateCats(dt)
  updateReward()
  if (time >= duration - 6 && time - dt < duration - 6) {
    beep(370, 900)
    say(plus ? 'Les deux au sprint !' : 'Winston passe au sprint !')
  }
  // A fresh drop under a distracted dog must not cause an instant bite either.
  if (freeze || justWoke) {
    for (const p of piles) {
      if (dogDistance(p) < 14) p.forgotten = true
    }
  }
  piles.sort(
    (a, b) =>
      Boolean(a.forgotten) - Boolean(b.forgotten) ||
      dogDistance(a) - dogDistance(b),
  )
  if (levels[3] && (robot -= dt) <= 0 && piles.some((p) => p.kind !== 'gold')) {
    piles.splice(
      piles.findIndex((p) => p.kind !== 'gold'),
      1,
    )
    earned++
    bank++
    robot = 8 - levels[3]
    beep(330, 1320)
    say('Aspire-crottes : « SLURP ! »')
  }
  const ready =
    lure || freeze ? [] : piles.filter((p) => !p.forgotten && p.ready <= time)
  d.target = ready.reduce(
    (best, p) => (!best || dist(d, p) < dist(d, best) ? p : best),
    null,
  )
  if (guest) {
    const other = ready.filter((p) => p !== d.target)
    guest.target =
      other.reduce(
        (last, p) => (!last || last.ready < p.ready ? p : last),
        null,
      ) || d.target
  }
  const jackpot = ready.find((p) => p.kind === 'gold')
  for (const h of pack) {
    if (jackpot) h.target = jackpot
    if (freeze) {
      listenToWalter(h)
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
    dist(d, guest) < 36 &&
    !ready.some((p) => dogDistance(p) < 14)
  ) {
    const dir = guest.y >= d.y ? 1 : -1
    const gap = (36 - dist(d, guest)) * 0.5
    guest.y = Math.max(98, Math.min(259, guest.y + dir * gap))
    d.y = Math.max(98, Math.min(259, d.y - dir * gap))
  }
  for (let p of [...piles]) {
    if (dist(w, p) < 19 + 10 * levels[1]) {
      collectPile(p)
      if (!p.kind) beep(660, 1220)
      piles.splice(piles.indexOf(p), 1)
      if (!p.kind && earned % 5 === 0)
        say('Walter : « Félix, tu manges QUOI ? »')
    } else if (
      !p.forgotten &&
      !freeze &&
      !lure &&
      time >= p.ready &&
      dogDistance(p) < 14
    ) {
      culprit = pack.reduce((a, b) => (dist(a, p) <= dist(b, p) ? a : b))
      if (lost === biteLimit() - 1) {
        threaten(p)
        return
      }
      if (p === rare) rare = null
      lost++
      piles.splice(piles.indexOf(p), 1)
      beep(220, 45, 0.35)
      say(
        plus
          ? culprit.name + ' a craqué !'
          : lost === 1
            ? 'Walter : « Oh non, pas de bisous ! »'
            : 'Walter : « WINSTON !!! »',
      )
      if (lost >= biteLimit()) break
    }
  }
  score.textContent =
    (plus ? 'NG+ ' : 'Jour ') +
    day +
    '/12 · ' +
    (plus ? 'Os ' + found + '/' + quota() : sky.label) +
    '   •   Crottes ramassées ' +
    bank +
    '   •   Avalées ' +
    lost +
    '/' +
    biteLimit() +
    '   •   ' +
    Math.max(0, Math.ceil(duration - time)) +
    ' s'
  story.textContent =
    time < until
      ? msg
      : sky.apocalypse
        ? time < 10
          ? 'Fin du monde. Le jury est en route.'
          : time < 19
            ? 'Félix reste très régulier.'
            : 'Dernier sprint avant la fin du monde !'
        : time < 10
          ? 'Walter : « J’ai bien fermé la chatière… »'
          : time < 19
            ? 'Félix remet le couvert…'
            : 'Sprint final !'
  toy.textContent = cool
    ? 'Pouic dans ' + Math.ceil(cool) + ' s'
    : 'Pouic !  [Espace]'
  toy.disabled = !!cool || time < steakUntil
  if (lost >= biteLimit() || time >= duration)
    end(lost < biteLimit() && (!plus || found >= quota()))
}
function draw() {
  garden(false, time)
  landscape(time)
  if (levels[1]) {
    c.beginPath()
    c.arc(w.x, w.y, 19 + 10 * levels[1], 0, Math.PI * 2)
    c.strokeStyle = '#ffffceaa'
    c.stroke()
  }
  if (goal) oval(goal.x, goal.y, 4, 2, 'white')
  for (const p of piles) {
    if (p === rare) continue
    if (p.forgotten) sprite(poo, p.x, p.y, 2)
    else pile(p.x, p.y, 2, time)
  }

  drawLoot()
  drawBones()
  drawReward()
  for (let a of [w, ...pack, ...cats].sort((a, b) => a.y - b.y)) {
    const squat = a.palette && !a.moving && a.next - time < 0.48
    const bob = a.moving ? -Math.abs(Math.sin(time * 16)) * 4 : 0
    sprite(
      a === w ? man : a.name && !a.palette ? dog : cat,
      a.x,
      a.y,
      a === w ? 2.5 : squat ? 1.75 : 2,
      a.palette ? -a.f : a.f,
      bob,
      a === guest ? biscuitCoat : a.palette,
    )
    if (a.fakeUntil > time) {
      c.font = '15px J'
      c.fillStyle = ink
      c.fillText('Ha !', a.x - 10, a.y - 46)
    } else if (a.palette && a.next - time < 0.65) {
      const y = a.y - 54 + bob
      r(a.x - 3, y - 2, 7, 14, ink)
      r(a.x - 1, y, 3, 6, '#ffe343')
      r(a.x - 1, y + 8, 3, 2, '#ffe343')
    }
  }
  if (sky.rain) rainfall(time)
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
    if (freeze) {
      c.font = '15px J'
      c.fillStyle = ink
      c.fillText('♥', h.x - 4, h.y - 46)
    }
  }
}
const params = new URLSearchParams(location.search)
let testing = false,
  trial = null,
  rngState = 1,
  accum = 0
function roll() {
  if (!testing) return Math.random()
  rngState = (rngState * 16807) % 2147483647
  return rngState / 2147483647
}
function debugMenu() {
  state = 'config'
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
  const config = trial || {
    day: Math.max(1, Math.min(12, parseInt(params.get('day')) || day)),
    plus: params.has('plus') ? params.get('plus') === '1' : plus,
    levels: [...levels],
    seed: 123,
    bank: bank,
  }
  const days = Array.from(
    { length: 12 },
    (_, i) =>
      '<option value="' +
      (i + 1) +
      '">' +
      (i + 1) +
      ' · ' +
      weather(i + 1).label +
      '</option>',
  ).join('')
  const fields = items
    .map(
      ([name], i) =>
        '<label>' + name + '<select id="rank' + i + '"></select></label>',
    )
    .join('')
  dialog(
    'Mode debug',
    '<p>Tests isolés · Ta sauvegarde et ton record restent intacts.</p><div class="selects"><label>Campagne<select id="mode"><option value="0">Normale</option><option value="1">New Game+</option></select></label><label>Jour<select id="stage">' +
      days +
      '</select></label><label>Graine<input id="seed" type="number" min="1" max="999999"></label><label>Crottes ramassées<input id="stock" type="number" min="0" max="99999"></label></div><div class="ranks">' +
      fields +
      '</div><div class="bonusTest"><label>Bonus rare <select id="reward"><option value="auto">Automatique</option><option value="off">Désactivé</option></select></label><span id="effect"></span></div><div class="presets"><button id="empty">À zéro</button><button id="maxed">Au maximum</button><button id="randomize">Nouvelle graine</button></div><p>R pour rejouer · F2 pour régler · Même graine, mêmes tirages</p><button id="exitDebug">Accueil</button><button id="seeEnd">Voir la fin</button>',
    'Tester le jour',
    () => launch(configure()),
  )
  const selector = $('#reward')
  for (const [key, [name]] of Object.entries(rewards))
    selector.add(new Option(name, key))
  selector.value = config.reward || 'auto'
  selector.onchange = () => {
    $('#effect').textContent =
      rewards[selector.value]?.[1] ||
      (selector.value === 'off'
        ? 'Aucun bonus rare.'
        : 'Jours ' + debugCalendar(readSeed(), !!+$('#mode').value).join(', ') + '.')
  }
  $('#stage').value = config.day
  $('#mode').value = +config.plus
  $('#seed').value = config.seed
  $('#stock').value = config.bank
  selector.onchange()
  $('#seed').oninput = selector.onchange
  function ranks(values) {
    items.forEach((item, i) => {
      const max = item[3] + (+$('#mode').value ? extraRanks[i] : 0)
      const select = $('#rank' + i)
      select.innerHTML = Array.from(
        { length: max + 1 },
        (_, n) => '<option value="' + n + '">' + n + ' / ' + max + '</option>',
      ).join('')
      select.value = Math.min(max, values[i])
    })
  }
  function readSeed() {
    return Math.min(999999, Math.max(1, parseInt($('#seed').value) || 1))
  }
  function configure() {
    return {
      day: +$('#stage').value,
      plus: !!+$('#mode').value,
      seed: readSeed(),
      reward: $('#reward').value,
      bank: Math.min(99999, Math.max(0, parseInt($('#stock').value) || 0)),
      levels: items.map((_, i) => +$('#rank' + i).value),
    }
  }
  ranks(config.levels)
  $('#mode').onchange = () => {
    ranks(configure().levels)
    selector.onchange()
  }
  $('#maxed').onclick = () => ranks(items.map(() => 99))
  $('#empty').onclick = () => ranks(items.map(() => 0))
  $('#randomize').onclick = () => {
    $('#seed').value = 1 + Math.floor(Math.random() * 999999)
    selector.onchange()
  }
  $('#exitDebug').onclick = () =>
    location.replace(location.href.split(/[?#]/)[0] + '?debug=0')
  $('#seeEnd').onclick = () => {
    launch(configure())
    finished = true
    ending()
  }
}
function launch(settings) {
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
$('#retry').onclick = () => launch(trial)
if (
  params.get('debug') === '1' ||
  (params.get('debug') !== '0' &&
    document.documentElement.hasAttribute('data-debug'))
)
  debugMenu()

let last = 0
function frame(t) {
  let dt = Math.min(0.05, (t - last) / 1000)
  last = t
  if (state === 'ending') podium(t / 1000)
  else if (state === 'menu') title(t / 1000)
  else if (state === 'run') {
    if (testing) {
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
