export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export type StackPose = { x: number; y: number; z: number; rotateY: number; opacity: number; shade: number };

export type StackTuning = {
  /** Horizontal pitch between files, in px. */
  gap: number;
  /** How far the stack recedes into the screen, in px. */
  depth: number;
  /** Turn of files away from focus, in degrees. */
  tilt: number;
  /** How far neighbours part around a hovered file, in px. */
  part: number;
  /** How much a hovered file turns toward the viewer. */
  hoverFlatten: number;
  /** Extra forward travel of a hovered file, in px. */
  hoverZ: number;
};

export const DESKTOP_STACK: StackTuning = { gap: 332, depth: 120, tilt: 34, part: 34, hoverFlatten: 0.7, hoverZ: 46 };
export const MOBILE_STACK: StackTuning = { gap: 280, depth: 88, tilt: 28, part: 26, hoverFlatten: 0.65, hoverZ: 34 };

/**
 * Pose of a file that sits `distance` places from the focused one.
 * Every term is smooth through distance 0, so a fractional scroll position never produces a kink.
 */
export function stackPose(distance: number, tuning: StackTuning = DESKTOP_STACK): StackPose {
  const a = Math.abs(distance);
  const travel = 1 - Math.exp(-a * 1.05);
  return {
    x: distance * tuning.gap,
    y: 0,
    z: 0 - tuning.depth * (a / (1 + 0.18 * a)),
    rotateY: distance === 0 ? 0 : -Math.sign(distance) * tuning.tilt * travel,
    opacity: 1 - smoothstep(1.8, 3.8, a),
    shade: 0.35 * travel,
  };
}

/** Hover influence on file `index` while the pointer rests on `hoverPos` (a float so it can glide between files). */
export function hoverEffect(index: number, hoverPos: number, amount: number): { lift: number; part: number } {
  const offset = index - hoverPos;
  return {
    lift: amount * Math.max(0, 1 - Math.abs(offset)) ** 2,
    part: amount * Math.tanh(offset * 1.6),
  };
}

export const SCROLL_DEADZONE = 0.06;

/** Scroll progress (0..1 across the pinned section) to a float file index. */
export function activeFromProgress(progress: number, count: number, deadzone = SCROLL_DEADZONE): number {
  if (count < 2) return 0;
  return clamp((progress - deadzone) / (1 - deadzone * 2), 0, 1) * (count - 1);
}

/** Inverse of `activeFromProgress`, used to scroll a given file into focus. */
export function progressForIndex(index: number, count: number, deadzone = SCROLL_DEADZONE): number {
  if (count < 2) return 0;
  return deadzone + (clamp(index, 0, count - 1) / (count - 1)) * (1 - deadzone * 2);
}

export const nearestIndex = (active: number, count: number): number => clamp(Math.round(active), 0, Math.max(0, count - 1));

export function serializeDrawing(strokes: unknown): string {
  return JSON.stringify(strokes);
}

export function drawingBytes(strokes: unknown): number {
  return new TextEncoder().encode(serializeDrawing(strokes)).length;
}

export function drawingIsWithinLimit(strokes: unknown, limit = 40_000): boolean {
  return drawingBytes(strokes) <= limit;
}

/** Small, stable string hash so layout that looks random stays identical between renders and reloads. */
export function hash01(seed: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10_000) / 10_000;
}