import { CodeHighlights, TraceEvent } from '../../../types/course';

export interface EraDef {
  id: string;
  year: string;
  name: string;
  shortName: string;
  layers: string;
  canLearn: boolean;
  solvesXor: boolean;
  paramsApprox: string;
  breakthrough: string;
  limit: string;
  highlightLines: number[];
}

export const ERAS: EraDef[] = [
  {
    id: 'mcp',
    year: '1943',
    name: 'McCulloch–Pitts',
    shortName: '1943 MCP',
    layers: '1 fixed gate',
    canLearn: false,
    solvesXor: false,
    paramsApprox: '0 learned',
    breakthrough: 'First math model of a neuron using binary thresholds.',
    limit: 'Weights had to be picked by hand; could not learn.',
    highlightLines: [1, 2, 3],
  },
  {
    id: 'perceptron',
    year: '1958',
    name: 'Perceptron',
    shortName: '1958 Percept.',
    layers: '1 learned layer',
    canLearn: true,
    solvesXor: false,
    paramsApprox: '~3–10²',
    breakthrough: 'Learned its own weights from labeled examples.',
    limit: 'One straight line only—cannot solve XOR.',
    highlightLines: [3, 4],
  },
  {
    id: 'mlp',
    year: '1986',
    name: 'Backprop MLP',
    shortName: '1986 MLP',
    layers: 'Hidden + Output',
    canLearn: true,
    solvesXor: true,
    paramsApprox: '~10²–10⁴',
    breakthrough: 'Backpropagation trained hidden layers and solved XOR.',
    limit: 'Slow on raw high-res images before GPUs and big data.',
    highlightLines: [5, 6, 7, 8],
  },
  {
    id: 'cnn',
    year: '2012',
    name: 'Deep CNN',
    shortName: '2012 CNN',
    layers: '8–150+ layers',
    canLearn: true,
    solvesXor: true,
    paramsApprox: '~60M',
    breakthrough: 'Stacked filters on GPUs slashed image error dramatically.',
    limit: 'Built mainly for grids like images, not long text.',
    highlightLines: [9, 10],
  },
  {
    id: 'transformer',
    year: '2017+',
    name: 'Transformer',
    shortName: '2017+ Transf.',
    layers: 'Attention blocks',
    canLearn: true,
    solvesXor: true,
    paramsApprox: '100M–100B+',
    breakthrough: 'Attention connects every token in parallel at huge scale.',
    limit: 'Needs massive compute and careful alignment.',
    highlightLines: [11, 12],
  },
];

export const XOR_CASES: Array<{ x1: 0 | 1; x2: 0 | 1; target: 0 | 1 }> = [
  { x1: 0, x2: 0, target: 0 },
  { x1: 0, x2: 1, target: 1 },
  { x1: 1, x2: 0, target: 1 },
  { x1: 1, x2: 1, target: 0 },
];

export interface XorEval {
  x1: 0 | 1;
  x2: 0 | 1;
  target: 0 | 1;
  predicted: 0 | 1;
  ok: boolean;
}

export function evaluateXor(eraIndex: number, x1: 0 | 1, x2: 0 | 1): {
  current: XorEval;
  accuracy: number;
  all: XorEval[];
  h1: number;
  h2: number;
} {
  const linearOnly = eraIndex <= 1; // 1943 & 1958 cannot draw a curved/two-line XOR boundary

  const runOne = (a: 0 | 1, b: 0 | 1): { pred: 0 | 1; h1: number; h2: number } => {
    // Classic 2-neuron hidden layer: h1 = OR(a, b), h2 = NAND(a, b), out = AND(h1, h2)
    const h1 = a + b - 0.5 > 0 ? 1 : 0;
    const h2 = -a - b + 1.5 > 0 ? 1 : 0;
    if (linearOnly) {
      // Best single line for XOR (OR-like: gets 3 of 4 right)
      const pred: 0 | 1 = a + b - 0.5 > 0 ? 1 : 0;
      return { pred, h1, h2 };
    }
    const pred: 0 | 1 = h1 + h2 - 1.5 > 0 ? 1 : 0;
    return { pred, h1, h2 };
  };

  const all: XorEval[] = XOR_CASES.map((c) => {
    const r = runOne(c.x1, c.x2);
    return { x1: c.x1, x2: c.x2, target: c.target, predicted: r.pred, ok: r.pred === c.target };
  });

  const curTarget: 0 | 1 = x1 === x2 ? 0 : 1;
  const curRun = runOne(x1, x2);
  const accuracy = all.filter((item) => item.ok).length / all.length;

  return {
    current: { x1, x2, target: curTarget, predicted: curRun.pred, ok: curRun.pred === curTarget },
    accuracy,
    all,
    h1: curRun.h1,
    h2: curRun.h2,
  };
}

export function sameLines(lines: number[]): CodeHighlights {
  return { pseudocode: lines, tensorflow: lines, pytorch: lines };
}

export function buildEraTrace(eraIndex: number): TraceEvent {
  const era = ERAS[eraIndex];
  return {
    id: `era-${era.id}`,
    label: `${era.year} · ${era.name}`,
    activePart: era.id,
    highlights: sameLines(era.highlightLines),
  };
}
