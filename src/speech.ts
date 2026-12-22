import type { Point } from './model'

// Les coordonnées sont celles du canevas. On protège aussi les indicateurs
// qui dépassent des sprites (flèches des chiens, mouches, alerte des chats).
export function bubblePosition(
  walter: Point,
  width: number,
  actors: Point[],
  objects: Point[],
) {
  const x = Math.max(5, Math.min(475 - width, Math.round(walter.x - width / 2)))
  const y = Math.round(walter.y) - 87
  if (y < 56) return null
  const intersects = (p: Point, halfWidth: number, height: number) =>
    p.x + halfWidth >= x &&
    p.x - halfWidth <= x + width &&
    p.y + 14 >= y &&
    p.y - height <= y + 27
  if (
    actors.some((a) => a !== walter && intersects(a, 43, 65)) ||
    objects.some((p) => intersects(p, 26, 52))
  )
    return null
  return { x, y }
}
