// Durée en secondes et cadence des petites bouffées au début, au milieu
// et à la fin. Les variantes les plus courtes alternent avec les plus graves.
const variants = [
  [0.29, 48, 73, 28],
  [0.19, 89, 62, 42],
  [0.34, 57, 44, 26],
  [0.22, 53, 85, 47],
  [0.25, 76, 52, 33],
]

export function makeProut(rate: number, index: number) {
  const [duration, start, middle, end] = variants[index % variants.length]
  const samples = new Float32Array(Math.round(rate * duration))
  // Garder le hasard sonore indépendant des mouvements du jeu.
  let seed = 41 + index
  const noise = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 1073741824 - 1
  }
  // Chaque ouverture produit un petit claquement amorti, avec une
  // résonance grave et une seconde plus audible sur haut-parleur de téléphone.
  for (let offset = 0; offset < samples.length; ) {
    const u = offset / samples.length
    const hz =
      u < 0.35
        ? start + ((middle - start) * u) / 0.35
        : middle + ((end - middle) * (u - 0.35)) / 0.65
    const period = (1 + 0.2 * noise()) / hz
    const pitch = (255 + 48 * noise()) * (1 - 0.38 * u)
    const strength = 0.8 + 0.24 * noise()
    const decay = 0.004 + 0.002 * noise()
    for (
      let i = offset;
      i < Math.min(samples.length, offset + 0.024 * rate);
      i++
    ) {
      const t = (i - offset) / rate
      const phase = 2 * Math.PI * pitch * t
      const pop =
        Math.sin(phase) +
        0.42 * Math.sin(phase * 2.7) +
        0.21 * Math.sin(phase * 4.3)
      samples[i] += strength * Math.exp(-t / decay) * pop
    }
    offset += Math.max(1, Math.round(period * rate))
  }
  // Le souffle persiste un instant après les dernières vibrations.
  let air = 0
  const cutoff = 1 - Math.exp((-2 * Math.PI * 950) / rate)
  for (let i = 0; i < samples.length; i++) {
    const u = i / (samples.length - 1)
    air += cutoff * (noise() - air)
    const envelope = Math.min(1, i / (0.004 * rate), (1 - u) * 5)
    const flutter = samples[i] * Math.min(1, (1 - u) * 2.1)
    samples[i] =
      0.18 *
      envelope *
      Math.tanh(1.65 * flutter + air * (0.34 + 0.42 * Math.abs(flutter)))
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
    (quiet ? 0.45 : 1) * (ac.currentTime - last < 0.27 ? 0.55 : 1)
  last = ac.currentTime
  source.connect(gain).connect(ac.destination)
  source.start()
}
