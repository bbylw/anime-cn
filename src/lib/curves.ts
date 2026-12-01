import { cubicBezier, eases, irregular, linear, spring, steps } from 'animejs';
import type { EasingFunction } from 'animejs';

export type EasingPresetId =
  | 'spring'
  | 'elastic'
  | 'back'
  | 'irregular'
  | 'steps'
  | 'bezier'
  | 'linear';

export type StaggerOrigin = 'center' | 'first' | 'last' | 'random';

export interface EasingPresetMeta {
  id: EasingPresetId;
  label: string;
  badge: string;
  description: string;
  hasSpringControls?: boolean;
}

export interface StudioConfig {
  preset: EasingPresetId;
  bounce: number;
  duration: number;
  from: StaggerOrigin | number;
  jitter: number;
}

export interface CurvePoint {
  x: number;
  y: number;
}

export const EASING_PRESETS: readonly EasingPresetMeta[] = [
  {
    id: 'spring',
    label: 'Spring',
    badge: 'PHYSICS',
    description: '基于物理模型的弹性阻尼，支持实时 bounce 与 stretch(duration)',
    hasSpringControls: true,
  },
  {
    id: 'elastic',
    label: 'outElastic',
    badge: 'OVERSHOOT',
    description: '指数衰减正弦回弹 eases.outElastic(1.15, 0.42)',
  },
  {
    id: 'back',
    label: 'outBack',
    badge: 'ANTICIPATE',
    description: '过冲回拉曲线 eases.outBack(1.7)',
  },
  {
    id: 'irregular',
    label: 'Irregular',
    badge: 'V5 SEEDED',
    description: 'v5 随机步进曲线 irregular(10, 1, 42)，可复现随机序列',
  },
  {
    id: 'steps',
    label: 'Steps(8)',
    badge: 'DISCRETE',
    description: '离散阶梯采样 steps(8)',
  },
  {
    id: 'bezier',
    label: 'CubicBezier',
    badge: 'CUSTOM',
    description: '自定义三次贝塞尔 cubicBezier(0.16, 1, 0.3, 1)',
  },
  {
    id: 'linear',
    label: 'Linear()',
    badge: 'KEYED',
    description: "多段线性插值 linear(0, '0.28 32%', '0.88 68%', 1)",
  },
] as const;

export function createEasingFromConfig(
  config: Pick<StudioConfig, 'preset' | 'bounce' | 'duration'>,
): {
  ease: EasingFunction;
  effectiveDuration: number;
  sampleFn: (t: number) => number;
} {
  switch (config.preset) {
    case 'spring': {
      const sp = spring({ bounce: config.bounce, duration: config.duration });
      const sampleFn = sp.ease;
      return {
        ease: sp as unknown as EasingFunction,
        effectiveDuration: Math.max(250, Math.round(sp.settlingDuration || config.duration)),
        sampleFn,
      };
    }
    case 'elastic': {
      const fn = eases.outElastic(1.15, 0.42);
      return { ease: fn, effectiveDuration: config.duration, sampleFn: fn };
    }
    case 'back': {
      const fn = eases.outBack(1.7);
      return { ease: fn, effectiveDuration: config.duration, sampleFn: fn };
    }
    case 'irregular': {
      const fn = irregular(10, 1, 42);
      return { ease: fn, effectiveDuration: config.duration, sampleFn: fn };
    }
    case 'steps': {
      const fn = steps(8);
      return { ease: fn, effectiveDuration: config.duration, sampleFn: fn };
    }
    case 'bezier': {
      const fn = cubicBezier(0.16, 1, 0.3, 1);
      return { ease: fn, effectiveDuration: config.duration, sampleFn: fn };
    }
    case 'linear': {
      const fn = linear(0, '0.28 32%', '0.88 68%', 1);
      return { ease: fn, effectiveDuration: config.duration, sampleFn: fn };
    }
  }
}

export function sampleCurvePoints(fn: (t: number) => number, samples = 80): CurvePoint[] {
  const count = Math.max(2, samples);
  const points: CurvePoint[] = [];

  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const raw = fn(t);
    const y = Number.isFinite(raw) ? raw : t;
    points.push({ x: t, y });
  }

  return points;
}

export function mapCurveYToSvg(
  value: number,
  height: number,
  padY: number,
  minY = -0.35,
  maxY = 1.35,
): number {
  const usable = Math.max(1, height - padY * 2);
  const normalized = (value - minY) / (maxY - minY);
  return height - padY - normalized * usable;
}

export function buildCurveSvgPath(
  fn: (t: number) => number,
  width: number,
  height: number,
  padX = 12,
  padY = 18,
  samples = 80,
): string {
  const pts = sampleCurvePoints(fn, samples);
  const usableW = Math.max(1, width - padX * 2);

  return pts
    .map((pt, index) => {
      const sx = (padX + pt.x * usableW).toFixed(2);
      const sy = mapCurveYToSvg(pt.y, height, padY).toFixed(2);
      return `${index === 0 ? 'M' : 'L'}${sx},${sy}`;
    })
    .join(' ');
}

export function generateStudioSnippet(config: StudioConfig): string {
  const fromLiteral = typeof config.from === 'number' ? String(config.from) : `'${config.from}'`;
  const staggerOptions =
    config.jitter > 0
      ? `{ grid: [7, 5], from: ${fromLiteral}, jitter: ${config.jitter.toFixed(2)}, seed: 7 }`
      : `{ grid: [7, 5], from: ${fromLiteral} }`;

  let importLine = "import { animate, stagger } from 'animejs';";
  let easeLine = `  ease: 'out(4)',`;

  switch (config.preset) {
    case 'spring':
      importLine = "import { animate, stagger, spring } from 'animejs';";
      easeLine = `  ease: spring({ bounce: ${config.bounce.toFixed(2)}, duration: ${config.duration} }),`;
      break;
    case 'elastic':
      importLine = "import { animate, stagger, eases } from 'animejs';";
      easeLine = `  ease: eases.outElastic(1.15, 0.42),\n  duration: ${config.duration},`;
      break;
    case 'back':
      importLine = "import { animate, stagger, eases } from 'animejs';";
      easeLine = `  ease: eases.outBack(1.7),\n  duration: ${config.duration},`;
      break;
    case 'irregular':
      importLine = "import { animate, stagger, irregular } from 'animejs';";
      easeLine = `  ease: irregular(10, 1, 42),\n  duration: ${config.duration},`;
      break;
    case 'steps':
      importLine = "import { animate, stagger, steps } from 'animejs';";
      easeLine = `  ease: steps(8),\n  duration: ${config.duration},`;
      break;
    case 'bezier':
      importLine = "import { animate, stagger, cubicBezier } from 'animejs';";
      easeLine = `  ease: cubicBezier(0.16, 1, 0.3, 1),\n  duration: ${config.duration},`;
      break;
    case 'linear':
      importLine = "import { animate, stagger, linear } from 'animejs';";
      easeLine = `  ease: linear(0, '0.28 32%', '0.88 68%', 1),\n  duration: ${config.duration},`;
      break;
  }

  return `${importLine}

animate('.studio-cell', {
  scale: [0.42, 1],
  rotate: [-22, 0],
${easeLine}
  delay: stagger(36, ${staggerOptions}),
});`;
}
