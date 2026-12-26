import { CodeHighlights, TraceEvent } from '../../../types/course';

export type ActivationId = 'step' | 'sigmoid' | 'tanh' | 'relu' | 'leaky_relu';

export interface ActivationMeta {
  id: ActivationId;
  label: string;
  formula: string;
  range: string;
  yMin: number;
  yMax: number;
  highlightLines: number[];
  note: string;
}

export const ACTIVATIONS: ActivationMeta[] = [
  {
    id: 'step',
    label: 'Step',
    formula: '1 if z ≥ 0 else 0',
    range: '{0, 1}',
    yMin: -0.4,
    yMax: 1.4,
    highlightLines: [2, 3],
    note: 'Sharp switch; zero slope everywhere else.',
  },
  {
    id: 'sigmoid',
    label: 'Sigmoid',
    formula: '1 / (1 + e⁻ᶻ)',
    range: '(0, 1)',
    yMin: -0.2,
    yMax: 1.2,
    highlightLines: [4, 5],
    note: 'Smooth odds curve; slope fades at extremes.',
  },
  {
    id: 'tanh',
    label: 'Tanh',
    formula: 'tanh(z)',
    range: '(−1, 1)',
    yMin: -1.3,
    yMax: 1.3,
    highlightLines: [6, 7],
    note: 'Zero-centered S-curve; stronger middle slope.',
  },
  {
    id: 'relu',
    label: 'ReLU',
    formula: 'max(0, z)',
    range: '[0, ∞)',
    yMin: -1.2,
    yMax: 4.2,
    highlightLines: [8, 9],
    note: 'Fast & simple; slope stays 1 for positive z.',
  },
  {
    id: 'leaky_relu',
    label: 'Leaky ReLU',
    formula: 'z if z > 0 else 0.1z',
    range: '(−∞, ∞)',
    yMin: -1.2,
    yMax: 4.2,
    highlightLines: [10, 11],
    note: 'Keeps a tiny 0.1 slope for negative inputs.',
  },
];

export function evalActivation(id: ActivationId, z: number): { y: number; dy: number } {
  switch (id) {
    case 'step':
      return { y: z >= 0 ? 1 : 0, dy: 0 };
    case 'sigmoid': {
      const s = 1 / (1 + Math.exp(-z));
      return { y: s, dy: s * (1 - s) };
    }
    case 'tanh': {
      const t = Math.tanh(z);
      return { y: t, dy: 1 - t * t };
    }
    case 'relu':
      return { y: z > 0 ? z : 0, dy: z > 0 ? 1 : 0 };
    case 'leaky_relu':
      return { y: z > 0 ? z : 0.1 * z, dy: z > 0 ? 1 : 0.1 };
  }
}

export function fmt(n: number, digits = 2): string {
  return (Math.abs(n) < 0.0005 ? 0 : n).toFixed(digits);
}

export function fmtSigned(n: number, digits = 2): string {
  const clean = Math.abs(n) < 0.0005 ? 0 : n;
  return `${clean > 0 ? '+' : ''}${clean.toFixed(digits)}`;
}

export function sameLines(lines: number[]): CodeHighlights {
  return { pseudocode: lines, tensorflow: lines, pytorch: lines };
}

export function getActivationMeta(id: ActivationId): ActivationMeta {
  return ACTIVATIONS.find((a) => a.id === id) ?? ACTIVATIONS[0];
}

export function buildActivationTrace(id: ActivationId, z: number): TraceEvent {
  const meta = getActivationMeta(id);
  const { y } = evalActivation(id, z);
  return {
    id: `act-${id}`,
    label: `${meta.label}(${fmtSigned(z, 1)}) = ${fmt(y)}`,
    activePart: id,
    highlights: sameLines(meta.highlightLines),
  };
}
