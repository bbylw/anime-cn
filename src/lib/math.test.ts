import { describe, expect, it } from 'vitest';
import { clamp, lerp, mapRange } from './math';

describe('motion math', () => {
  it('clamps values to the given range', () => {
    expect(clamp(12, 0, 10)).toBe(10);
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(4, 0, 10)).toBe(4);
  });

  it('maps a value from one range to another', () => {
    expect(mapRange(0.5, 0, 1, 0, 100)).toBe(50);
    expect(mapRange(2, 0, 4, -1, 1)).toBe(0);
  });

  it('interpolates between two values', () => {
    expect(lerp(0, 10, 0.25)).toBe(2.5);
    expect(lerp(-10, 10, 0.5)).toBe(0);
  });
});
