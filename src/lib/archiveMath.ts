export type StackPose = { y: number; z: number; rotateX: number; opacity: number };
export function stackPose(index: number, activeIndex: number, gap = 68, depth = 85): StackPose {
  const distance = index - activeIndex;
  return { y: distance * gap, z: distance === 0 ? 0 : -Math.abs(distance) * depth, rotateX: Math.min(68, 6 + Math.abs(distance) * 18), opacity: Math.abs(distance) > 4 ? 0.05 : 1 - Math.max(0, Math.abs(distance) - 2) * 0.18 };
}
export function serializeDrawing(strokes: unknown): string {
  return JSON.stringify(strokes);
}
export function drawingIsWithinLimit(strokes: unknown, limit = 40_000): boolean {
  return new TextEncoder().encode(serializeDrawing(strokes)).length <= limit;
}
