import { describe, expect, it } from 'vitest';
import {
  activeFromProgress,
  DESKTOP_STACK,
  drawingIsWithinLimit,
  hash01,
  hoverEffect,
  nearestIndex,
  progressForIndex,
  serializeDrawing,
  stackPose,
} from './archiveMath';

describe('stackPose', () => {
  it('places the focused file flat, forward and fully visible', () => {
    const pose = stackPose(0);
    expect(pose.x).toBe(0);
    expect(pose.y).toBe(0);
    expect(pose.z).toBe(0);
    expect(pose.rotateY).toBe(0);
    expect(pose.opacity).toBe(1);
  });

  it('is continuous through the focus point', () => {
    const before = stackPose(-0.001);
    const after = stackPose(0.001);
    expect(Math.abs(before.x - after.x)).toBeLessThan(1);
    expect(Math.abs(before.y - after.y)).toBeLessThan(0.3);
    expect(Math.abs(before.rotateY - after.rotateY)).toBeLessThan(0.1);
    expect(Math.abs(before.opacity - after.opacity)).toBeLessThan(0.01);
  });

  it('spreads, turns and recedes monotonically without exceeding the turn limit', () => {
    let previous = stackPose(0);
    for (let d = 0.25; d <= 6; d += 0.25) {
      const pose = stackPose(d);
      expect(pose.x).toBeGreaterThan(previous.x);
      expect(Math.abs(pose.rotateY)).toBeGreaterThan(Math.abs(previous.rotateY));
      expect(pose.z).toBeLessThan(previous.z);
      expect(Math.abs(pose.rotateY)).toBeLessThanOrEqual(DESKTOP_STACK.tilt);
      previous = pose;
    }
  });

  it('fades files far from the focused file on either side', () => {
    expect(stackPose(5).opacity).toBe(0);
    expect(stackPose(-5).opacity).toBe(0);
    expect(stackPose(1).opacity).toBe(1);
  });
});

describe('hoverEffect', () => {
  it('lifts only the hovered file and pushes neighbours apart', () => {
    expect(hoverEffect(2, 2, 1).lift).toBe(1);
    expect(hoverEffect(3, 2, 1).lift).toBe(0);
    expect(hoverEffect(3, 2, 1).part).toBeGreaterThan(0.9);
    expect(hoverEffect(1, 2, 1).part).toBeLessThan(-0.9);
    expect(hoverEffect(2, 2, 1).part).toBe(0);
  });

  it('has no effect when the pointer has left', () => {
    expect(hoverEffect(2, 2, 0)).toEqual({ lift: 0, part: 0 });
  });
});

describe('scroll mapping', () => {
  it('holds the first and last file inside the dead zones', () => {
    expect(activeFromProgress(0.02, 4)).toBe(0);
    expect(activeFromProgress(0.99, 4)).toBe(3);
  });

  it('round-trips an index through progress', () => {
    for (let i = 0; i < 6; i++) expect(activeFromProgress(progressForIndex(i, 6), 6)).toBeCloseTo(i);
  });

  it('snaps to the nearest valid index', () => {
    expect(nearestIndex(1.51, 4)).toBe(2);
    expect(nearestIndex(-3, 4)).toBe(0);
    expect(nearestIndex(9, 4)).toBe(3);
  });
});

describe('hash01', () => {
  it('is deterministic and bounded', () => {
    expect(hash01('note-1')).toBe(hash01('note-1'));
    expect(hash01('note-1')).not.toBe(hash01('note-1', 1));
    const value = hash01('anything');
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThan(1);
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