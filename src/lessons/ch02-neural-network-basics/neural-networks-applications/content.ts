import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { AppDomainId, sameLines } from './math';

export interface AppSimState {
  domain: AppDomainId;
  inputs: [number, number, number];
  focusPart: 'none' | 'inputs' | 'hidden' | 'output' | 'probs';
  showControls: boolean;
  animatePulse: boolean;
}

export const APP_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    '# Same tiny pipeline powers many AI tasks',
    'x = [cue_1, cue_2, cue_3]',
    'W1, b1 = hidden_weights, hidden_bias',
    'z1 = matmul(W1, x) + b1',
    '   # blends raw clues into higher features',
    'h = relu(z1)',
    'W2, b2 = output_weights, output_bias',
    'logits = matmul(W2, h) + b2',
    'probs = softmax(logits)',
    'prediction = argmax(probs)',
    '# Swap data & labels to target a new domain',
    '# (vision, speech, language, or forecasting)',
  ],
  tensorflow: [
    'import tensorflow as tf',
    'x = tf.constant([cue_1, cue_2, cue_3])',
    'W1 = tf.constant(hidden_weights); b1 = tf.constant(hidden_bias)',
    'z1 = tf.linalg.matvec(W1, x) + b1',
    '   # blends raw clues into higher features',
    'h = tf.nn.relu(z1)',
    'W2 = tf.constant(output_weights); b2 = tf.constant(output_bias)',
    'logits = tf.linalg.matvec(W2, h) + b2',
    'probs = tf.nn.softmax(logits)',
    'prediction = tf.argmax(probs)',
    '# Same Dense -> ReLU -> Softmax pipeline',
    '# works for vision, speech, language, forecasts',
  ],
  pytorch: [
    'import torch',
    'x = torch.tensor([cue_1, cue_2, cue_3])',
    'W1 = torch.tensor(hidden_weights); b1 = torch.tensor(hidden_bias)',
    'z1 = W1 @ x + b1',
    '   # blends raw clues into higher features',
    'h = torch.relu(z1)',
    'W2 = torch.tensor(output_weights); b2 = torch.tensor(output_bias)',
    'logits = W2 @ h + b2',
    'probs = torch.softmax(logits, dim=0)',
    'prediction = probs.argmax()',
    '# Same Linear -> ReLU -> Softmax pipeline',
    '# works for vision, speech, language, forecasts',
  ],
};

export const APP_INFO: SimulationInfo = {
  title: 'One Pipeline, Many Applications',
  whatYouSee:
    'A compact 3-3-3 neural network transforming three raw numeric clues into hidden features, raw scores (logits), and final probabilities that sum to 100%.',
  whyItMatters:
    'Neural networks are general-purpose pattern mappers. Whether recognising a photo, transcribing speech, translating a message, or forecasting energy demand, the core math—weighted sums, non-linearity, and probability scoring—is the same.',
  everydayExample:
    'Your phone camera recognising a smiling face, a voice assistant waking up to a keyword, and a map app predicting traffic delays all pass numbers forward through layers like this one.',
};

export const APP_STEPS: StepDef<AppSimState>[] = [
  {
    id: 'big-idea',
    title: 'One recipe, many skills',
    shortLabel: 'Big idea',
    tag: 'Concept',
    text:
      'Instead of writing fragile if-else rules for every problem, a neural network turns any task into numbers: clues go in on the left, layers remix them in the middle, and probabilities come out on the right.',
    notice:
      'Switch tasks later—vision, speech, language, or forecasting—and notice the network structure stays identical.',
    highlights: sameLines([1, 11, 12]),
    simState: {
      domain: 'vision',
      inputs: [0.9, 0.35, 0.85],
      focusPart: 'none',
      showControls: false,
      animatePulse: true,
    },
  },
  {
    id: 'raw-clues',
    title: 'Everything enters as numbers',
    shortLabel: 'Inputs',
    tag: 'Concept',
    text:
      'A photo starts as pixel brightness, edges, and shapes. Audio starts as pitch, energy, and rhythm. Here three clues [0.90, 0.35, 0.85] represent a crisp edge-and-shape signal fed into the input layer.',
    notice:
      'The network never sees a “cat” or a “word” directly—only a vector of numbers between 0 and 1.',
    highlights: sameLines([2, 3]),
    simState: {
      domain: 'vision',
      inputs: [0.9, 0.35, 0.85],
      focusPart: 'inputs',
      showControls: false,
      animatePulse: false,
    },
  },
  {
    id: 'hidden-features',
    title: 'Hidden layers build concepts',
    shortLabel: 'Hidden',
    tag: 'Concept',
    text:
      'The middle layer multiplies the clues by weights W₁, adds bias b₁, and keeps only positive results using ReLU. Simple edges combine into textures, parts, and object cues.',
    notice:
      'Thicker wires carry stronger influence. Amber marks the hidden nodes firing as information flows forward.',
    highlights: sameLines([4, 5, 6]),
    simState: {
      domain: 'vision',
      inputs: [0.9, 0.35, 0.85],
      focusPart: 'hidden',
      showControls: false,
      animatePulse: true,
    },
  },
  {
    id: 'try-domain',
    title: 'Switch the real-world task',
    shortLabel: 'Domains',
    tag: 'Try it',
    text:
      'Tap Vision, Speech, Language, or Forecast below, or press Play to watch the exact same 3-3-3 math drive four different everyday applications.',
    notice:
      'Only the labels and input clue values change—the computation pipeline stays completely reusable.',
    highlights: sameLines([2, 4, 6, 8, 9]),
    simState: {
      domain: 'speech',
      inputs: [0.25, 0.8, 0.9],
      focusPart: 'output',
      showControls: true,
      animatePulse: false,
    },
  },
  {
    id: 'try-probabilities',
    title: 'Turn scores into odds',
    shortLabel: 'Softmax',
    tag: 'Try it',
    text:
      'Raw output scores (logits) can be negative or huge. Softmax squeezes them into clean probabilities that always add up to 100%, and argmax picks the winner. Drag a slider to watch the winning choice flip!',
    notice:
      'Try pulling the first clue down to 0.0 and pushing the second clue up to 1.0 to see confidence shift to the middle choice.',
    highlights: sameLines([7, 8, 9, 10]),
    simState: {
      domain: 'language',
      inputs: [0.6, 0.85, 0.75],
      focusPart: 'probs',
      showControls: true,
      animatePulse: true,
    },
  },
  {
    id: 'check-quiz',
    title: 'Check your understanding',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'What makes neural networks work across vision, speech, language, and forecasting using the same building blocks?',
    notice:
      'Every application is trained with its own data and labels, not a brand-new set of math rules.',
    highlights: sameLines([9, 10, 11, 12]),
    simState: {
      domain: 'forecast',
      inputs: [0.85, 0.65, 0.2],
      focusPart: 'none',
      showControls: true,
      animatePulse: false,
    },
    quiz: {
      question: 'Why can the same Dense → ReLU → Softmax pattern handle images, audio, and text?',
      options: [
        'Each domain is converted into numbers, and the network learns weights suited to that data.',
        'The network stores hard-coded if-else dictionaries for every language and picture.',
        'Softmax automatically replaces the need for any input numbers.',
        'Neural networks only work on vision and cannot process audio or numbers.',
      ],
      correctIndex: 0,
      passFeedback:
        'Exactly. Turning real-world signals into numeric vectors lets the same weighted layers learn specialized patterns for each task.',
      failFeedback:
        'Look at lines 2 and 11–12 in the code card: the same math runs once real-world clues are represented as numbers.',
    },
  },
];
