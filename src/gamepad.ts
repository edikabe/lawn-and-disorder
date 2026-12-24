// The standard Gamepad layout uses *positions*, irrespective of the printed labels.
type Pad = Pick<Gamepad, 'id' | 'index' | 'mapping' | 'connected' | 'axes'> & {
  buttons: readonly Pick<GamepadButton, 'pressed'>[]
}

// Keep browser-supplied names out of the UI. A USB product ID is often the
// only way to distinguish Sony controllers named simply “Wireless Controller”.
const profiles = {
  dualsense: { layout: 'sony', name: 'DualSense' },
  edge: { layout: 'sony', name: 'DualSense Edge' },
  dualshock: { layout: 'sony', name: 'DualShock 4' },
  sony: { layout: 'sony', name: 'PlayStation' },
  xbox: { layout: 'xbox', name: 'Xbox' },
  pro: { layout: 'nintendo', name: 'Switch Pro' },
  nintendo: { layout: 'nintendo', name: 'Nintendo' },
  joycon: { layout: 'nintendo', name: 'Joy-Con' },
  standard: { layout: 'standard', name: 'Manette' },
} as const
export type Controller = (typeof profiles)[keyof typeof profiles]

export function controllerProfile(id: string): Controller {
  if (/dual[ -]?sense.*edge|054c.*0df2/i.test(id)) return profiles.edge
  if (/dual[ -]?sense|054c.*0ce6|playstation 5|\bps5\b/i.test(id))
    return profiles.dualsense
  if (/dual[ -]?shock ?4|054c.*(05c4|09cc)|playstation 4|\bps4\b/i.test(id))
    return profiles.dualshock
  if (/054c|dual[ -]?shock|playstation|sony/i.test(id)) return profiles.sony
  if (/joy[ -]?con|057e.*200[67e]/i.test(id)) return profiles.joycon
  if (/switch pro|057e.*2009/i.test(id)) return profiles.pro
  if (/057e|nintendo/i.test(id)) return profiles.nintendo
  if (/045e|xbox|xinput|microsoft/i.test(id)) return profiles.xbox
  return profiles.standard
}

// A radial dead zone preserves direction and allows slow walking just outside it.
function stick(x = 0, y = 0) {
  const radius = Math.hypot(x, y)
  const dead = 0.18
  if (radius <= dead) return { x: 0, y: 0 }
  const scale = (Math.min(radius, 1) - dead) / ((1 - dead) * radius)
  return { x: x * scale, y: y * scale }
}

function sample(pad: Pad) {
  const down = (i: number) => pad.buttons[i]?.pressed ?? false
  const dx = Number(down(15)) - Number(down(14))
  const dy = Number(down(13)) - Number(down(12))
  const move = dx || dy ? stick(dx, dy) : stick(pad.axes[0], pad.axes[1])
  // Copy button values: browsers can mutate the Gamepad object between frames.
  const buttons = pad.buttons.map((button) => button.pressed)
  const active = buttons.some(Boolean) || !!(move.x || move.y)
  return { pad, move, buttons, active }
}

export function gamepadReader() {
  let previous: ReturnType<typeof sample> | undefined
  let profile: Controller = profiles.standard
  let navigating = false
  return (devices: readonly (Pad | null)[]) => {
    const candidates = devices.flatMap((pad) =>
      pad?.connected && pad.mapping === 'standard' ? [sample(pad)] : [],
    )
    const current = candidates.find(
      ({ pad }) =>
        pad.index === previous?.pad.index && pad.id === previous.pad.id,
    )
    if (previous && !current) {
      previous = undefined
      navigating = false
      return { disconnected: true } as const
    }
    // A browser can expose an already paired pad before the first button press.
    const next = current?.active
      ? current
      : (candidates.find((pad) => pad.active) ?? current ?? candidates[0])
    if (!next) return null
    if (current !== next) {
      profile = controllerProfile(next.pad.id)
      navigating = false
    }
    const before = current === next ? previous?.buttons : undefined
    const { move, buttons } = next
    const tapped = (i: number) => !!buttons[i] && !before?.[i]
    const axis = Math.abs(move.y) >= Math.abs(move.x) ? move.y : move.x
    // One menu step per tilt, with hysteresis so noise cannot move the selection.
    const navigation =
      !navigating && Math.abs(axis) > 0.55 ? Math.sign(axis) : 0
    if (navigation) navigating = true
    if (Math.abs(axis) < 0.3) navigating = false
    previous = next
    return {
      disconnected: false,
      profile,
      active: next.active,
      changed: current !== next,
      move,
      navigation,
      accept: tapped(0),
      back: tapped(1),
      bone: tapped(2),
      pause: tapped(9),
    } as const
  }
}

// Embedded or insecure pages can deny this API. Other inputs must still work.
export function browserGamepads() {
  try {
    return navigator.getGamepads?.() ?? []
  } catch {
    return []
  }
}

export function padLabels(controller: Controller) {
  switch (controller.layout) {
    case 'sony':
      return { accept: '✕', back: '○', bone: '□', pause: 'Options' }
    case 'nintendo':
      return { accept: 'B', back: 'A', bone: 'Y', pause: '+' }
    default:
      return { accept: 'A', back: 'B', bone: 'X', pause: 'Menu' }
  }
}
