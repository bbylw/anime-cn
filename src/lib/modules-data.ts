export interface AnimeModuleInfo {
  id: string;
  name: string;
  kb: number;
  barPercent: number;
  subpath: string;
  symbols: readonly string[];
  description: string;
}

export const ANIME_MODULES: readonly AnimeModuleInfo[] = [
  {
    id: 'timer',
    name: 'Timer',
    kb: 2.75,
    barPercent: 18,
    subpath: 'animejs/timer',
    symbols: ['createTimer'],
    description: '高精度独立计时器与循环调度',
  },
  {
    id: 'animation',
    name: 'Animation',
    kb: 7.28,
    barPercent: 52,
    subpath: 'animejs/animation',
    symbols: ['animate'],
    description: '核心补间引擎与合成模式',
  },
  {
    id: 'timeline',
    name: 'Timeline',
    kb: 2.74,
    barPercent: 20,
    subpath: 'animejs/timeline',
    symbols: ['createTimeline'],
    description: '时间线编排、标签与关键帧同步',
  },
  {
    id: 'scroll',
    name: 'Scroll',
    kb: 4.03,
    barPercent: 30,
    subpath: 'animejs/events',
    symbols: ['onScroll'],
    description: 'ScrollObserver 滚动驱动与阈值调试',
  },
  {
    id: 'svg',
    name: 'SVG',
    kb: 1.1,
    barPercent: 12,
    subpath: 'animejs/svg',
    symbols: ['createDrawable', 'createMotionPath', 'morphTo'],
    description: '线条绘制、运动路径与形状变形',
  },
  {
    id: 'text',
    name: 'Text',
    kb: 4.06,
    barPercent: 28,
    subpath: 'animejs/text',
    symbols: ['splitText', 'scrambleText'],
    description: '响应式文字拆分与字符扰乱解码',
  },
  {
    id: 'draggable',
    name: 'Draggable',
    kb: 5.74,
    barPercent: 40,
    subpath: 'animejs/draggable',
    symbols: ['createDraggable'],
    description: '物理拖拽、抛掷惯性与网格吸附',
  },
  {
    id: 'layout',
    name: 'Layout',
    kb: 5.96,
    barPercent: 42,
    subpath: 'animejs/layout',
    symbols: ['createLayout'],
    description: 'FLIP 自动布局与 display 状态过渡',
  },
  {
    id: 'scope',
    name: 'Scope',
    kb: 0.71,
    barPercent: 8,
    subpath: 'animejs/scope',
    symbols: ['createScope'],
    description: '媒体查询响应式作用域与一键清理',
  },
  {
    id: 'waapi',
    name: 'WAAPI',
    kb: 2.23,
    barPercent: 16,
    subpath: 'animejs/waapi',
    symbols: ['waapi'],
    description: '合成器线程硬件加速与 linear() 转换',
  },
] as const;

export const FULL_BUNDLE_KB = 49.42;

export function calculateSelectedBundleKb(selectedIds: ReadonlySet<string>): number {
  let total = 0;
  for (const mod of ANIME_MODULES) {
    if (selectedIds.has(mod.id)) {
      total += mod.kb;
    }
  }
  return Math.round(total * 100) / 100;
}

export function generateSubpathImports(selectedIds: ReadonlySet<string>): string {
  const lines = ANIME_MODULES.filter((mod) => selectedIds.has(mod.id)).map(
    (mod) => `import { ${mod.symbols.join(', ')} } from '${mod.subpath}';`,
  );

  if (lines.length === 0) {
    return '// 点击上方任意模块，实时计算 Tree-Shaking 体积并生成导入代码';
  }

  return lines.join('\n');
}
