import { context2D, required } from './dom'
import type { Palette } from './model'
import { duration, weather } from './rules'
export const canvas = required<HTMLCanvasElement>('canvas')
export const c = context2D(canvas)
export const ink = '#342036',
  r = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string | CanvasGradient,
  ) => {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h))
  }
function oval(x: number, y: number, a: number, b: number, col: string) {
  for (let i = -b; i <= b; i++) {
    const d = Math.round(a * Math.sqrt(1 - (i * i) / (b * b)))
    r(x - d, y + i, d * 2 + 1, 1, col)
  }
}
let seed = 23
function rand(n: number) {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
function cloud(x: number, y: number) {
  for (const k of [3, 0]) {
    const col = k ? '#bce3ed' : '#fffce7'
    for (const [a, b, d, e] of [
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
function tree(x: number, y: number, s: number) {
  r(x - 5, y, 11, 45, '#623845')
  r(x - 3, y, 4, 43, '#a85e39')
  for (const [a, b] of [
    [-19, 5],
    [21, 4],
    [0, -14],
    [0, 9],
  ]) {
    for (const [dy, sz, col] of [
      [3, 2, '#20534a'],
      [0, 0, '#30814e'],
      [-5, -3, '#58ae45'],
      [-10, -8, '#92d649'],
    ] as const)
      oval(x + a, y + b + dy, s + sz, s + sz, col)
    for (let j = 0; j < 14; j++)
      r(x + a + rand(28) - 14, y + b + rand(22) - 22, 3, 2, '#b3e654')
  }
}
function flower(x: number, y: number, color: string) {
  r(x, y, 1, 7, '#307343')
  r(x - 2, y + 4, 2, 1, '#307343')
  r(x - 2, y - 1, 5, 3, color)
  r(x - 1, y - 2, 3, 5, color)
  r(x, y, 1, 1, '#f19532')
}
// Final day. Keep visual randomness separate from gameplay and replay seeds.
function apocalypse(t: number) {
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
  ] as const)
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
    for (const side of [-1, 1]) {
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
  for (const h of [61, 70]) r(0, h, 480, 4, '#653237')
  for (let a = 1; a < 480; a += 14) {
    const h = 52 + rand(11)
    r(a, h, 10, 78 - h, '#4e2531')
    r(a + 2, h, 6, 74 - h, '#ad5240')
    r(a + 2, h - 2, 6, 3, '#ff9743')
    if (rand(4) === 0) r(a, h, 10, 8, '#2d172a')
  }
  for (const side of [0, 479]) {
    for (let j = 0; j < 6; j++) {
      let row = 88 + j * 35
      for (let k = 0; k < 15; k++) {
        row += rand(5) - 2
        const left = side ? side - 3 * k : 3 * k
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
      const w = Math.max(1, Math.floor((size - k) * 0.4))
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

function garden(
  menu: boolean,
  t: number,
  day = 1,
  sky = weather(day),
  fenceY = menu ? 151 : 58,
) {
  if (!menu && sky.apocalypse) return apocalypse(t)
  seed = menu ? 51 : 51 + day * 71
  const h = fenceY
  const g = c.createLinearGradient(0, 0, 0, h)
  const tone = menu ? 0 : sky.type
  g.addColorStop(0, ['#50baf4', '#935391', '#6e849f', '#474865'][tone])
  g.addColorStop(1, ['#d1f6ee', '#ffba64', '#ccd5e2', '#93a4c8'][tone])
  r(0, 0, 480, h, g)
  for (const [x, y] of [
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
  for (const x of menu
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
    for (const a of [9, 40]) {
      r(x + a, h - 30, 14, 19, '#fffada')
      r(x + a + 2, h - 28, 10, 15, '#527597')
      r(x + a + 6, h - 28, 2, 15, '#fffada')
    }
  }
  for (const x of menu
    ? [6, 474, 116, 331]
    : [
        [6, 474, 116, 331],
        [6, 474, 186, 382],
        [6, 474, 102, 267],
      ][(day - 1) % 3])
    tree(x, h - 36, x === 6 || x === 474 ? 34 : 20)
  for (let x = 0; x < 510; x += 9) {
    const y = h - rand(9)
    oval(x, y, 15, 13, '#297444')
    oval(x, y - 5, 13, 10, '#5eaf42')
  }
  r(0, h, 480, 300, tone >= 2 ? '#7ec287' : '#9bdb51')
  for (let i = 0; i < 480; i += 62)
    r(i, h, 31, 300, tone >= 2 ? '#73b97d' : '#95d54c')
  r(0, h, 480, 8, '#65b447')
  for (const y of [h - 16, h - 5]) {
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
    const x = rand(480),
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
    for (const side of [0, 480])
      for (let i = 0; i < 60; i++) {
        const x = side + (side ? -1 : 1) * rand(127),
          y = 254 + rand(70) + Math.floor(Math.abs(side - x) / 5)
        oval(x, y, 17, 14, '#409744')
        oval(x, y - 5, 15, 10, '#65b43d')
        flower(x, y - 10, ['#fffbd9', '#ff8675', '#ffdc41'][i % 3])
      }
  } else r(0, 270, 480, 30, '#244438')
}
const colors: Palette = {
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
const coat: Palette = {
  ...colors,
  X: '#090910',
  o: '#22222b',
  b: '#15151d',
  d: '#101018',
  a: '#ce793e',
  L: '#43434f',
}
const biscuitCoat: Palette = {
  ...coat,
  o: '#dc8033',
  a: '#ffda91',
  b: '#9e4929',
  d: '#713329',
  r: '#207aff',
  L: '#ffb34e',
}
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
// Patte avant tendue vers la motte.
export const kick = dog
  .slice(0, 17)
  .concat([
    '..XooXbbXXXXXXXXXXXXboooXX',
    '..XoaXXaX.........XbXXooaaX',
    '..XaaaXXX.........XXX.XXXX',
    '..XXXXX...................',
  ])
function sprite(
  pic: string[],
  x: number,
  y: number,
  z: number,
  flip = 1,
  bob = 0,
  palette: Palette = pic === dog || pic === kick ? coat : colors,
  night = false,
  showShadow = true,
) {
  const w = Math.max(...pic.map((l) => l.length))
  const shadow = night ? '#743b34' : '#568e38'
  if (showShadow)
    oval(x, y, Math.round(w * z * 0.46), Math.ceil(z * 1.35), shadow)
  pic.forEach((l, i) => {
    ;[...l].forEach((a, j) => {
      if (palette[a])
        r(
          x + flip * (j - w / 2) * z - (flip < 0 ? z : 0),
          y - (pic.length - i) * z + bob,
          Math.ceil(z),
          Math.ceil(z),
          palette[a],
        )
    })
  })
}
function pile(x: number, y: number, z: number, t: number) {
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
function title(t: number) {
  garden(true, t)
  sprite(dog, 117, 220, 4, 1, Math.round(Math.sin(t * 5) * 2))
  sprite(cat, 369, 217, 4, 1, Math.round(Math.sin(t * 3) * 1.5))
  pile(240, 217, 3, t)
  for (const [x, y, a] of [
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
function bone(x: number, y: number) {
  for (const [delta, col] of [
    [2, ink],
    [0, '#ffcb29'],
  ] as const) {
    r(x - 9, y - 3 - delta, 18, 6 + delta * 2, col)
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        oval(x + a * 10, y + b * 3, 4 + delta, 4 + delta, col)
  }
  r(x - 10, y - 2, 18, 2, '#fff7b4')
}
function loveHeart(x: number, y: number, scale: number) {
  const rows = [
    '.XX..XX.',
    'XrrXXrrX',
    'XwrrrrrX',
    'XrrrrrrX',
    '.XrrrrX.',
    '..XrrX..',
    '...XX...',
  ]
  if (!scale) return
  rows.forEach((row, i) => {
    for (const [j, pixel] of [...row].entries()) {
      if (pixel !== '.')
        r(
          x + (j - 4) * scale,
          y + (i - 3) * scale,
          scale + 1,
          scale + 1,
          pixel === 'X' ? '#671137' : pixel === 'w' ? 'white' : '#ff254f',
        )
    }
  })
}
function drawCloseup(
  t: number,
  deadline: number,
  blond: boolean,
  cool: number,
  name: string,
  variant: 'classic' | 'sniff' | 'love' = 'classic',
) {
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  const slow = clamp(t / deadline),
    snap = clamp((t - deadline) / 0.17)
  // Les deux inspirations et le coup de langue finissent avant la morsure.
  const pulse = (center: number, width: number) =>
    Math.sin(Math.PI * clamp((t - center + width) / (2 * width))) ** 2
  const sniff = variant === 'sniff' ? pulse(0.48, 0.36) + pulse(1.13, 0.32) : 0
  const love = variant === 'love'
  const lick = love ? pulse(0.94, 0.64) : 0
  const open =
    (variant === 'classic'
      ? clamp((t - 0.18) / 1.8)
      : clamp((t - 1.35) / 0.65)) *
    (1 - snap)
  const black = '#100e19',
    fur = blond ? '#dc8033' : '#232330',
    tan = blond ? '#ffda91' : '#da7c3d'
  c.save()
  const bg = c.createRadialGradient(356, 181, 4, 356, 181, 365)
  bg.addColorStop(0, '#fff6a4')
  bg.addColorStop(0.4, love ? '#ff97ad' : '#ffb32f')
  bg.addColorStop(0.74, love ? '#bc346e' : '#e1432f')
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
  if (love && !snap) {
    for (let i = 0; i < 5; i++) {
      const phase = (t * 0.68 + i * 0.4) % 1
      loveHeart(
        248 + 47 * i + 8 * Math.sin(phase * 6 + i),
        136 - 126 * phase,
        Math.round(4 * Math.sin(phase * Math.PI)),
      )
    }
  }
  const z = 0.81 + 0.19 * Math.sqrt(slow)
  c.translate(295, 165)
  c.scale(z, z)
  c.translate(-295, -165)
  if (snap < 0.74) {
    const px = 363 - 71 * snap,
      py = 226 - 21 * snap
    oval(px, py, 55, 7, '#963325')
    const size = 6 * (1 - snap * 0.65)
    poo.forEach((row, i) => {
      ;[...row].forEach((ch, j) => {
        if (colors[ch])
          r(
            px + (j - 6) * size,
            py + (i - 10) * size,
            size + 0.75,
            size + 0.75,
            colors[ch],
          )
      })
    })
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 10; j++)
        r(
          px - sniff * j * 6 + i * 15 + 4 * Math.sin(j * 0.7 + t * 6 + i),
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
  // Pivot à la base du cou pour rapprocher la truffe de la vapeur.
  c.translate(112 + 25 * sniff, 136)
  c.rotate(0.23 * sniff - 0.12 * lick)
  c.translate(-112, -136)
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
  for (const x of [206, 220, 234]) r(x, 115 + (x % 3) * 3, 4, 4, '#794137')
  for (let i = 0; i < 5; i++) r(246 + i, 143 + i * 3, 12 - i * 2, 3, '#fff6d8')
  if (lick > 0.02) {
    // La langue contourne le museau puis revient dans la gueule.
    c.lineCap = 'round'
    for (const [width, color] of [
      [22, black],
      [15, '#fc5c76'],
      [4, '#ffb1b8'],
    ] as const) {
      c.beginPath()
      c.moveTo(252, 149)
      c.quadraticCurveTo(
        282 + 46 * lick,
        157 + 14 * lick,
        278 + 26 * lick,
        149 - 55 * lick,
      )
      c.lineWidth = width
      c.strokeStyle = color
      c.stroke()
    }
  }
  if (sniff > 0.45) {
    for (let i = -4; i <= 4; i++) {
      const y = 78 - i * i * 0.7
      r(173 + i * 5, y - 4, 8, 12, black)
      r(174 + i * 5, y - 2, 6, 5, tan)
    }
  } else {
    // One huge eye fixed on the prize
    oval(176, 70, 29, 34, black)
    oval(176, 70, 23, 28, '#fff3d4')
    if (love && !snap)
      loveHeart(178, 69, 5 + Math.round(0.95 * Math.sin(14 * t)))
    else {
      oval(185, 78, 13 + Math.floor(slow * 4), 18, black)
      r(181, 66, 8, 8, 'white')
      r(192, 82, 4, 4, 'white')
    }
  }
  r(146, 28 - 7 * open, 34, 10, tan)
  r(140, 32 - 7 * open, 12, 8, tan)
  // Ears and drool
  const swing = Math.round(5 * Math.sin(t * 5) - 12 * snap)
  oval(62 + swing, 110, 59, 86, black)
  oval(62 + swing, 108, 52, 80, blond ? '#9e4929' : '#191924')
  r(29 + swing, 68, 9, 66, blond ? '#e99141' : '#383847')
  r(38 + swing, 54, 10, 21, blond ? '#e99141' : '#383847')
  if (t > (variant === 'classic' ? 0.72 : 1.56) && !snap) {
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
  c.fillText(snap ? 'GLOUPS !' : 'LE TROU DE TROP ?', 240, 21)
  c.font = '27px J'
  c.fillStyle = '#fff4d7'
  if (snap || cool > 0)
    c.fillText(snap ? 'Trop tard…' : `${name}… NON !`, 240, 281)
  else {
    c.textAlign = 'left'
    c.fillText(`${name.toUpperCase()}, NON !`, 16, 278, 218)
    r(16, 285, 218, 5, '#55253b')
    r(16, 285, 218 * (1 - slow), 5, '#ff5257')
  }
  c.restore()
}

export {
  biscuitCoat,
  bone,
  cat,
  colors,
  dog,
  drawCloseup,
  garden,
  man,
  oval,
  pile,
  poo,
  sprite,
  title,
}
