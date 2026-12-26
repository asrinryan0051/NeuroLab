import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { ActivationId, sameLines } from './math';

export interface ActivationSimState {
  fnId: ActivationId;
  z: number;
  showDerivative: boolean;
  showControls: boolean;
}

export const ACTIVATION_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    'z = w * x + b              # raw linear score',
    'if fn == "step":',
    '    a = 1 if z >= 0 else 0',
    'elif fn == "sigmoid":',
    '    a = 1 / (1 + exp(-z))',
    'elif fn == "tanh":',
    '    a = (exp(z) - exp(-z)) / (exp(z) + exp(-z))',
    'elif fn == "relu":',
    '    a = max(0, z)',
    'elif fn == "leaky_relu":',
    '    a = z if z > 0 else 0.1 * z',
    'slope = derivative(fn, z)  # guides learning',
  ],
  tensorflow: [
    'z = w * x + b              # raw linear score',
    'if fn == "step":',
    '    a = tf.cast(z >= 0.0, tf.float32)',
    'elif fn == "sigmoid":',
    '    a = tf.nn.sigmoid(z)',
    'elif fn == "tanh":',
    '    a = tf.nn.tanh(z)',
    'elif fn == "relu":',
    '    a = tf.nn.relu(z)',
    'elif fn == "leaky_relu":',
    '    a = tf.nn.leaky_relu(z, alpha=0.1)',
    '# tape.gradient(a, z) returns the slope',
  ],
  pytorch: [
    'z = w * x + b              # raw linear score',
    'if fn == "step":',
    '    a = (z >= 0.0).float()',
    'elif fn == "sigmoid":',
    '    a = torch.sigmoid(z)',
    'elif fn == "tanh":',
    '    a = torch.tanh(z)',
    'elif fn == "relu":',
    '    a = torch.relu(z)',
    'elif fn == "leaky_relu":',
    '    a = torch.nn.functional.leaky_relu(z, 0.1)',
    '# a.backward() multiplies by this slope',
  ],
};

export const ACTIVATION_INFO: SimulationInfo = {
  title: 'Activation Functions & Slopes',
  whatYouSee:
    'A neuron feeding its raw sum z into one of five activation functions. The solid teal curve shows the output a = f(z); the dashed curve shows the slope f′(z) used during learning.',
  whyItMatters:
    'Without non-linear activations, even a 100-layer network could only compute a straight line. Choosing an activation with a healthy slope helps gradients flow cleanly when training deep models.',
  everydayExample:
    'Think of a dimmer switch versus a wall toggle: a Step toggle snaps hard from off to on, while Sigmoid and ReLU smoothly adjust brightness so the system can tell “a bit brighter” from “way brighter.”',
};

export const ACTIVATION_STEPS: StepDef<ActivationSimState>[] = [
  {
    id: 'why-bend',
    title: 'Why neurons need a bend',
    shortLabel: 'Why bend',
    tag: 'Concept',
    text:
      'A weighted sum z = w·x + b is always a straight line. Activations bend that line so deep networks can model curves, corners, images, and language.',
    notice:
      'The amber dot shows the exact pair (z, a) produced by the neuron right now.',
    highlights: sameLines([1, 8, 9]),
    simState: { fnId: 'relu', z: 1.5, showDerivative: false, showControls: false },
  },
  {
    id: 'step-sigmoid',
    title: 'From hard Step to smooth Sigmoid',
    shortLabel: 'Sigmoid',
    tag: 'Concept',
    text:
      'The Step function jumps instantaneously from 0 to 1, leaving zero slope almost everywhere. Sigmoid softens that jump into a smooth S-curve—ideal for probabilities between 0 and 1.',
    notice:
      'Turn on slope f′(z) when z is large (like +3 or −3): Sigmoid flattens out and its slope shrinks toward zero.',
    highlights: sameLines([2, 3, 4, 5]),
    simState: { fnId: 'sigmoid', z: 0.0, showDerivative: true, showControls: false },
  },
  {
    id: 'tanh-centered',
    title: 'Tanh centers outputs around zero',
    shortLabel: 'Tanh',
    tag: 'Concept',
    text:
      'Tanh shares Sigmoid’s S-shape but stretches the range to (−1, +1). Negative inputs stay negative and positive inputs stay positive, with a steeper slope of 1.0 right at z = 0.',
    notice:
      'Compare Sigmoid’s max slope (0.25 at z = 0) with Tanh’s max slope (1.00 at z = 0).',
    highlights: sameLines([6, 7, 12]),
    simState: { fnId: 'tanh', z: 0.0, showDerivative: true, showControls: false },
  },
  {
    id: 'relu-leaky',
    title: 'ReLU & Leaky ReLU keep slopes alive',
    shortLabel: 'ReLU',
    tag: 'Concept',
    text:
      'ReLU simply outputs max(0, z): zero for negatives, straight pass-through with slope = 1 for positives. Leaky ReLU adds a tiny 0.1 tilt on the left so negative neurons never fully stall.',
    notice:
      'Because ReLU never saturates on the positive side, it is the default hidden-layer activation in most modern deep networks.',
    highlights: sameLines([8, 9, 10, 11]),
    simState: { fnId: 'leaky_relu', z: -2.0, showDerivative: true, showControls: false },
  },
  {
    id: 'try-slopes',
    title: 'Sweep z and watch the slope',
    shortLabel: 'Try it',
    tag: 'Try it',
    text:
      'Switch between all five functions, drag z from −4 to +4, or press Play to sweep across the curve. Toggle the derivative overlay to see where each function learns fast—and where it flattens out.',
    notice:
      'Notice how Sigmoid at z = +3.5 has almost zero slope, while ReLU at z = +3.5 still has slope 1.00.',
    highlights: sameLines([1, 4, 5, 8, 9, 12]),
    simState: { fnId: 'sigmoid', z: 3.0, showDerivative: true, showControls: true },
  },
  {
    id: 'check-quiz',
    title: 'Check the vanishing slope idea',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'Compare ReLU and Sigmoid at a large positive input like z = +3.5 to answer the final Chapter 02 check!',
    notice:
      'A healthy slope lets gradient-based training keep moving weights efficiently.',
    highlights: sameLines([5, 9, 12]),
    simState: { fnId: 'relu', z: 3.5, showDerivative: true, showControls: true },
    quiz: {
      question: 'Why do deep networks usually prefer ReLU over Sigmoid inside hidden layers?',
      options: [
        'For positive inputs, ReLU keeps a constant slope of 1 instead of flattening toward zero.',
        'ReLU always squashes every output strictly between 0 and 1.',
        'Sigmoid cannot be computed on modern computers.',
        'ReLU removes the need for any weights or biases.',
      ],
      correctIndex: 0,
      passFeedback:
        'Nailed it! Keeping slope = 1 for z > 0 avoids the tiny, vanishing slopes that slow down deep Sigmoid stacks. Chapter 02 is now complete!',
      failFeedback:
        'Try setting z = +3.5 on both Sigmoid and ReLU in the simulator and compare the f′(z) slope readout.',
    },
  },
];
