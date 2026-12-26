import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { sameLines } from './math';

export interface VmgSimState {
  x1: number;
  x2: number;
  w: number;
  lr: number;
  focusPart: 'none' | 'mat' | 'loss' | 'grad' | 'update';
  showControls: boolean;
}

export const VMG_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    'x = [x1, x2]                   # input vector',
    'A = [[1.2, -0.5], [0.4, 1.0]]  # weight matrix',
    'y[0] = A[0,0]*x[0] + A[0,1]*x[1]',
    'y[1] = A[1,0]*x[0] + A[1,1]*x[1]',
    'y = matmul(A, x)               # 2D vector out',
    '# --- Gradient descent on L(w) ---',
    'w = initial_w; lr = 0.25',
    'L = (w - 1.5)**2               # loss curve',
    'grad = 2 * (w - 1.5)           # slope dL/dw',
    '  # positive slope -> move left',
    'w = w - lr * grad              # step downhill',
    '  # repeat until slope ≈ 0 at bottom',
  ],
  tensorflow: [
    'x = tf.constant([x1, x2])      # input vector',
    'A = tf.constant([[1.2, -0.5], [0.4, 1.0]])',
    '# Row 0 dot x -> y[0]',
    '# Row 1 dot x -> y[1]',
    'y = tf.linalg.matvec(A, x)     # matrix @ vec',
    '# --- GradientTape on L(w) ---',
    'w = tf.Variable(initial_w)',
    'with tf.GradientTape() as tape: L = (w - 1.5)**2',
    'grad = tape.gradient(L, w)     # exact slope',
    '  # positive slope -> move left',
    'w.assign_sub(lr * grad)        # step downhill',
    '  # repeat until slope ≈ 0 at bottom',
  ],
  pytorch: [
    'x = torch.tensor([x1, x2])     # input vector',
    'A = torch.tensor([[1.2, -0.5], [0.4, 1.0]])',
    '# Row 0 dot x -> y[0]',
    '# Row 1 dot x -> y[1]',
    'y = A @ x                      # matrix @ vec',
    '# --- Autograd on L(w) ---',
    'w = torch.tensor(initial_w, requires_grad=True)',
    'L = (w - 1.5) ** 2             # loss curve',
    'L.backward(); grad = w.grad    # exact slope',
    '  # positive slope -> move left',
    'with torch.no_grad(): w -= lr * grad',
    '  # repeat until slope ≈ 0 at bottom',
  ],
};

export const VMG_INFO: SimulationInfo = {
  title: 'Vectors, Matrices & Gradients',
  whatYouSee:
    'On the left: a 2×2 matrix A multiplying an input vector x to produce y = Ax. On the right: a bowl-shaped loss curve L(w) = (w − 1.5)² where the amber tangent line shows the slope (gradient) guiding each downhill step.',
  whyItMatters:
    'Deep learning alternates between two core operations: forward matrix multiplication (predicting) and gradients (learning which way to nudge every weight to lower loss).',
  everydayExample:
    'Imagine standing blindfolded on a smooth valley hillside: the matrix transform describes where you look, and the gradient is the slope under your boots telling you which direction leads downhill.',
};

export const VMG_STEPS: StepDef<VmgSimState>[] = [
  {
    id: 'mat-vec',
    title: 'Matrix × vector runs dot products',
    shortLabel: 'Matrix A·x',
    tag: 'Concept',
    text:
      'Every neural network layer multiplies a matrix of weights `A` by an input vector `x`. Each row of `A` takes a dot product with `x` to produce one entry of the output vector `y`.',
    notice:
      'Tap Row 0 or Row 1 on the left diagram to see which pair of weights creates y[0] and y[1].',
    highlights: sameLines([1, 2, 3, 4, 5]),
    simState: { x1: 1.0, x2: 0.5, w: -0.6, lr: 0.25, focusPart: 'mat', showControls: false },
  },
  {
    id: 'loss-bowl',
    title: 'Turn errors into a landscape',
    shortLabel: 'Loss L(w)',
    tag: 'Concept',
    text:
      'To improve a weight `w`, we plot its loss as a curve: `L(w) = (w − 1.5)²`. High up on either wall means big error; the valley bottom at `w = 1.5` means zero error.',
    notice:
      'The amber ball sits at your current `w`. Its height on the curve equals `L(w)`.',
    highlights: sameLines([7, 8]),
    simState: { x1: 1.0, x2: 0.5, w: -0.6, lr: 0.25, focusPart: 'loss', showControls: false },
  },
  {
    id: 'gradient-slope',
    title: 'The gradient points uphill',
    shortLabel: 'Slope',
    tag: 'Concept',
    text:
      'The derivative `dL/dw = 2(w − 1.5)` is the slope of the tangent line right under the ball. On the left wall, slope is negative; on the right wall, slope is positive.',
    notice:
      'Subtracting `lr * grad` always steps *opposite* the slope—straight downhill toward `w = 1.5`.',
    highlights: sameLines([9, 10]),
    simState: { x1: 1.0, x2: 0.5, w: -0.6, lr: 0.25, focusPart: 'grad', showControls: false },
  },
  {
    id: 'try-descent',
    title: 'Watch gradient descent step downhill',
    shortLabel: 'Step down',
    tag: 'Try it',
    text:
      'Press Play or Step to run `w ← w − lr · grad` repeatedly. Try pushing `lr` above `0.8` to see the ball overshoot back and forth across the valley!',
    notice:
      'Big steps near the walls automatically shrink as the slope flattens near `w = 1.5`.',
    highlights: sameLines([8, 9, 11, 12]),
    simState: { x1: 1.0, x2: 0.5, w: -0.6, lr: 0.25, focusPart: 'update', showControls: true },
  },
  {
    id: 'try-both',
    title: 'Adjust vector x and learning rate',
    shortLabel: 'Experiment',
    tag: 'Try it',
    text:
      'Drag `x₁` and `x₂` to see the matrix-vector output `y = A·x` recompute immediately, or drag `w` to the right wall (`w = 3.5`) and verify the slope flips positive!',
    notice:
      'Try setting `lr = 0.95` and clicking Step—watch overshooting happen live.',
    highlights: sameLines([1, 5, 9, 11]),
    simState: { x1: -0.5, x2: 1.2, w: 3.4, lr: 0.25, focusPart: 'none', showControls: true },
  },
  {
    id: 'check-quiz',
    title: 'Check which way the step goes',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'When `w = 3.5`, the loss curve slopes uphill to the right (`grad = +4.0`). Which direction does `w ← w − lr · grad` move `w`?',
    notice:
      'Subtracting a positive number pulls `w` left, toward the valley minimum.',
    highlights: sameLines([9, 10, 11]),
    simState: { x1: 1.0, x2: 0.5, w: 3.5, lr: 0.25, focusPart: 'grad', showControls: true },
    quiz: {
      question: 'If the gradient dL/dw at w = 3.5 is +4.0, what happens after w = w − lr · grad (with lr = 0.25)?',
      options: [
        'w decreases by 1.0 to 2.5 (moves left, downhill).',
        'w increases by 1.0 to 4.5 (moves right, uphill).',
        'w stays unchanged at 3.5.',
        'w instantly resets to 0.0.',
      ],
      correctIndex: 0,
      passFeedback:
        'Spot on! 3.5 − 0.25 × 4.0 = 2.5, moving smoothly down the curve toward 1.5.',
      failFeedback:
        'Drag w to 3.5 and press Step in the simulation to watch the exact arithmetic.',
    },
  },
];
