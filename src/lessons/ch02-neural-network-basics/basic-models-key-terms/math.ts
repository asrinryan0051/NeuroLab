import { CodeHighlights, TraceEvent } from '../../../types/course';

export type ModelArch = 'single' | 'mlp' | 'recurrent';
export type KeyTermId = 'none' | 'input' | 'weight' | 'bias' | 'activation' | 'output' | 'loss' | 'loop';

export interface ArchStats {
  label: string;
  weights: number;
  biases: number;
  totalParams: number;
  depth: number;
  description: string;
}

export function getArchStats(arch: ModelArch): ArchStats {
  if (arch === 'single') {
    return {
      label: 'Single-layer',
      weights: 2,
      biases: 1,
      totalParams: 3,
      depth: 1,
      description: 'Inputs connect straight to the output.',
    };
  }
  if (arch === 'mlp') {
    return {
      label: 'Feedforward MLP',
      weights: 9, // 2*3 + 3*1
      biases: 4, // 3 + 1
      totalParams: 13,
      depth: 2,
      description: 'Signals flow strictly forward through a hidden layer.',
    };
  }
  return {
    label: 'Recurrent (RNN)',
    weights: 18, // 2*3 + 3*3 + 3*1
    biases: 4, // 3 + 1
    totalParams: 22,
    depth: 2,
    description: 'Hidden nodes feed back into themselves for memory.',
  };
}

export function tanh(v: number): number {
  return Math.tanh(v);
}

export function runBasicModel(
  arch: ModelArch,
  x1: number,
  x2: number,
  bias: number,
  prevHidden: [number, number, number] = [0.2, -0.1, 0.3]
): {
  hidden: [number, number, number];
  yHat: number;
  target: number;
  loss: number;
} {
  const target = 0.8;

  if (arch === 'single') {
    const z = 0.7 * x1 + 0.5 * x2 + bias;
    const yHat = tanh(z);
    return { hidden: [0, 0, 0], yHat, target, loss: 0.5 * (target - yHat) ** 2 };
  }

  const W_IN = [
    [0.8, 0.3],
    [-0.4, 0.9],
    [0.5, -0.5],
  ];
  const W_REC = [
    [0.3, 0.1, 0.0],
    [0.0, 0.35, -0.1],
    [0.1, 0.0, 0.3],
  ];

  const hidden: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    let z = W_IN[i][0] * x1 + W_IN[i][1] * x2 + bias;
    if (arch === 'recurrent') {
      z += W_REC[i][0] * prevHidden[0] + W_REC[i][1] * prevHidden[1] + W_REC[i][2] * prevHidden[2];
    }
    hidden[i] = tanh(z);
  }

  const zOut = 0.7 * hidden[0] + 0.6 * hidden[1] - 0.3 * hidden[2] + bias * 0.5;
  const yHat = tanh(zOut);
  return { hidden, yHat, target, loss: 0.5 * (target - yHat) ** 2 };
}

export function fmt(n: number, digits = 2): string {
  return (Math.abs(n) < 0.0005 ? 0 : n).toFixed(digits);
}

export function sameLines(lines: number[]): CodeHighlights {
  return { pseudocode: lines, tensorflow: lines, pytorch: lines };
}

export const TERM_TRACE: Record<Exclude<KeyTermId, 'none'>, TraceEvent> = {
  input: { id: 'input', label: 'Input features x', activePart: 'input', highlights: sameLines([1, 2]) },
  weight: { id: 'weight', label: 'Weights W (learned knobs)', activePart: 'weight', highlights: sameLines([3]) },
  bias: { id: 'bias', label: 'Bias b (baseline shift)', activePart: 'bias', highlights: sameLines([4]) },
  activation: { id: 'activation', label: 'Activation h = tanh(z)', activePart: 'activation', highlights: sameLines([5, 6]) },
  output: { id: 'output', label: 'Output prediction ŷ', activePart: 'output', highlights: sameLines([8, 9]) },
  loss: { id: 'loss', label: 'Loss measures error', activePart: 'loss', highlights: sameLines([10, 11]) },
  loop: { id: 'loop', label: 'Recurrent state loop', activePart: 'loop', highlights: sameLines([7]) },
};

export function buildTermTour(arch: ModelArch): TraceEvent[] {
  const list: TraceEvent[] = [
    TERM_TRACE.input,
    TERM_TRACE.weight,
    TERM_TRACE.bias,
    TERM_TRACE.activation,
  ];
  if (arch === 'recurrent') list.push(TERM_TRACE.loop);
  list.push(TERM_TRACE.output, TERM_TRACE.loss);
  return list;
}
