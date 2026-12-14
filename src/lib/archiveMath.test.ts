import { describe, expect, it } from 'vitest';
import { drawingIsWithinLimit, serializeDrawing, stackPose } from './archiveMath';

describe('stack pose', () => {
  it('places the active file flat and visible', () => {
    expect(stackPose(2, 2)).toEqual({ y: 0, z: 0, rotateX: 6, opacity: 1 });
  });
  it('pushes and fades files with distance', () => {
    expect(stackPose(4, 2)).toEqual({ y: 136, z: -170, rotateX: 42, opacity: 1 });
    expect(stackPose(8, 2).opacity).toBe(0.05);
  });
});
describe('drawing serialization', () => {
  it('stores paths as compact JSON within the payload bound', () => {
    const paths = [{ color: '#0E0E10', width: 3, points: [[1, 2], [3, 4]] }];
    expect(serializeDrawing(paths)).toContain('"points"');
    expect(drawingIsWithinLimit(paths)).toBe(true);
    expect(drawingIsWithinLimit('x'.repeat(40_001))).toBe(false);
  });
});
