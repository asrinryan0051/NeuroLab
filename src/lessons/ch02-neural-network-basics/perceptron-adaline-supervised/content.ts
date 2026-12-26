import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { NeuronModel, sameLines } from './math';

export interface PerceptronSimState {
  model: NeuronModel;
  x1: number;
  x2: number;
  w1: number;
  w2: number;
  b: number;
  target: 1 | -1;
  lr: number;
  sampleIndex: number;
  focusPart: 'none' | 'inputs' | 'sum' | 'predict' | 'error' | 'weights';
  showControls: boolean;
  showModeToggle: boolean;
  animatePulse: boolean;
}

export const PERCEPTRON_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    'model = "perceptron"  # or "adaline"',
    'x = [x1, x2]',
    'w = [w1, w2]; b = bias; lr = 0.25',
    'z = w[0]*x[0] + w[1]*x[1] + b',
    'y_hat = 1 if z >= 0 else -1',
    'if model == "perceptron":',
    '    error = target - y_hat',
    '    loss = abs(error) / 2',
    '    delta = error',
    'else:  # adaline (linear output)',
    '    error = target - z',
    '    loss = 0.5 * error**2',
    '    delta = error',
    'w[0] = w[0] + lr * delta * x[0]',
    'w[1] = w[1] + lr * delta * x[1]',
    'b = b + lr * delta',
  ],
  tensorflow: [
    'import tensorflow as tf',
    'x = tf.constant([x1, x2], dtype=tf.float32)',
    'w = tf.Variable([w1, w2]); b = tf.Variable(bias)',
    'z = tf.tensordot(w, x, axes=1) + b',
    'y_hat = tf.where(z >= 0.0, 1.0, -1.0)',
    'if model == "perceptron":',
    '    error = target - y_hat',
    '    loss = tf.abs(error) / 2.0',
    '    delta = error',
    'else:  # adaline (Widrow-Hoff LMS)',
    '    error = target - z',
    '    loss = 0.5 * tf.square(error)',
    '    delta = error',
    'w.assign_add(lr * delta * x)',
    'b.assign_add(lr * delta)',
    '# Repeat over labeled (x, target) pairs',
  ],
  pytorch: [
    'import torch',
    'x = torch.tensor([x1, x2], dtype=torch.float32)',
    'w = torch.tensor([w1, w2]); b = torch.tensor(bias)',
    'z = torch.dot(w, x) + b',
    'y_hat = torch.where(z >= 0.0, 1.0, -1.0)',
    'if model == "perceptron":',
    '    error = target - y_hat',
    '    loss = error.abs() / 2.0',
    '    delta = error',
    'else:  # adaline (Widrow-Hoff LMS)',
    '    error = target - z',
    '    loss = 0.5 * error.pow(2)',
    '    delta = error',
    'w = w + lr * delta * x',
    'b = b + lr * delta',
    '# Repeat over labeled (x, target) pairs',
  ],
};

export const PERCEPTRON_INFO: SimulationInfo = {
  title: 'Perceptron & Adaline Neuron',
  whatYouSee:
    'A single supervised neuron with two inputs (x₁, x₂), a bias input fixed at 1, weighted lines (thicker means larger magnitude), a summing junction (Σ), a hard step output (ŷ), and a 2D boundary plot showing all four labeled examples.',
  whyItMatters:
    'These two classic rules are the foundation of modern neural network training. Comparing Perceptron (error after the step) with Adaline (error before the step) reveals why smooth, continuous loss functions scale to deep networks.',
  everydayExample:
    'Think of a smart thermostat deciding whether to turn on heating. Two signals—indoor temperature and outside wind—are weighted and summed. If a supervisor marks its guess too cold or too warm, the thermostat adjusts its sensitivity weights for tomorrow.',
};

export const PERCEPTRON_STEPS: StepDef<PerceptronSimState>[] = [
  {
    id: 'meet-supervised',
    title: 'A neuron with a teacher',
    shortLabel: 'Supervised',
    tag: 'Concept',
    text:
      'In a supervised network, every example arrives as a pair: input signals x = [x₁, x₂] and a known target label t. Here the neuron starts with rough initial weights w₁, w₂ and a bias b, trying to separate the four bipolar AND examples shown in the mini plot.',
    notice:
      'Line thickness shows weight size: teal means positive push, indigo means negative push, and amber marks what is changing right now.',
    highlights: sameLines([2, 3]),
    simState: {
      model: 'perceptron',
      x1: 1,
      x2: 1,
      w1: 0.2,
      w2: -0.3,
      b: -0.1,
      target: 1,
      lr: 0.25,
      sampleIndex: 3,
      focusPart: 'inputs',
      showControls: false,
      showModeToggle: false,
      animatePulse: false,
    },
  },
  {
    id: 'weighted-sum',
    title: 'Combining evidence into z',
    shortLabel: 'Sum z',
    tag: 'Concept',
    text:
      'Each input multiplies the weight on its wire, then the bias adds a baseline offset: z = w₁·x₁ + w₂·x₂ + b. Notice how sample D (+1, +1) sends +1 down both wires, but because w₂ is negative, it drags the sum z back down.',
    notice:
      'That single number z is the neuron’s raw score—its distance from the dividing line in the 2D plot.',
    highlights: sameLines([4]),
    simState: {
      model: 'perceptron',
      x1: 1,
      x2: 1,
      w1: 0.2,
      w2: -0.3,
      b: -0.1,
      target: 1,
      lr: 0.25,
      sampleIndex: 3,
      focusPart: 'sum',
      showControls: false,
      showModeToggle: false,
      animatePulse: true,
    },
  },
  {
    id: 'perceptron-rule',
    title: 'Perceptron: error after the step',
    shortLabel: 'Perceptron',
    tag: 'Concept',
    text:
      'The Perceptron passes z through a hard threshold to output ŷ = +1 or −1. Then it checks error = t − ŷ. Because sample D has z = −0.20, the Perceptron predicts ŷ = −1 when the target is +1, giving an error of +2 and a big nudge to the weights.',
    notice:
      'Once a Perceptron predicts the right sign, error drops to 0 and it stops updating—even if the point sits barely on the safe side of the line.',
    highlights: sameLines([5, 6, 7, 8, 9]),
    simState: {
      model: 'perceptron',
      x1: 1,
      x2: 1,
      w1: 0.2,
      w2: -0.3,
      b: -0.1,
      target: 1,
      lr: 0.25,
      sampleIndex: 3,
      focusPart: 'error',
      showControls: false,
      showModeToggle: false,
      animatePulse: true,
    },
  },
  {
    id: 'try-weights',
    title: 'Tap and tune the neuron',
    shortLabel: 'Tune it',
    tag: 'Try it',
    text:
      'Tap any node or weight line in the diagram, drag the sliders, or type custom inputs below. Watch how increasing w₁ and w₂ rotates the line on the right, and watch the amber highlight jump to the exact code lines that rerun.',
    notice:
      'Try setting w₁ = 0.8, w₂ = 0.8, b = −0.6. All four points fall on their matching sides (100% accuracy).',
    highlights: sameLines([2, 3, 4, 5]),
    simState: {
      model: 'perceptron',
      x1: 1,
      x2: 1,
      w1: 0.2,
      w2: -0.3,
      b: -0.1,
      target: 1,
      lr: 0.25,
      sampleIndex: 3,
      focusPart: 'weights',
      showControls: true,
      showModeToggle: false,
      animatePulse: false,
    },
  },
  {
    id: 'adaline-rule',
    title: 'Adaline: error before the step',
    shortLabel: 'Adaline',
    tag: 'Concept',
    text:
      'Adaline (Adaptive Linear Neuron) taps the raw linear sum z before the threshold! Its error is t − z, and its loss is ½(t − z)². Even when ŷ already matches the target, if z is too small (like +0.20 when t = +1), Adaline still pulls the weights gently closer.',
    notice:
      'Watch the dashed error wire move from ŷ (step) to Σ (linear z). That smooth squared loss is the ancestor of gradient descent.',
    highlights: sameLines([10, 11, 12, 13]),
    simState: {
      model: 'adaline',
      x1: 1,
      x2: 1,
      w1: 0.4,
      w2: 0.4,
      b: -0.6,
      target: 1,
      lr: 0.25,
      sampleIndex: 3,
      focusPart: 'error',
      showControls: false,
      showModeToggle: true,
      animatePulse: true,
    },
  },
  {
    id: 'try-training',
    title: 'Watch both rules learn live',
    shortLabel: 'Train live',
    tag: 'Try it',
    text:
      'Switch between Perceptron and Adaline, then press Play or Step to cycle through the four labeled examples. Each step computes z, measures error, and updates w₁, w₂, and b one line at a time so you can see the decision boundary settle into place.',
    notice:
      'Perceptron stops moving once every example is classified right. Adaline keeps refining the line to keep z close to −1 and +1 with lower MSE.',
    highlights: sameLines([14, 15, 16]),
    simState: {
      model: 'adaline',
      x1: -1,
      x2: -1,
      w1: 0.1,
      w2: -0.2,
      b: 0.1,
      target: -1,
      lr: 0.2,
      sampleIndex: 0,
      focusPart: 'weights',
      showControls: true,
      showModeToggle: true,
      animatePulse: false,
    },
  },
  {
    id: 'check-quiz',
    title: 'Check what separates them',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'You have now seen both classic supervised rules side by side on the exact same neuron and dataset. Answer one quick question to complete this lesson and record your progress.',
    notice:
      'Comparing where the error wire taps into the neuron tells you immediately which learning rule is running.',
    highlights: sameLines([6, 7, 10, 11, 12]),
    simState: {
      model: 'adaline',
      x1: 1,
      x2: 1,
      w1: 0.5,
      w2: 0.5,
      b: -0.5,
      target: 1,
      lr: 0.2,
      sampleIndex: 3,
      focusPart: 'none',
      showControls: true,
      showModeToggle: true,
      animatePulse: false,
    },
    quiz: {
      question:
        'During training, how does Adaline’s error signal differ from the Perceptron’s?',
      options: [
        'Adaline computes error using the raw linear sum z before the threshold step.',
        'Adaline ignores the target label and learns without supervision.',
        'Adaline sets all weights to zero after every misclassified example.',
        'Adaline only updates the bias and keeps w₁ and w₂ frozen.',
      ],
      correctIndex: 0,
      passFeedback:
        'Spot on. Measuring error = target − z gives Adaline a smooth squared-error surface ½(target − z)² so it refines the margin even after predictions have the right sign.',
      failFeedback:
        'Look at lines 7 and 11 in the code card—and watch the dashed error wire when you switch between Perceptron and Adaline.',
    },
  },
];
