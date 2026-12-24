import type { Controller } from './gamepad'

// Tracés vectoriels indépendants des glyphes disponibles dans la police du jeu.
const marks = {
  Croix: 'M12 12 28 28M28 12 12 28',
  Rond: 'M30 20a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  Carré: 'M11 11H29V29H11Z',
  A: 'M12 29 20 11 28 29M15 23H25',
  B: 'M14 11H21Q26 11 26 15.5T21 20H14V11M14 20H22Q27 20 27 24.5T22 29H14Z',
  X: 'M13 11 27 29M27 11 13 29',
  Y: 'M12 11 20 21 28 11M20 21V29',
  Options: 'M12 14H28M12 20H28M12 26H28',
  Plus: 'M11 20H29M20 11V29',
}
function cap(label: string, mark: string) {
  return `<svg class="pad-key" viewBox="0 0 40 40" role="img" aria-label="${label}" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20.5" r="19.5" fill="#101121"/><circle cx="20" cy="19" r="17.5" fill="#282938" stroke="#f2f3ff" stroke-width="2"/><path d="M7 12Q20 -5 33 12Q20 5 7 12" fill="#ffffff26"/><g transform="translate(0 -1)">${mark}</g></svg>`
}
function key(name: keyof typeof marks, color = '#fff', label: string = name) {
  return cap(
    label,
    `<path d="${marks[name]}" stroke="${color}" stroke-width="3.8"/>`,
  )
}
function position(name: string, x: number, y: number) {
  return cap(
    `Bouton ${name}`,
    `<path d="M20 11v0M11 20v0M29 20v0M20 29v0" stroke="#818396" stroke-width="7"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ffdf62"/>`,
  )
}
function buttons(south: string, east: string, west: string, pause: string) {
  return {
    accept: south,
    squeak: south,
    back: east,
    tumble: east,
    bone: west,
    pause,
  }
}
const icons = {
  sony: buttons(
    key('Croix', '#78c4ff'),
    key('Rond', '#ff787c'),
    key('Carré', '#ff9edb'),
    key('Options'),
  ),
  xbox: buttons(
    key('A', '#9bea51'),
    key('B', '#ff7569'),
    key('X', '#67c9ff'),
    key('Options', '#fff', 'Menu'),
  ),
  nintendo: buttons(key('B'), key('A'), key('Y'), key('Plus')),
  standard: buttons(
    position('du bas', 20, 29),
    position('de droite', 29, 20),
    position('de gauche', 11, 20),
    key('Options', '#fff', 'Menu'),
  ),
}
export function padIcons(controller: Controller) {
  return icons[controller.layout]
}
