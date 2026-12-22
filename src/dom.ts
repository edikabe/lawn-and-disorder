// Ces éléments sont requis par les deux pages. Signaler une erreur de
// gabarit dès la sélection plutôt qu’au premier clic.
export function required<T extends HTMLElement = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T {
  const element = root.querySelector<T>(selector)
  if (!element) throw new Error(`Élément manquant ${selector}`)
  return element
}
export function context2D(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D indisponible')
  return context
}
