import { describe, expect, it } from 'vitest';
import { ANIME_MODULES, calculateSelectedBundleKb, generateSubpathImports } from './modules-data';

describe('modules-data', () => {
  it('calculates exact bundle KB for selected modules', () => {
    const selected = new Set(['animation', 'svg', 'waapi']);
    expect(calculateSelectedBundleKb(selected)).toBe(10.61);
  });

  it('returns 0 KB and helper comment when nothing is selected', () => {
    const empty = new Set<string>();
    expect(calculateSelectedBundleKb(empty)).toBe(0);
    expect(generateSubpathImports(empty)).toContain('点击上方任意模块');
  });

  it('generates valid v5 subpath imports in module order', () => {
    const selected = new Set(['text', 'animation']);
    const code = generateSubpathImports(selected);
    expect(code).toBe(
      [
        "import { animate } from 'animejs/animation';",
        "import { splitText, scrambleText } from 'animejs/text';",
      ].join('\n'),
    );
    expect(ANIME_MODULES).toHaveLength(10);
  });
});
