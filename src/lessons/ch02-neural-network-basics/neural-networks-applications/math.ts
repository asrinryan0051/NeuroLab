import { CodeHighlights, TraceEvent } from '../../../types/course';

export type AppDomainId = 'vision' | 'speech' | 'language' | 'forecast';

export interface DomainPreset {
  id: AppDomainId;
  label: string;
  inputLabels: [string, string, string];
  hiddenLabels: [string, string, string];
  outputLabels: [string, string, string];
  inputs: [number, number, number];
  exampleDesc: string;
}

export const DOMAIN_PRESETS: DomainPreset[] = [
  {
    id: 'vision',
    label: 'Vision',
    inputLabels: ['Edges', 'Color', 'Shape'],
    hiddenLabels: ['Texture', 'Parts', 'Object'],
    outputLabels: ['Cat', 'Car', 'Leaf'],
    inputs: [0.9, 0.35, 0.85],
    exampleDesc: 'Photo tagging & medical scans',
  },
  {
    id: 'speech',
    label: 'Speech',
    inputLabels: ['Pitch', 'Energy', 'Rhythm'],
    hiddenLabels: ['Tone', 'Vowel', 'Word'],
    outputLabels: ['Yes', 'No', 'Stop'],
    inputs: [0.25, 0.8, 0.9],
    exampleDesc: 'Voice assistants & captions',
  },
  {
    id: 'language',
    label: 'Language',
    inputLabels: ['Syntax', 'Tone', 'Context'],
    hiddenLabels: ['Phrase', 'Intent', 'Meaning'],
    outputLabels: ['Reply', 'Alert', 'Summary'],
    inputs: [0.6, 0.85, 0.75],
    exampleDesc: 'Translation & smart replies',
  },
  {
    id: 'forecast',
    label: 'Forecast',
    inputLabels: ['Trend', 'Cycle', 'Spike'],
    hiddenLabels: ['Slope', 'Season', 'Risk'],
    outputLabels: ['Rise', 'Flat', 'Drop'],
    inputs: [0.85, 0.65, 0.2],
    exampleDesc: 'Weather, traffic & energy demand',
  },
];

// Real 3x3 weight matrices shared cleanly across domains (interpretable & responsive)
export const W_IH: number[][] = [
  [0.9, -0.2, 0.7],
  [-0.1, 0.85, 0.6],
  [0.65, 0.5, -0.3],
];

export const B_H: [number, number, number] = [-0.2, -0.15, -0.1];

export const W_HO: number[][] = [
  [1.3, -0.4, 0.8],
  [-0.3, 1.35, 0.45],
  [0.75, 0.3, -0.8],
];

export const B_O: [number, number, number] = [-0.15, -0.1, -0.05];

export interface AppNetResult {
  hiddenPre: [number, number, number];
  hidden: [number, number, number];
  logits: [number, number, number];
  probs: [number, number, number];
  topIndex: number;
}

export function relu(v: number): number {
  return v > 0 ? v : 0;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function softmax3(logits: [number, number, number]): [number, number, number] {
  const m = Math.max(logits[0], logits[1], logits[2]);
  const exps = logits.map((v) => Math.exp(v - m));
  const sum = exps[0] + exps[1] + exps[2];
  return [exps[0] / sum, exps[1] / sum, exps[2] / sum];
}

export function runAppNetwork(inputs: [number, number, number]): AppNetResult {
  const hPre: [number, number, number] = [0, 0, 0];
  const h: [number, number, number] = [0, 0, 0];

  for (let i = 0; i < 3; i++) {
    const val = W_IH[i][0] * inputs[0] + W_IH[i][1] * inputs[1] + W_IH[i][2] * inputs[2] + B_H[i];
    hPre[i] = val;
    h[i] = relu(val);
  }

  const logits: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    logits[i] = W_HO[i][0] * h[0] + W_HO[i][1] * h[1] + W_HO[i][2] * h[2] + B_O[i];
  }

  const probs = softmax3(logits);
  let topIndex = 0;
  if (probs[1] > probs[topIndex]) topIndex = 1;
  if (probs[2] > probs[topIndex]) topIndex = 2;

  return { hiddenPre: hPre, hidden: h, logits, probs, topIndex };
}

export function fmt(n: number, digits = 2): string {
  return (Math.abs(n) < 0.0005 ? 0 : n).toFixed(digits);
}

export function sameLines(lines: number[]): CodeHighlights {
  return { pseudocode: lines, tensorflow: lines, pytorch: lines };
}

export function buildAppTrace(): TraceEvent[] {
  return [
    { id: 'in', label: 'Read 3 input signals', activePart: 'inputs', highlights: sameLines([2, 3]) },
    { id: 'h-lin', label: 'Combine into hidden sums', activePart: 'hidden', highlights: sameLines([4, 5]) },
    { id: 'h-act', label: 'Apply ReLU to hidden layer', activePart: 'hidden', highlights: sameLines([6]) },
    { id: 'out-lin', label: 'Score each output choice', activePart: 'output', highlights: sameLines([7, 8]) },
    { id: 'soft', label: 'Convert scores → probabilities', activePart: 'probs', highlights: sameLines([9, 10]) },
  ];
}
