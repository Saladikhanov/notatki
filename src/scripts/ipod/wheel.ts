// Click wheel maths. Pure functions, no DOM.

export const STEP_DEGREES = 30; // one step per 30 degrees of turn (about 12 per full turn)
export const WHEEL_DELTA_PER_STEP = 100; // one step per 100 units of wheel delta

// Angle of a point around a centre, in degrees. Screen coordinates (y points down),
// so a clockwise turn increases the angle.
export function angleOf(cx: number, cy: number, x: number, y: number): number {
  return (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
}

// Signed change between two angles, wrapped into (-180, 180].
export function angleDelta(prev: number, next: number): number {
  let d = (next - prev) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

export interface Accumulated {
  rest: number; // leftover, carried to the next move
  steps: number; // whole steps, signed
}

// Adds a move to the leftover and returns whole steps. Partial turns carry over.
export function accumulate(rest: number, delta: number, unit: number): Accumulated {
  const total = rest + delta;
  const steps = Math.trunc(total / unit);
  return { rest: total - steps * unit, steps };
}
