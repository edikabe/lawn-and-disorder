import { required } from './dom'

export type Direction = 'left' | 'right' | 'up' | 'down'

// Les cartes verrouillées conservent leur place dans la grille, mais pas le focus.
export function shopNeighbor(
  panel: HTMLElement,
  current: Element | null,
  direction: Direction,
) {
  const columns = Array.from(panel.querySelectorAll('.branch'), (branch) =>
    Array.from(branch.querySelectorAll<HTMLButtonElement>('.item')),
  )
  const go = required<HTMLButtonElement>('#go', panel)
  const back = required<HTMLButtonElement>('#closeShop', panel)
  const selected =
    current instanceof HTMLButtonElement && panel.contains(current)
      ? current
      : go
  const col = columns.findIndex((column) => column.includes(selected))
  const step = direction === 'left' || direction === 'up' ? -1 : 1
  const horizontal = direction === 'left' || direction === 'right'
  if (col < 0) {
    if (horizontal) return selected
    const available = columns
      .find((column) => column.some((item) => !item.disabled))
      ?.filter((item) => !item.disabled)
    return available?.at(step > 0 ? 0 : -1) ?? (selected === go ? back : go)
  }
  const row = columns[col].indexOf(selected)
  if (!horizontal) {
    for (let i = row + step; columns[col][i]; i += step) {
      if (!columns[col][i].disabled) return columns[col][i]
    }
    return step < 0 ? back : go
  }
  for (let i = col + step; columns[i]; i += step) {
    const column = columns[i]
    for (let offset = 0; offset < Math.max(column.length, row + 1); offset++) {
      const above = column[row - offset],
        below = column[row + offset]
      if (above && !above.disabled) return above
      if (below && !below.disabled) return below
    }
  }
  return selected
}
