// Distances use logical canvas pixels. All gameplay clocks use seconds.
export interface Point {
  x: number
  y: number
}
export interface Actor extends Point {
  f: number
  moving?: boolean
}
export interface Walter extends Actor {
  vx: number
  vy: number
}
export type Palette = Record<string, string>
export type CatMove =
  'normal' | 'fake' | 'stealth' | 'sprint' | 'double' | 'second' | 'leaving'
export interface Cat extends Actor {
  name: string
  palette: Palette
  target: Actor
  move: CatMove
  next: number
  depart: number
  speed: number
  passAt: number
  approach: number
  sprinting: boolean
  squat: boolean
  fakeUntil: number
}
export interface Pile extends Point {
  side?: number
  source: string
  born: number
  ready: number
  forgotten?: boolean
  kind?: 'gold'
}
export interface Dog extends Actor {
  dugAt?: number
  snack?: Pile
  name: string
  target?: Pile | null
}
export interface Robot extends Actor {
  waypoint: Point
  target?: Pile | null
  charge: number
  pulse: number
}
export type RewardKind =
  'gold' | 'coffee' | 'steak' | 'seeds' | 'gem' | 'magnet'
export type Reward =
  | (Pile & { kind: 'gold'; expires: number })
  | (Point & {
      kind: Exclude<RewardKind, 'gold'>
      expires: number
      ready: number
    })
export interface Trial {
  day: number
  plus: boolean
  bank: number
  levels: number[]
  seed: number
  catMove?: CatMove | 'auto'
  reward?: RewardKind | 'off' | 'auto'
}
