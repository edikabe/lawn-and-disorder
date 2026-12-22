// Un souffle et des impulsions irrégulières. Le bruit utilise sa propre
// séquence pour que le réglage du son n'influence jamais la partie.
const variants = [
  [0.17, 91],
  [0.23, 72],
  [0.135, 105],
  [0.2, 84],
  [0.155, 78],
]
export function makeProut(rate: number, index: number) {
  const [duration, pitch] = variants[index % variants.length]
  const samples = new Float32Array(Math.round(rate * duration))
  let seed = 41 + index,
    phase = 0,
    air = 0,
    flutter = 0
  const noise = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 1073741824 - 1
  }
  const tau = 2 * Math.PI
  const cutoff = 1 - Math.exp((-tau * 1250) / rate)
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate,
      u = i / (samples.length - 1)
    air += cutoff * (noise() - air)
    const hz = pitch * (1.12 - 0.57 * u + 0.11 * Math.sin(t * 112) + flutter)
    phase += hz / rate
    if (phase >= 1) {
      phase -= 1
      flutter = noise() * 0.22
    }
    const attack = Math.min(1, t / 0.009)
    const tail = Math.min(1, (1 - u) * 4)
    const envelope = attack * tail * (1 - 0.46 * u)
    const puff = Math.exp(-phase * 6)
    // La résonance brève de chaque impulsion reste audible sur mobile.
    const rasp =
      puff * (Math.sin(tau * phase * 4.5) + 0.6 * Math.sin(tau * phase * 8))
    samples[i] =
      0.115 *
      envelope *
      (rasp + 0.32 * Math.sin(tau * phase) + air * (0.45 + puff))
  }
  return samples
}

let voice = 0
const buffers: AudioBuffer[] = []
let last = -Infinity
export function playProut(ac: AudioContext, quiet = false) {
  const index = voice++ % variants.length
  if (!buffers[index]) {
    const data = makeProut(ac.sampleRate, index)
    const buffer = ac.createBuffer(1, data.length, ac.sampleRate)
    buffer.copyToChannel(data, 0)
    buffers[index] = buffer
  }
  const source = ac.createBufferSource()
  source.buffer = buffers[index]
  const gain = ac.createGain()
  // Atténuer les dépôts quasi simultanés des derniers jours.
  gain.gain.value =
    (quiet ? 0.45 : 1) * (ac.currentTime - last < 0.18 ? 0.55 : 1)
  last = ac.currentTime
  source.connect(gain).connect(ac.destination)
  source.start()
}
