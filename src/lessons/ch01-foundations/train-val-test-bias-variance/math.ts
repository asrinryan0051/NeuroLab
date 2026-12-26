import { CodeHighlights, TraceEvent } from '../../../types/course';

export type SplitRole = 'train' | 'val' | 'test';

export interface DataPt {
  x: number;
  y: number;
  role: SplitRole;
}

// 14 deterministic points sampled along a gentle smooth S-wave + realistic noise
export const RAW_POINTS: Array<{ x: number; y: number }> = [
  { x: -1.0, y: 0.12 },
  { x: -0.84, y: 0.62 },
  { x: -0.69, y: 0.78 },
  { x: -0.54, y: 0.96 },
  { x: -0.38, y: 0.74 },
  { x: -0.23, y: 0.34 },
  { x: -0.08, y: 0.06 },
  { x: 0.08, y: -0.24 },
  { x: 0.23, y: -0.58 },
  { x: 0.38, y: -0.86 },
  { x: 0.54, y: -0.62 },
  { x: 0.69, y: -0.44 },
  { x: 0.84, y: 0.14 },
  { x: 1.0, y: 0.52 },
];

// Deterministic indices placed near wave peaks/valleys so bias-variance shows a real U-curve
const VAL_INDICES = new Set([2, 8, 12]);
const TEST_INDICES = new Set([4, 9, 13]);

export const SPLIT_DATA: DataPt[] = RAW_POINTS.map((p, idx) => ({
  ...p,
  role: VAL_INDICES.has(idx) ? 'val' : TEST_INDICES.has(idx) ? 'test' : 'train',
}));

export const FIT_DEGREES = [1, 3, 5, 7] as const;
export type FitDegree = (typeof FIT_DEGREES)[number];

function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const diag = M[col][col] || 1e-8;
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

// Fits polynomial of given degree to train points only (tiny ridge stabilizes degree 7)
export function fitPoly(degree: number, trainPts: DataPt[]): number[] {
  const m = degree + 1;
  const ridge = degree >= 7 ? 1e-5 : 1e-7;
  const A = Array.from({ length: m }, () => Array(m).fill(0));
  const b = Array(m).fill(0);

  for (const pt of trainPts) {
    for (let i = 0; i < m; i++) {
      const xi = Math.pow(pt.x, i);
      b[i] += xi * pt.y;
      for (let j = 0; j < m; j++) {
        A[i][j] += xi * Math.pow(pt.x, j);
      }
    }
  }
  for (let i = 0; i < m; i++) A[i][i] += ridge;
  return solveLinearSystem(A, b);
}

export function evalPoly(coeffs: number[], x: number): number {
  let sum = 0;
  for (let i = 0; i < coeffs.length; i++) sum += coeffs[i] * Math.pow(x, i);
  return sum;
}

export function mse(coeffs: number[], pts: DataPt[]): number {
  if (pts.length === 0) return 0;
  const total = pts.reduce((acc, pt) => {
    const err = evalPoly(coeffs, pt.x) - pt.y;
    return acc + err * err;
  }, 0);
  return total / pts.length;
}

export interface FitReport {
  coeffs: number[];
  trainMse: number;
  valMse: number;
  testMse: number;
  diagnosis: 'Underfit (high bias)' | 'Balanced' | 'Overfit (high variance)';
  diagnosisShort: 'Underfit' | 'Balanced' | 'Overfit';
}

export function evaluateDegree(degree: FitDegree): FitReport {
  const trainPts = SPLIT_DATA.filter((p) => p.role === 'train');
  const valPts = SPLIT_DATA.filter((p) => p.role === 'val');
  const testPts = SPLIT_DATA.filter((p) => p.role === 'test');

  const coeffs = fitPoly(degree, trainPts);
  const trainMse = mse(coeffs, trainPts);
  const valMse = mse(coeffs, valPts);
  const testMse = mse(coeffs, testPts);

  let diagnosis: FitReport['diagnosis'] = 'Balanced';
  let diagnosisShort: FitReport['diagnosisShort'] = 'Balanced';
  if (degree <= 1) {
    diagnosis = 'Underfit (high bias)';
    diagnosisShort = 'Underfit';
  } else if (degree >= 7) {
    diagnosis = 'Overfit (high variance)';
    diagnosisShort = 'Overfit';
  }

  return { coeffs, trainMse, valMse, testMse, diagnosis, diagnosisShort };
}

export function fmt(n: number, digits = 3): string {
  return (Math.abs(n) < 0.0005 ? 0 : n).toFixed(digits);
}

export function sameLines(lines: number[]): CodeHighlights {
  return { pseudocode: lines, tensorflow: lines, pytorch: lines };
}

export function buildDegreeTrace(degree: FitDegree): TraceEvent {
  const lines = degree === 1 ? [5, 8, 9] : degree === 3 ? [5, 6, 7] : [5, 10, 11];
  return {
    id: `deg-${degree}`,
    label: `Fit degree ${degree}`,
    activePart: `deg-${degree}`,
    highlights: sameLines(lines),
  };
}
