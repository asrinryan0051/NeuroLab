import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { sameLines } from './math';

export interface EvolutionSimState {
  eraIndex: number;
  x1: 0 | 1;
  x2: 0 | 1;
  showControls: boolean;
  animatePulse: boolean;
}

export const EVOLUTION_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    '# 1943: Fixed threshold logic (no learning)',
    'y = 1 if (w1*x1 + w2*x2 >= threshold) else 0',
    '# 1958: Single learned line (fails XOR)',
    'w = w + lr * (target - y) * x',
    '# 1986: Hidden layer + backprop (solves XOR!)',
    'h1 = step(x1 + x2 - 0.5)   # OR',
    'h2 = step(-x1 - x2 + 1.5)  # NAND',
    'y  = step(h1 + h2 - 1.5)   # AND(OR, NAND)',
    '# 2012: Deep CNN stacks filters on GPUs',
    'feat = stack_conv_relu_pool(image)',
    '# 2017+: Attention links every token in parallel',
    'out = softmax(Q @ K.T / sqrt(d)) @ V',
  ],
  tensorflow: [
    '# 1943: Fixed threshold logic (no learning)',
    'y = tf.cast(w1*x1 + w2*x2 >= threshold, tf.int32)',
    '# 1958: Single learned layer (fails XOR)',
    'w.assign_add(lr * (target - y) * x)',
    '# 1986: Hidden layer + backprop (solves XOR!)',
    'h1 = tf.cast(x1 + x2 - 0.5 > 0, tf.float32)',
    'h2 = tf.cast(-x1 - x2 + 1.5 > 0, tf.float32)',
    'y  = tf.cast(h1 + h2 - 1.5 > 0, tf.float32)',
    '# 2012: Deep CNN stacks filters on GPUs',
    'feat = tf.keras.layers.Conv2D(64, 3, activation="relu")(img)',
    '# 2017+: Attention links every token in parallel',
    'out = tf.keras.layers.MultiHeadAttention(8, 64)(x, x)',
  ],
  pytorch: [
    '# 1943: Fixed threshold logic (no learning)',
    'y = (w1*x1 + w2*x2 >= threshold).int()',
    '# 1958: Single learned layer (fails XOR)',
    'w = w + lr * (target - y) * x',
    '# 1986: Hidden layer + backprop (solves XOR!)',
    'h1 = (x1 + x2 - 0.5 > 0).float()',
    'h2 = (-x1 - x2 + 1.5 > 0).float()',
    'y  = (h1 + h2 - 1.5 > 0).float()',
    '# 2012: Deep CNN stacks filters on GPUs',
    'feat = torch.relu(torch.nn.Conv2d(3, 64, 3)(img))',
    '# 2017+: Attention links every token in parallel',
    'out, _ = torch.nn.MultiheadAttention(64, 8)(x, x, x)',
  ],
};

export const EVOLUTION_INFO: SimulationInfo = {
  title: 'From Logic Gates to Modern AI',
  whatYouSee:
    'Five turning points in neural network history (1943 to 2017+). The top diagram morphs to match each era’s structure, while the XOR test card shows why adding a hidden layer broke through a decades-long limit.',
  whyItMatters:
    'Modern deep learning wasn’t an overnight miracle. Each breakthrough unlocked the previous era’s wall: learning weights (1958), hidden layers via backpropagation (1986), deep spatial layers on GPUs (2012), and parallel attention (2017+).',
  everydayExample:
    'Just as bicycles evolved into electric cars by solving new bottlenecks (steering, engines, batteries), computers became smart by solving learning, depth, compute, and context one era at a time.',
};

export const EVOLUTION_STEPS: StepDef<EvolutionSimState>[] = [
  {
    id: 'era-1943',
    title: '1943: A mathematical switch',
    shortLabel: '1943 Logic',
    tag: 'Concept',
    text:
      'McCulloch and Pitts turned a biological neuron into a simple yes/no threshold rule. It could compute AND or OR, proving math could mimic logic—but engineers had to choose every weight by hand.',
    notice:
      'With zero learned parameters, a single fixed gate can only represent rules we already wrote down.',
    highlights: sameLines([1, 2]),
    simState: { eraIndex: 0, x1: 1, x2: 0, showControls: false, animatePulse: false },
  },
  {
    id: 'era-1958',
    title: '1958: The Perceptron learns—and hits XOR',
    shortLabel: '1958 Wall',
    tag: 'Concept',
    text:
      'Rosenblatt’s Perceptron added a learning rule so the machine adjusted its own weights from mistakes. Early excitement cooled when researchers proved a single straight line can never solve XOR: (1, 1) → 0 while (1, 0) → 1.',
    notice:
      'Watch the XOR score stay stuck at 3/4 (75%). No single straight line can separate opposite corners.',
    highlights: sameLines([3, 4]),
    simState: { eraIndex: 1, x1: 1, x2: 1, showControls: false, animatePulse: true },
  },
  {
    id: 'era-1986',
    title: '1986: Hidden layers break the wall',
    shortLabel: '1986 MLP',
    tag: 'Concept',
    text:
      'Adding a hidden layer—trained efficiently with backpropagation—let the network combine simple lines into curved decisions. Here h₁ acts like OR, h₂ acts like NAND, and the output combines them into XOR: 4/4 (100%)!',
    notice:
      'Compare line 8 with line 2: combining two hidden signals solves what one layer could never do.',
    highlights: sameLines([5, 6, 7, 8]),
    simState: { eraIndex: 2, x1: 1, x2: 1, showControls: false, animatePulse: true },
  },
  {
    id: 'try-walk-eras',
    title: 'Walk through the five eras',
    shortLabel: 'Timeline',
    tag: 'Try it',
    text:
      'Tap any era button, press Play, or toggle the XOR inputs x₁ and x₂ below. Watch the architecture morph from a single switch to a multi-layer network, a deep CNN, and a Transformer.',
    notice:
      'Pay special attention to the jump from 1958 (75% on XOR) to 1986 (100% on XOR).',
    highlights: sameLines([3, 5, 8, 9, 11]),
    simState: { eraIndex: 2, x1: 0, x2: 1, showControls: true, animatePulse: false },
  },
  {
    id: 'try-modern',
    title: '2012 to today: depth & attention',
    shortLabel: 'Modern AI',
    tag: 'Try it',
    text:
      'In 2012, deep CNNs trained on GPUs crushed image recognition benchmarks using millions of learned weights. In 2017, Transformers introduced attention so models could read whole sentences and link distant words at once.',
    notice:
      'Parameter count jumped from 0 hand-set rules (1943) to tens of millions (2012) and billions today.',
    highlights: sameLines([9, 10, 11, 12]),
    simState: { eraIndex: 4, x1: 1, x2: 0, showControls: true, animatePulse: true },
  },
  {
    id: 'check-quiz',
    title: 'Check the big turning point',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'Why did adding a hidden layer with backpropagation unlock the stalemate of the single-layer Perceptron?',
    notice:
      'One layer draws one straight boundary; hidden layers let a network compose multiple boundaries together.',
    highlights: sameLines([3, 5, 6, 7, 8]),
    simState: { eraIndex: 2, x1: 1, x2: 1, showControls: true, animatePulse: false },
    quiz: {
      question: 'Which limitation kept the 1958 single-layer Perceptron from solving XOR?',
      options: [
        'It could only draw a single straight decision boundary.',
        'It was forbidden from using binary 0 and 1 inputs.',
        'It had too many hidden layers and ran out of memory.',
        'It could only process photographs, never numbers.',
      ],
      correctIndex: 0,
      passFeedback:
        'Correct! XOR puts matching labels on opposite corners, so no single straight line can separate them—a hidden layer solves it by combining two boundaries.',
      failFeedback:
        'Check the 1958 vs 1986 eras in the simulation: 1958 stays at 3/4 on XOR, while 1986 adds h₁ and h₂ to reach 4/4.',
    },
  },
];
