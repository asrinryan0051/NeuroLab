import { CodeHighlights, TraceEvent } from '../../../types/course';

export const MAT_A: [[number, number], [number, number]] = [
  [1.2, -0.5],
  [0.4, 1.0],
];

export const TARGET_W = 1.5;

export function computeMatVec(x1: number, x2: number): { y1: number; y2: number; dot: number } {
  const y1 = MAT_A[0][0] * x1 + MAT_A[0][1] * x2;
  const y2 = MAT_A[1][0] * x1 + MAT_A[1][1] * x2;
  const dot = x1 * 1.2 + x2 * 0.8;
  return { y1, y2, dot };
}

export function lossAt(w: number): number {
  return (w - TARGET_W) * (w - TARGET_W);
}

export function gradAt(w: number): number {
  return 2 * (w - TARGET_W);
}

export function stepGradient(w: number, lr: number): { grad: number; nextW: number; nextLoss: number } {
  const grad = gradAt(w);
  const nextW = Math.max(-1.5, Math.min(4.2, Math.round((w - lr * grad) * 100) / 100));
  return { grad, nextW, nextLoss: lossAt(nextW) };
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

export function buildGradTrace(): TraceEvent[] {
  return [
    { id: 'loss', label: 'Measure L(w) = (w − 1.5)²', activePart: 'loss', highlights: sameLines([8]) },
    { id: 'grad', label: 'Compute slope dL/dw = 2(w − 1.5)', activePart: 'grad', highlights: sameLines([9, 10]) },
    { id: 'step', label: 'Update w ← w − lr · dL/dw', activePart: 'update', highlights: sameLines([11, 12]) },
  ];
}
