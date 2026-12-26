import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { sameLines } from './math';

export interface LogisticSimState {
  w: number;
  b: number;
  lr: number;
  queryX: number;
  showControls: boolean;
}

export const LOGISTIC_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    'x, y = signal_strength, detected  # y in {0, 1}',
    'w = weight; b = bias; lr = 0.6',
    'z = w * x + b                     # linear score',
    'p = 1 / (1 + exp(-z))             # prob P(y=1)',
    'loss = -mean(y*log(p) + (1-y)*log(1-p))',
    '  # binary cross-entropy (log loss)',
    'err = p - y                       # simple error',
    'dw = mean(err * x)',
    'db = mean(err)',
    'w = w - lr * dw',
    'b = b - lr * db',
    'pred = 1 if p >= 0.5 else 0       # boundary -b/w',
  ],
  tensorflow: [
    'x, y = signal_strength, detected  # y in {0, 1}',
    'w = tf.Variable(weight); b = tf.Variable(bias)',
    'z = w * x + b                     # logits',
    'p = tf.nn.sigmoid(z)              # prob P(y=1)',
    'loss = tf.reduce_mean(tf.keras.losses.binary_crossentropy(y, p))',
    '  # binary cross-entropy (log loss)',
    'err = p - y',
    'dw = tf.reduce_mean(err * x)',
    'db = tf.reduce_mean(err)',
    'w.assign_sub(lr * dw)',
    'b.assign_sub(lr * db)',
    'pred = tf.cast(p >= 0.5, tf.int32)',
  ],
  pytorch: [
    'x, y = signal_strength, detected  # y in {0, 1}',
    'w = torch.tensor(weight); b = torch.tensor(bias)',
    'z = w * x + b                     # logits',
    'p = torch.sigmoid(z)              # prob P(y=1)',
    'loss = torch.nn.functional.binary_cross_entropy(p, y)',
    '  # binary cross-entropy (log loss)',
    'err = p - y',
    'dw = (err * x).mean()',
    'db = err.mean()',
    'w = w - lr * dw',
    'b = b - lr * db',
    'pred = (p >= 0.5).int()',
  ],
};

export const LOGISTIC_INFO: SimulationInfo = {
  title: 'Logistic Regression Classifier',
  whatYouSee:
    'A smooth S-shaped sigmoid curve p = σ(w·x + b) predicting the probability that each input belongs to class 1 (teal dots) rather than class 0 (indigo rings). The dashed line marks p = 0.5 (the decision boundary at x = −b/w).',
  whyItMatters:
    'Logistic regression is literally a single neuron with a sigmoid activation and cross-entropy loss. Mastering it makes every deep classifier—from image taggers to language heads—immediately familiar.',
  everydayExample:
    'Think of a spam filter estimating the chance a message is junk: 0.94 means almost certainly spam, 0.08 means safe, and 0.50 is the dividing line.',
};

export const LOGISTIC_STEPS: StepDef<LogisticSimState>[] = [
  {
    id: 'linear-to-prob',
    title: 'From straight score to probability',
    shortLabel: 'Sigmoid',
    tag: 'Concept',
    text:
      'A straight line `z = w·x + b` shoots past 0 and 1. Logistic regression wraps it in the sigmoid function `p = 1 / (1 + e⁻ᶻ)` so every output is a clean probability between 0 and 1.',
    notice:
      'The teal S-curve turns raw signal strength `x` into `P(y = 1)`.',
    highlights: sameLines([1, 2, 3, 4]),
    simState: { w: 1.6, b: -4.6, lr: 0.6, queryX: 3.0, showControls: false },
  },
  {
    id: 'decision-boundary',
    title: 'The 0.5 decision boundary',
    shortLabel: 'Boundary',
    tag: 'Concept',
    text:
      'When `z = 0`, sigmoid outputs exactly `p = 0.5`. Solving `w·x + b = 0` gives the dividing line `x = −b / w`. Left of the line predicts `0`; right predicts `1`.',
    notice:
      'Tap any dot on the chart to inspect its predicted probability and error.',
    highlights: sameLines([3, 4, 12]),
    simState: { w: 1.6, b: -4.6, lr: 0.6, queryX: 2.9, showControls: false },
  },
  {
    id: 'cross-entropy',
    title: 'Why cross-entropy beats raw guesses',
    shortLabel: 'Log loss',
    tag: 'Concept',
    text:
      'Binary cross-entropy punishes confident mistakes steeply: predicting `p = 0.02` when the true label is `1` creates a huge loss spike, while predicting `p = 0.98` produces near-zero loss.',
    notice:
      'Despite the logs inside the loss, its gradient simplifies cleanly to `err = p − y`!',
    highlights: sameLines([5, 6, 7, 8, 9]),
    simState: { w: 0.4, b: -0.6, lr: 0.6, queryX: 3.0, showControls: false },
  },
  {
    id: 'try-train',
    title: 'Watch logistic regression learn',
    shortLabel: 'Train live',
    tag: 'Try it',
    text:
      'Start from a flat bad curve (`w = 0.4, b = -0.6`) and press **Train** or **Step**. Watch `w` steepen and `b` shift so the S-curve snaps cleanly between the indigo `0` rings and teal `1` dots while log loss drops!',
    notice:
      'Every step runs real gradients `dw = mean((p − y)·x)` and `db = mean(p − y)` in TypeScript.',
    highlights: sameLines([7, 8, 9, 10, 11]),
    simState: { w: 0.4, b: -0.6, lr: 0.7, queryX: 3.0, showControls: true },
  },
  {
    id: 'try-probe',
    title: 'Probe new inputs along the curve',
    shortLabel: 'Probe x',
    tag: 'Try it',
    text:
      'Drag the **query x** slider to move the amber probe dot along the S-curve, or tune `w` (steepness) and `b` (left/right shift) manually to see how the boundary `−b / w` moves.',
    notice:
      'Higher `w` makes the S-curve sharper—turning uncertain guesses near the middle into confident probabilities.',
    highlights: sameLines([2, 3, 4, 12]),
    simState: { w: 2.2, b: -6.4, lr: 0.6, queryX: 3.0, showControls: true },
  },
  {
    id: 'check-quiz',
    title: 'Check your Chapter 01 mastery',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'Verify what output value sits right on logistic regression’s standard decision boundary to finish Chapter 01 and unlock Chapter 02!',
    notice:
      'Passing all 4 lessons in Chapter 01 unlocks Chapter 02 automatically for every learner.',
    highlights: sameLines([3, 4, 12]),
    simState: { w: 2.2, b: -6.4, lr: 0.6, queryX: 2.9, showControls: true },
    quiz: {
      question: 'At what linear score z does sigmoid output exactly p = 0.5 (the decision boundary)?',
      options: ['z = 0', 'z = 1', 'z = −1', 'z = 0.5'],
      correctIndex: 0,
      passFeedback:
        'Correct! 1 / (1 + e⁰) = 1 / 2 = 0.5. Chapter 01: Foundations is complete—Chapter 02 is now unlocked!',
      failFeedback:
        'Remember line 4: plug z = 0 into 1 / (1 + exp(-z)) and watch the amber dot on the curve.',
    },
  },
];
