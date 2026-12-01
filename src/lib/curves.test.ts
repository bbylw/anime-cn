import { describe, expect, it } from 'vitest';
import {
  buildCurveSvgPath,
  createEasingFromConfig,
  generateStudioSnippet,
  sampleCurvePoints,
} from './curves';

describe('curves helpers', () => {
  it('samples curve points across [0, 1] including endpoints', () => {
    const { sampleFn } = createEasingFromConfig({
      preset: 'linear',
      bounce: 0.35,
      duration: 900,
    });
    const points = sampleCurvePoints(sampleFn, 40);
    expect(points).toHaveLength(41);
    expect(points[0].x).toBe(0);
    expect(points[0].y).toBeCloseTo(0, 3);
    expect(points[40].x).toBe(1);
    expect(points[40].y).toBeCloseTo(1, 3);
  });

  it('produces valid SVG path data for spring and irregular presets', () => {
    const springCfg = createEasingFromConfig({
      preset: 'spring',
      bounce: 0.45,
      duration: 850,
    });
    const path = buildCurveSvgPath(springCfg.sampleFn, 320, 140);
    expect(path.startsWith('M')).toBe(true);
    expect(path.includes('L')).toBe(true);
    expect(springCfg.effectiveDuration).toBeGreaterThan(250);

    const irregularCfg = createEasingFromConfig({
      preset: 'irregular',
      bounce: 0.3,
      duration: 800,
    });
    const irregularPath = buildCurveSvgPath(irregularCfg.sampleFn, 320, 140);
    expect(irregularPath.startsWith('M')).toBe(true);
  });

  it('generates clean v5 snippets for studio presets', () => {
    const code = generateStudioSnippet({
      preset: 'spring',
      bounce: 0.4,
      duration: 900,
      from: 17,
      jitter: 0.25,
    });
    expect(code).toContain("import { animate, stagger, spring } from 'animejs';");
    expect(code).toContain('bounce: 0.40');
    expect(code).toContain('from: 17');
    expect(code).toContain('jitter: 0.25');
  });
});
