import { CodeHighlights, TraceEvent } from '../../../types/course';

export type TensorRank = 0 | 1 | 2 | 3;
export type TensorOp = 'none' | 'scale' | 'transpose' | 'reshape' | 'sum0';

export const BASE_SCALAR = 7;
export const BASE_VEC = [2, 5, 1, 4];
export const BASE_MAT = [
  [1, 2, 3],
  [4, 5, 6],
];
export const BASE_3D = [
  [
    [1, 2, 3],
    [4, 5, 6],
  ],
  [
    [2, 1, 0],
    [3, 5, 2],
  ],
];

export interface TensorSnapshot {
  rank: TensorRank;
  shape: number[];
  size: number;
  sum: number;
  values: number[];
  rows: number;
  cols: number;
  depth: number;
  opLabel: string;
  formula: string;
}

export function computeTensorSnapshot(rank: TensorRank, op: TensorOp, scale: number): TensorSnapshot {
  const s = (v: number) => Math.round(v * (op === 'scale' ? scale : 1) * 10) / 10;

  if (rank === 0) {
    const val = s(BASE_SCALAR);
    return {
      rank: 0,
      shape: [],
      size: 1,
      sum: val,
      values: [val],
      rows: 1,
      cols: 1,
      depth: 1,
      opLabel: op === 'scale' ? `Scalar × ${scale}` : 'Scalar',
      formula: 'shape = ()',
    };
  }

  if (rank === 1) {
    const vals = BASE_VEC.map(s);
    const total = vals.reduce((a, b) => a + b, 0);
    if (op === 'reshape') {
      return {
        rank: 2,
        shape: [2, 2],
        size: 4,
        sum: total,
        values: vals,
        rows: 2,
        cols: 2,
        depth: 1,
        opLabel: 'Reshape (2, 2)',
        formula: 'x.reshape(2, 2)',
      };
    }
    if (op === 'sum0') {
      return {
        rank: 0,
        shape: [],
        size: 1,
        sum: total,
        values: [Math.round(total * 10) / 10],
        rows: 1,
        cols: 1,
        depth: 1,
        opLabel: 'Sum axis=0',
        formula: 'x.sum(axis=0)',
      };
    }
    return {
      rank: 1,
      shape: [4],
      size: 4,
      sum: total,
      values: vals,
      rows: 1,
      cols: 4,
      depth: 1,
      opLabel: op === 'scale' ? `Vector × ${scale}` : '1D Vector',
      formula: 'shape = (4,)',
    };
  }

  if (rank === 2) {
    const scaled = BASE_MAT.map((r) => r.map(s));
    const flat = scaled.flat();
    const total = Math.round(flat.reduce((a, b) => a + b, 0) * 10) / 10;

    if (op === 'transpose') {
      const tVals: number[] = [];
      for (let c = 0; c < 3; c++) {
        for (let r = 0; r < 2; r++) {
          tVals.push(scaled[r][c]);
        }
      }
      return {
        rank: 2,
        shape: [3, 2],
        size: 6,
        sum: total,
        values: tVals,
        rows: 3,
        cols: 2,
        depth: 1,
        opLabel: 'Transpose (3, 2)',
        formula: 'm.T → axes swapped',
      };
    }
    if (op === 'reshape') {
      return {
        rank: 2,
        shape: [3, 2],
        size: 6,
        sum: total,
        values: flat,
        rows: 3,
        cols: 2,
        depth: 1,
        opLabel: 'Reshape (3, 2)',
        formula: 'm.reshape(3, 2)',
      };
    }
    if (op === 'sum0') {
      const colSums = [0, 1, 2].map((c) => Math.round((scaled[0][c] + scaled[1][c]) * 10) / 10);
      return {
        rank: 1,
        shape: [3],
        size: 3,
        sum: total,
        values: colSums,
        rows: 1,
        cols: 3,
        depth: 1,
        opLabel: 'Sum axis=0 → (3,)',
        formula: 'm.sum(axis=0)',
      };
    }
    return {
      rank: 2,
      shape: [2, 3],
      size: 6,
      sum: total,
      values: flat,
      rows: 2,
      cols: 3,
      depth: 1,
      opLabel: op === 'scale' ? `Matrix × ${scale}` : '2D Matrix',
      formula: 'shape = (2, 3)',
    };
  }

  // rank === 3
  const vals3 = BASE_3D.flat(2).map(s);
  const total3 = Math.round(vals3.reduce((a, b) => a + b, 0) * 10) / 10;
  if (op === 'sum0') {
    const merged: number[] = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        merged.push(Math.round((s(BASE_3D[0][r][c]) + s(BASE_3D[1][r][c])) * 10) / 10);
      }
    }
    return {
      rank: 2,
      shape: [2, 3],
      size: 6,
      sum: total3,
      values: merged,
      rows: 2,
      cols: 3,
      depth: 1,
      opLabel: 'Sum axis=0 → (2, 3)',
      formula: 't.sum(axis=0)',
    };
  }
  return {
    rank: 3,
    shape: [2, 2, 3],
    size: 12,
    sum: total3,
    values: vals3,
    rows: 2,
    cols: 3,
    depth: 2,
    opLabel: op === 'scale' ? `3D Tensor × ${scale}` : '3D Tensor (Batch)',
    formula: 'shape = (2, 2, 3)',
  };
}

export function fmtShape(shape: number[]): string {
  if (shape.length === 0) return '()';
  if (shape.length === 1) return `(${shape[0]},)`;
  return `(${shape.join(', ')})`;
}

export function sameLines(lines: number[]): CodeHighlights {
  return { pseudocode: lines, tensorflow: lines, pytorch: lines };
}

export function buildOpTrace(op: TensorOp, rank: TensorRank): TraceEvent {
  if (op === 'scale') return { id: 'scale', label: 'Broadcast multiply × k', activePart: 'cells', highlights: sameLines([6]) };
  if (op === 'transpose') return { id: 'trans', label: 'Swap rows & columns (.T)', activePart: 'shape', highlights: sameLines([7, 8]) };
  if (op === 'reshape') return { id: 'reshape', label: 'Reflow cells into new shape', activePart: 'shape', highlights: sameLines([9]) };
  if (op === 'sum0') return { id: 'sum0', label: 'Collapse axis 0 by summing', activePart: 'sum', highlights: sameLines([10, 11]) };
  return {
    id: 'rank',
    label: `Created ${rank}D tensor`,
    activePart: 'cells',
    highlights: sameLines(rank === 0 ? [1] : rank === 1 ? [2] : rank === 2 ? [3, 4] : [5]),
  };
}
