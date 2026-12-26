import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { KeyTermId, ModelArch, sameLines } from './math';

export interface BasicModelsSimState {
  arch: ModelArch;
  x1: number;
  x2: number;
  bias: number;
  focusTerm: KeyTermId;
  showControls: boolean;
}

export const BASIC_MODELS_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    '# Key terms of a neural network model',
    'x = [x1, x2]                 # input features',
    'W1 = [[...], [...], [...]]   # weights',
    'b1 = [bias, bias, bias]      # bias shift',
    'z1 = matmul(W1, x) + b1      # weighted sum',
    'h = tanh(z1)                 # activation',
    'h = tanh(z1 + W_rec @ h_prev)# if recurrent',
    'W2, b2 = out_weights, out_bias',
    'y_hat = tanh(dot(W2, h) + b2)# prediction',
    'error = target - y_hat',
    'loss = 0.5 * error**2        # training score',
    '# Total params = count(weights) + count(biases)',
  ],
  tensorflow: [
    'import tensorflow as tf',
    'x = tf.constant([x1, x2])    # input features',
    'W1 = tf.Variable(init_w1)    # weights',
    'b1 = tf.Variable(init_b1)    # bias shift',
    'z1 = tf.linalg.matvec(W1, x) + b1',
    'h = tf.tanh(z1)              # activation',
    'h = tf.tanh(z1 + W_rec @ h_prev) # if RNN',
    'W2 = tf.Variable(init_w2); b2 = tf.Variable(init_b2)',
    'y_hat = tf.tanh(tf.tensordot(W2, h, 1) + b2)',
    'error = target - y_hat',
    'loss = 0.5 * tf.square(error)',
    '# model.count_params() = weights + biases',
  ],
  pytorch: [
    'import torch',
    'x = torch.tensor([x1, x2])   # input features',
    'W1 = torch.randn(3, 2)       # weights',
    'b1 = torch.full((3,), bias)  # bias shift',
    'z1 = W1 @ x + b1',
    'h = torch.tanh(z1)           # activation',
    'h = torch.tanh(z1 + W_rec @ h_prev) # if RNN',
    'W2 = torch.randn(3); b2 = torch.tensor(out_b)',
    'y_hat = torch.tanh(torch.dot(W2, h) + b2)',
    'error = target - y_hat',
    'loss = 0.5 * error.pow(2)',
    '# sum(p.numel() for p in model.parameters())',
  ],
};

export const BASIC_MODELS_INFO: SimulationInfo = {
  title: 'Model Anatomy & Key Terms',
  whatYouSee:
    'A clean side-by-side playground for the three basic neural architectures (Single-layer, Feedforward MLP, Recurrent) with tappable parts showing inputs, weights, biases, activations, outputs, loss, and exact parameter count.',
  whyItMatters:
    'Every deep learning diagram and codebase uses the same vocabulary. Knowing the exact role of a weight, a bias, an activation, a loss, and a feedback loop makes later chapters effortless to read.',
  everydayExample:
    'Think of a sound mixer board: inputs are microphones, weights are volume knobs, bias is the baseline level, activation shapes the tone, and the loss meter shows how far the mix sounds from the studio reference.',
};

export const BASIC_MODELS_STEPS: StepDef<BasicModelsSimState>[] = [
  {
    id: 'inputs-weights-bias',
    title: 'Inputs, weights, and bias',
    shortLabel: 'Weights',
    tag: 'Concept',
    text:
      'Every network starts with input numbers x. Weights W decide how strongly each input matters (thicker wire = larger weight). Bias b shifts the score up or down even when all inputs are zero.',
    notice:
      'Tap any node, wire, or term chip to highlight the exact line of code responsible for it.',
    highlights: sameLines([2, 3, 4]),
    simState: { arch: 'mlp', x1: 0.7, x2: 0.4, bias: 0.1, focusTerm: 'weight', showControls: false },
  },
  {
    id: 'sum-activation',
    title: 'Weighted sum and activation',
    shortLabel: 'Activation',
    tag: 'Concept',
    text:
      'Each neuron adds up its weighted inputs plus bias (z = Wx + b), then passes z through an activation function like tanh to bend and squash the result into a clean range (−1 to +1).',
    notice:
      'Without activations, stacking layers would collapse into one plain straight line.',
    highlights: sameLines([5, 6]),
    simState: { arch: 'mlp', x1: 0.7, x2: 0.4, bias: 0.1, focusTerm: 'activation', showControls: false },
  },
  {
    id: 'output-loss',
    title: 'Prediction and loss',
    shortLabel: 'Loss',
    tag: 'Concept',
    text:
      'The output layer produces the model’s prediction ŷ. Comparing ŷ against the target gives an error, and the loss function (like ½·error²) turns that error into one score the network tries to shrink.',
    notice:
      'Smaller loss means the prediction sits closer to the target.',
    highlights: sameLines([8, 9, 10, 11]),
    simState: { arch: 'mlp', x1: 0.7, x2: 0.4, bias: 0.1, focusTerm: 'loss', showControls: false },
  },
  {
    id: 'compare-architectures',
    title: 'Compare 3 classic topologies',
    shortLabel: 'Models',
    tag: 'Try it',
    text:
      'Switch between Single-layer (3 params), Feedforward MLP (13 params), and Recurrent (22 params). Watch the hidden layer appear and then gain a feedback loop that remembers previous steps.',
    notice:
      'Every extra connection adds learned parameters: total = weights + biases.',
    highlights: sameLines([6, 7, 12]),
    simState: { arch: 'recurrent', x1: 0.7, x2: 0.4, bias: 0.1, focusTerm: 'loop', showControls: true },
  },
  {
    id: 'try-knobs',
    title: 'Tune bias & inputs, run a tour',
    shortLabel: 'Try it',
    tag: 'Try it',
    text:
      'Press Play to tour every key term one after another, or drag x₁, x₂, and bias b to watch the hidden activations, output ŷ, and loss recalculate in real time.',
    notice:
      'Raising bias shifts every neuron upward—notice how both ŷ and loss respond right away.',
    highlights: sameLines([2, 4, 6, 9, 11]),
    simState: { arch: 'mlp', x1: 0.6, x2: 0.8, bias: 0.0, focusTerm: 'bias', showControls: true },
  },
  {
    id: 'check-quiz',
    title: 'Check the parameter count',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'A tiny feedforward MLP has 2 inputs, 3 hidden neurons, and 1 output neuron. Count its weights and biases to verify you understand the vocabulary.',
    notice:
      'Layer 1 has (2×3) weights + 3 biases = 9. Layer 2 has (3×1) weights + 1 bias = 4.',
    highlights: sameLines([3, 4, 8, 12]),
    simState: { arch: 'mlp', x1: 0.7, x2: 0.4, bias: 0.1, focusTerm: 'none', showControls: true },
    quiz: {
      question: 'How many total trainable parameters (weights + biases) are in a 2 → 3 → 1 feedforward MLP?',
      options: ['13 parameters', '6 parameters', '9 parameters', '22 parameters'],
      correctIndex: 0,
      passFeedback:
        'Right! 6 weights + 3 biases in the hidden layer (9) plus 3 weights + 1 bias in the output layer (4) = 13 parameters.',
      failFeedback:
        'Switch to Feedforward MLP in the diagram and check the live parameter readout: (2×3 + 3) + (3×1 + 1).',
    },
  },
];
