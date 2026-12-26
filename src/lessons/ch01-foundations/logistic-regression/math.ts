import { CodeHighlights, TraceEvent } from '../../../types/course';

export interface BinaryPt {
  x: number;
  y: 0 | 1;
}

// Neutral signal-strength -> detected (0/1) dataset
export const LOGISTIC_DATA: BinaryPt[] = [
  { x: 0.6, y: 0 },
  { x: 1.2, y: 0 },
  { x: 1.8, y: 0 },
  { x: 2.3, y: 0 },
  { x: 2.8, y: 0 },
  { x: 3.1, y: 1 },
  { x: 3.6, y: 1 },
  { x: 4.1, y: 1 },
  { x: 4.7, y: 1 },
  { x: 5.4, y: 1 },
];

export function sigmoid(z: number): number {
  if (z >= 0) {
    const e = Math.exp(-z);
    return 1 / (1 + e);
  }
  const e = Math.exp(z);
  return e / (1 + e);
}

export interface LogisticEval {
  probs: number[];
  bceLoss: number;
  accuracy: number;
  gradW: number;
  gradB: number;
  boundaryX: number | null;
}

export function evaluateLogistic(w: number, b: number): LogisticEval {
  const n = LOGISTIC_DATA.length;
  const eps = 1e-7;
  let lossSum = 0;
  let correct = 0;
  let dW = 0;
  let dB = 0;

  const probs = LOGISTIC_DATA.map((pt) => {
    const p = sigmoid(w * pt.x + b);
    const pSafe = Math.min(1 - eps, Math.max(eps, p));
    lossSum += -(pt.y * Math.log(pSafe) + (1 - pt.y) * Math.log(1 - pSafe));
    const pred = p >= 0.5 ? 1 : 0;
    if (pred === pt.y) correct += 1;
    const err = p - pt.y;
    dW += err * pt.x;
    dB += err;
    return p;
  });

  const boundaryX = Math.abs(w) > 0.05 ? -b / w : null;

  return {
    probs,
    bceLoss: lossSum / n,
    accuracy: correct / n,
    gradW: dW / n,
    gradB: dB / n,
    boundaryX,
  };
}

export function stepLogisticGD(w: number, b: number, lr: number): { nextW: number; nextB: number; evalRes: LogisticEval } {
  const evalRes = evaluateLogistic(w, b);
  const nextW = Math.max(-4, Math.min(5, Math.round((w - lr * evalRes.gradW) * 100) / 100));
  const nextB = Math.max(-10, Math.min(4, Math.round((b - lr * evalRes.gradB) * 100) / 100));
  return { nextW, nextB, evalRes };
}

export function fmt(n: number, digits = 2): string {
  return (Math.abs(n) < 0.0005 ? 0 : n).toFixed(digits);
}

export function fmtSigned(n: number, digits = 2): string {
  const c = Math.abs(n) < 0.0005 ? 0 : n;
  return `${c > 0 ? '+' : ''}${c.toFixed(digits)}`;
}

export function sameLines(lines: number[]): CodeHighlights {
  return { pseudocode: lines, tensorflow: lines, pytorch: lines };
}

export function buildLogisticTrace(): TraceEvent[] {
  return [
    { id: 'lin', label: 'Linear score z = w·x + b', activePart: 'curve', highlights: sameLines([2, 3]) },
    { id: 'sig', label: 'Squash with sigmoid → p', activePart: 'prob', highlights: sameLines([4]) },
    { id: 'loss', label: 'Compute cross-entropy loss', activePart: 'loss', highlights: sameLines([5, 6]) },
    { id: 'grad', label: 'Compute gradients dw, db', activePart: 'grad', highlights: sameLines([7, 8, 9]) },
    { id: 'upd', label: 'Update w and b downhill', activePart: 'update', highlights: sameLines([10, 11]) },
  ];
}
