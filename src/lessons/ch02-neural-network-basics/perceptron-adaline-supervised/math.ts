import { CodeHighlights, TraceEvent } from '../../../types/course';

export type NeuronModel = 'perceptron' | 'adaline';

export interface SamplePoint {
  id: string;
  label: string;
  x1: number;
  x2: number;
  target: 1 | -1;
}

export const AND_DATASET: SamplePoint[] = [
  { id: 's0', label: 'A (-1, -1)', x1: -1, x2: -1, target: -1 },
  { id: 's1', label: 'B (-1, +1)', x1: -1, x2: 1, target: -1 },
  { id: 's2', label: 'C (+1, -1)', x1: 1, x2: -1, target: -1 },
  { id: 's3', label: 'D (+1, +1)', x1: 1, x2: 1, target: 1 },
];

export interface PerceptronParams {
  model: NeuronModel;
  x1: number;
  x2: number;
  w1: number;
  w2: number;
  b: number;
  target: 1 | -1;
  lr: number;
  sampleIndex: number;
}

export interface CalcResult {
  z: number;
  yHat: 1 | -1;
  error: number;
  loss: number;
  delta: number;
  nextW1: number;
  nextW2: number;
  nextB: number;
  dw1: number;
  dw2: number;
  db: number;
  datasetAccuracy: number;
  datasetMse: number;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function computeStep(p: PerceptronParams): CalcResult {
  const z = p.w1 * p.x1 + p.w2 * p.x2 + p.b;
  const yHat: 1 | -1 = z >= 0 ? 1 : -1;
  const error = p.model === 'perceptron' ? p.target - yHat : p.target - z;
  const loss = p.model === 'perceptron' ? Math.abs(error) / 2 : 0.5 * error * error;
  const delta = error;

  const dw1 = p.lr * delta * p.x1;
  const dw2 = p.lr * delta * p.x2;
  const db = p.lr * delta;

  const nextW1 = clamp(round2(p.w1 + dw1), -3, 3);
  const nextW2 = clamp(round2(p.w2 + dw2), -3, 3);
  const nextB = clamp(round2(p.b + db), -3, 3);

  let correct = 0;
  let sumSq = 0;
  for (const pt of AND_DATASET) {
    const pz = p.w1 * pt.x1 + p.w2 * pt.x2 + p.b;
    const py: 1 | -1 = pz >= 0 ? 1 : -1;
    if (py === pt.target) correct += 1;
    const pe = pt.target - pz;
    sumSq += 0.5 * pe * pe;
  }

  return {
    z,
    yHat,
    error,
    loss,
    delta,
    nextW1,
    nextW2,
    nextB,
    dw1,
    dw2,
    db,
    datasetAccuracy: correct / AND_DATASET.length,
    datasetMse: sumSq / AND_DATASET.length,
  };
}

export function fmt(n: number, digits = 2): string {
  const fixed = Math.abs(n) < 0.0005 ? 0 : n;
  return fixed.toFixed(digits);
}

export function fmtSigned(n: number, digits = 2): string {
  const fixed = Math.abs(n) < 0.0005 ? 0 : n;
  const sign = fixed > 0 ? '+' : '';
  return `${sign}${fixed.toFixed(digits)}`;
}

// Shared exact line mapping across Pseudocode, TensorFlow, and PyTorch
export function sameLines(lines: number[]): CodeHighlights {
  return {
    pseudocode: lines,
    tensorflow: lines,
    pytorch: lines,
  };
}

export function buildUpdateTrace(model: NeuronModel): TraceEvent[] {
  const errorLines = model === 'perceptron' ? [6, 7, 8, 9] : [10, 11, 12, 13];
  return [
    {
      id: 'inputs',
      label: 'Read x, w, b',
      activePart: 'inputs',
      highlights: sameLines([2, 3]),
    },
    {
      id: 'sum',
      label: 'Compute z = w·x + b',
      activePart: 'sum',
      highlights: sameLines([4]),
    },
    {
      id: 'predict',
      label: 'Apply step → ŷ',
      activePart: 'predict',
      highlights: sameLines([5]),
    },
    {
      id: 'error',
      label: model === 'perceptron' ? 'Error = t − ŷ' : 'Error = t − z',
      activePart: 'error',
      highlights: sameLines(errorLines),
    },
    {
      id: 'update',
      label: 'Update w₁, w₂, b',
      activePart: 'weights',
      highlights: sameLines([14, 15, 16]),
    },
  ];
}

// Computes the line segment endpoints of w1*x1 + w2*x2 + b = 0 inside [-lim, lim]^2
export function getBoundarySegment(
  w1: number,
  w2: number,
  b: number,
  lim = 1.6
): { x1: number; y1: number; x2: number; y2: number } | null {
  const eps = 1e-4;
  if (Math.abs(w1) < eps && Math.abs(w2) < eps) return null;

  const points: Array<{ x: number; y: number }> = [];

  if (Math.abs(w2) >= eps) {
    for (const x of [-lim, lim]) {
      const y = (-w1 * x - b) / w2;
      if (y >= -lim - eps && y <= lim + eps) {
        points.push({ x, y: clamp(y, -lim, lim) });
      }
    }
  }

  if (Math.abs(w1) >= eps) {
    for (const y of [-lim, lim]) {
      const x = (-w2 * y - b) / w1;
      if (x >= -lim - eps && x <= lim + eps) {
        if (!points.some((pt) => Math.hypot(pt.x - x, pt.y - y) < 0.02)) {
          points.push({ x: clamp(x, -lim, lim), y });
        }
      }
    }
  }

  if (points.length < 2) return null;
  return { x1: points[0].x, y1: points[0].y, x2: points[1].x, y2: points[1].y };
}
