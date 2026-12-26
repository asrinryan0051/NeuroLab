import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { TensorOp, TensorRank, sameLines } from './math';

export interface TensorSimState {
  rank: TensorRank;
  op: TensorOp;
  scale: number;
  showControls: boolean;
}

export const TENSOR_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    'scalar = 7                        # 0D shape ()',
    'vec = [2, 5, 1, 4]                # 1D shape (4,)',
    'mat = [[1, 2, 3], [4, 5, 6]]      # 2D shape (2, 3)',
    'print(mat.ndim, mat.shape)        # 2, (2, 3)',
    'batch = stack(mat, mat2)          # 3D shape (2, 2, 3)',
    'scaled = t * k                    # broadcast scale',
    'trans = mat.T                     # axes swapped (3, 2)',
    '  # item (r, c) moves to (c, r)',
    'flat_or_new = x.reshape(new_shape)',
    'collapsed = x.sum(axis=0)         # drop axis 0',
    '  # adds matching slots across axis 0',
    'total_elements = x.size           # product of shape',
  ],
  tensorflow: [
    'scalar = tf.constant(7.0)         # 0D shape ()',
    'vec = tf.constant([2., 5., 1., 4.]) # (4,)',
    'mat = tf.constant([[1., 2., 3.], [4., 5., 6.]])',
    'print(mat.ndim, mat.shape)        # 2, (2, 3)',
    'batch = tf.stack([mat, mat2])     # (2, 2, 3)',
    'scaled = t * k                    # broadcast scale',
    'trans = tf.transpose(mat)         # shape (3, 2)',
    '  # item (r, c) moves to (c, r)',
    'new_t = tf.reshape(x, new_shape)',
    'collapsed = tf.reduce_sum(x, axis=0)',
    '  # adds matching slots across axis 0',
    'total_elements = tf.size(x)',
  ],
  pytorch: [
    'scalar = torch.tensor(7.0)        # 0D shape ()',
    'vec = torch.tensor([2., 5., 1., 4.]) # (4,)',
    'mat = torch.tensor([[1., 2., 3.], [4., 5., 6.]])',
    'print(mat.ndim, mat.shape)        # 2, (2, 3)',
    'batch = torch.stack([mat, mat2])  # (2, 2, 3)',
    'scaled = t * k                    # broadcast scale',
    'trans = mat.T                     # shape (3, 2)',
    '  # item (r, c) moves to (c, r)',
    'new_t = x.reshape(new_shape)',
    'collapsed = x.sum(dim=0)          # drop dim 0',
    '  # adds matching slots across dim 0',
    'total_elements = x.numel()',
  ],
};

export const TENSOR_INFO: SimulationInfo = {
  title: 'Tensors, Shapes & Axes',
  whatYouSee:
    'A visual grid of numbers growing from a single scalar (0D) to a vector (1D), matrix (2D), and stacked batch tensor (3D). Tapping any operation rearranges or reduces the cells in real time.',
  whyItMatters:
    'Nearly every bug in deep learning starts as a shape mismatch. Being able to picture shape, ndim, transpose, reshape, and sum(axis=0) makes neural network code dramatically easier to read and debug.',
  everydayExample:
    'A single pixel brightness is a scalar. A row of pixels is a vector. A grayscale photo is a 2D matrix (height × width). A batch of photos is a 3D or 4D tensor stacked like pages in a notebook.',
};

export const TENSOR_STEPS: StepDef<TensorSimState>[] = [
  {
    id: 'scalar-vector',
    title: 'Scalars and vectors',
    shortLabel: '0D & 1D',
    tag: 'Concept',
    text:
      'In NumPy, TensorFlow, and PyTorch, every number lives inside a tensor. A single number has 0 dimensions (shape `()`). A list of 4 numbers is a 1D vector with shape `(4,)`.',
    notice:
      'Watch `ndim` and `shape` update cleanly in the readout strip whenever you switch ranks.',
    highlights: sameLines([1, 2]),
    simState: { rank: 1, op: 'none', scale: 1, showControls: false },
  },
  {
    id: 'matrix-2d',
    title: 'Matrices arrange rows and columns',
    shortLabel: '2D Matrix',
    tag: 'Concept',
    text:
      'Stack rows together and you get a 2D matrix of shape `(2, 3)`—2 rows (axis 0) by 3 columns (axis 1), containing 2 × 3 = 6 values. Tap any cell to inspect its value and flat index.',
    notice:
      'The first number in shape is always rows (axis 0); the second is columns (axis 1).',
    highlights: sameLines([3, 4, 12]),
    simState: { rank: 2, op: 'none', scale: 1, showControls: false },
  },
  {
    id: 'tensor-3d',
    title: 'Stack matrices into a 3D tensor',
    shortLabel: '3D Batch',
    tag: 'Concept',
    text:
      'Deep learning rarely handles one example at a time. Stacking two `(2, 3)` matrices produces a 3D tensor of shape `(2, 2, 3)`—12 numbers organized as batch × rows × columns.',
    notice:
      'Adding a leading dimension (batch) is how models process dozens of examples in parallel.',
    highlights: sameLines([5, 12]),
    simState: { rank: 3, op: 'none', scale: 1, showControls: false },
  },
  {
    id: 'transpose-reshape',
    title: 'Transpose vs reshape',
    shortLabel: 'Transpose',
    tag: 'Try it',
    text:
      'Transpose (`.T`) swaps axes so element `(row, col)` moves to `(col, row)`. Reshape reflows the exact same 6 numbers in reading order into a new shape without swapping axes!',
    notice:
      'Compare Transpose vs Reshape on the 2D `(2, 3)` matrix below—both produce shape `(3, 2)`, yet the cell order differs!',
    highlights: sameLines([7, 8, 9]),
    simState: { rank: 2, op: 'transpose', scale: 1, showControls: true },
  },
  {
    id: 'broadcast-reduce',
    title: 'Broadcast scale and sum(axis=0)',
    shortLabel: 'Axis ops',
    tag: 'Try it',
    text:
      'Multiplying a tensor by a single number `k` broadcasts `k` to every cell at once. Summing along `axis=0` collapses the first dimension by adding matching slots together.',
    notice:
      'Watch a `(2, 3)` matrix collapse to `(3,)`, or a `(2, 2, 3)` batch collapse to `(2, 3)`.',
    highlights: sameLines([6, 10, 11]),
    simState: { rank: 2, op: 'sum0', scale: 2, showControls: true },
  },
  {
    id: 'check-quiz',
    title: 'Check tensor shapes',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'Try `Sum axis=0` on the 3D `(2, 2, 3)` tensor, then answer one quick question to complete this lesson.',
    notice:
      'Whichever axis you sum over disappears from the resulting shape.',
    highlights: sameLines([4, 5, 10]),
    simState: { rank: 3, op: 'sum0', scale: 1, showControls: true },
    quiz: {
      question: 'If a tensor has shape (2, 2, 3), what is the shape of x.sum(axis=0)?',
      options: ['(2, 3)', '(2, 2)', '(3,)', '(12,)'],
      correctIndex: 0,
      passFeedback:
        'Right! Summing across axis 0 removes the first dimension (2), leaving a (2, 3) matrix.',
      failFeedback:
        'Select 3D and click Sum axis=0 in the simulation to watch the leading dimension collapse.',
    },
  },
];
