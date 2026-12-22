import { c, dog, r, sprite } from './render'

// Cartons de générique. Les lignes d'un même carton restent ensemble.
const cards: [number, string[]][] = [
  [
    0,
    [
      'Dans le monde impitoyable',
      'des concours de gazon,',
      'les atteintes à la pelouse sont considérées',
      'comme des crimes particulièrement odieux.',
    ],
  ],
  [
    5.8,
    [
      'Depuis onze ans, Walter lutte',
      'pour décrocher la prestigieuse',
      'Pelouse d’or.',
    ],
  ],
  [10, ['Son principal adversaire mesure', 'vingt centimètres au garrot.']],
  [13.6, ['Et raffole des crottes de chat.']],
  [16.4, ['Voici son histoire.']],
]
export const silenceAt = 18.6
export const titleAt = 19.5
export const creditsEnd = 22

function line(text: string, y: number, size: number, color = '#fffaf1') {
  c.font = `${size}px J`
  c.fillStyle = color
  c.textAlign = 'center'
  c.fillText(text, 240, y, 432)
}
function suspect(t: number) {
  const y = Math.round(134 + Math.sin(t * 4) * 2)
  c.save()
  c.beginPath()
  c.rect(0, 0, 480, 191)
  c.clip()
  const light = c.createRadialGradient(239, 110, 4, 239, 110, 165)
  light.addColorStop(0, '#ffd899')
  light.addColorStop(0.64, '#945132')
  light.addColorStop(1, '#07070b')
  r(0, 0, 480, 191, light)
  sprite(dog, 138, y + 129, 12)
  // La langue dépasse un peu plus à la chute.
  const length = Math.round(32 + Math.sin(t * 9) * 5)
  r(234, y - 3, 48, length + 9, '#090910')
  r(246, y - 3, 24, length, '#ff6576')
  r(256, y - 3, 4, 16, '#bf355a')
  if (t > 14.45 && t < 14.59) r(234, y - 75, 36, 36, '#22222b')
  c.restore()
}
export function drawCredits(t: number) {
  c.save()
  r(0, 0, 480, 300, '#07070b')
  if (t >= titleAt) {
    line('LAWN &', 98, 63)
    line('DISORDER', 166, 88, '#ffcb43')
    r(91, 183, 298, 3, '#ce4535')
    line('Le Trou de Trop', 224, 39)
  } else if (t < silenceAt) {
    const [start, lines] = cards.filter(([at]) => at <= t).at(-1) ?? cards[0]
    const portrait = start === 13.6
    if (portrait) suspect(t)
    lines.forEach((text, i) => {
      c.globalAlpha = Math.min(1, Math.max(0, (t - start - i * 0.27) * 3))
      line(
        text,
        portrait ? 231 : 155 + (i - (lines.length - 1) / 2) * 31,
        lines.length === 1 ? 35 : 25,
      )
    })
  }
  c.restore()
}

// Motif original en mineur et deux accents graves au dévoilement du titre.
export function scoreCredits(ac: AudioContext) {
  const bus = ac.createGain()
  bus.connect(ac.destination)
  const tone = (
    at: number,
    hz: number,
    length: number,
    volume: number,
    hit = false,
  ) => {
    const note = ac.createOscillator(),
      level = ac.createGain()
    const start = ac.currentTime + at
    note.type = hit ? 'sine' : 'triangle'
    note.frequency.setValueAtTime(hz, start)
    if (hit) note.frequency.exponentialRampToValueAtTime(49, start + length)
    level.gain.setValueAtTime(0, start)
    level.gain.linearRampToValueAtTime(volume, start + (hit ? 0.008 : 0.28))
    level.gain.exponentialRampToValueAtTime(0.0001, start + length)
    note.connect(level).connect(bus)
    note.start(start)
    note.stop(start + length)
  }
  for (const [at, root] of [
    [0, 73.42],
    [2.9, 65.41],
    [5.8, 58.27],
    [8, 55],
    [10, 73.42],
    [11.8, 82.41],
    [16.4, 73.42],
  ]) {
    tone(at, root, 1.8, 0.075)
    tone(at + 0.16, root * 2.4, 1.5, 0.026)
    tone(at + 0.38, root * 3, 1.32, 0.022)
  }
  for (const at of [titleAt, titleAt + 0.38]) {
    tone(at, 174, 0.65, 0.16, true)
    tone(at, 390, 0.17, 0.045, true)
  }
  return () => bus.disconnect()
}
