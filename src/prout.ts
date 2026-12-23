/// <reference types="vite/client" />
import recording from '../assets/felix.wav?inline'

// « Farts // pieruja » de YleArkisto. Crédits et licences dans le README
// et les pages autonomes. Découpes exprimées en échantillons mono à 16 kHz.
const boundaries = [0, 5115, 9490, 14687, 18758, 23817]
let voice = 0
let last = -Infinity

// WAV PCM 16 bits à en-tête fixe. Lecture synchrone pour le premier son,
// y compris hors ligne, sans retarder une feinte ou une double dépose.
export function readProuts(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const pcm = new Float32Array((bytes.length - 44) / 2)
  for (let i = 0; i < pcm.length; i++)
    pcm[i] = view.getInt16(44 + 2 * i, true) / 32768
  return boundaries.slice(1).map((end, i) => pcm.subarray(boundaries[i], end))
}

const buffers: AudioBuffer[] = []
export function playProut(ac: AudioContext, quiet = false) {
  if (!buffers.length) {
    const raw = atob(recording.split(',')[1])
    for (const samples of readProuts(
      Uint8Array.from(raw, (c) => c.charCodeAt(0)),
    )) {
      const buffer = ac.createBuffer(1, samples.length, 16000)
      buffer.copyToChannel(samples, 0)
      buffers.push(buffer)
    }
  }
  const source = ac.createBufferSource()
  source.buffer = buffers[voice++ % buffers.length]
  const gain = ac.createGain()
  gain.gain.value =
    0.5 * (quiet ? 0.45 : 1) * (ac.currentTime - last < 0.3 ? 0.55 : 1)
  last = ac.currentTime
  source.connect(gain).connect(ac.destination)
  source.start()
}
