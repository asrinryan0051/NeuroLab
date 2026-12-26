import { ChapterMeta, LessonMeta } from '../types/course';

interface RawChapter {
  id: string;
  number: string;
  title: string;
  lessons: Array<{ id: string; title: string }>;
}

const RAW_CHAPTERS: RawChapter[] = [
  {
    id: 'ch01',
    number: '01',
    title: 'Foundations',
    lessons: [
      { id: 'tensors-with-numpy', title: 'Tensors with NumPy' },
      { id: 'vectors-matrices-gradients', title: 'Vectors, matrices, gradients' },
      { id: 'train-val-test-bias-variance', title: 'Train, validation, test, bias and variance' },
      { id: 'logistic-regression', title: 'Logistic regression' },
    ],
  },
  {
    id: 'ch02',
    number: '02',
    title: 'Neural network basics',
    lessons: [
      { id: 'neural-networks-applications', title: 'Neural networks and their applications' },
      { id: 'evolution-of-neural-networks', title: 'Evolution of neural networks' },
      { id: 'basic-models-key-terms', title: 'Basic models and key terms' },
      { id: 'perceptron-adaline-supervised', title: 'Perceptron, Adaline, supervised networks' },
      { id: 'activation-functions', title: 'Activation functions' },
    ],
  },
  {
    id: 'ch03',
    number: '03',
    title: 'Training a network',
    lessons: [
      { id: 'history-probabilistic-theory', title: 'History and probabilistic theory of deep learning' },
      { id: 'loss-functions', title: 'Loss functions' },
      { id: 'gradient-learning', title: 'Gradient learning' },
      { id: 'chain-rule-backpropagation', title: 'Chain rule and backpropagation' },
      { id: 'sgd-momentum-adam', title: 'SGD, momentum, Adam' },
      { id: 'weight-initialisation', title: 'Weight initialisation' },
    ],
  },
  {
    id: 'ch04',
    number: '04',
    title: 'Making models generalise',
    lessons: [
      { id: 'augmentation-noise-robustness', title: 'Dataset augmentation and noise robustness' },
      { id: 'early-stopping-bagging-dropout', title: 'Early stopping, bagging, dropout' },
      { id: 'batch-normalisation', title: 'Batch normalisation' },
      { id: 'vc-dimension-neural-nets', title: 'VC dimension and neural nets' },
      { id: 'hyperparameter-tuning-error-analysis', title: 'Hyperparameter tuning and error analysis' },
    ],
  },
  {
    id: 'ch05',
    number: '05',
    title: 'Convolutional networks',
    lessons: [
      { id: 'convolution-and-motivation', title: 'Convolution and its motivation' },
      { id: 'pooling-convolution-variants', title: 'Pooling and convolution variants' },
      { id: 'structured-outputs-data-types', title: 'Structured outputs and data types' },
      { id: 'efficient-convolution-neuroscience', title: 'Efficient convolution and neuroscience basis' },
      { id: 'lenet-to-resnet', title: 'LeNet to ResNet' },
      { id: 'transfer-learning', title: 'Transfer learning' },
      { id: 'object-detection-segmentation', title: 'Object detection and segmentation' },
      { id: 'vision-generation-compression', title: 'Vision, image generation, compression' },
    ],
  },
  {
    id: 'ch06',
    number: '06',
    title: 'Sequence models',
    lessons: [
      { id: 'recurrent-networks', title: 'Recurrent networks' },
      { id: 'recursive-networks', title: 'Recursive networks' },
      { id: 'bidirectional-deep-rnns', title: 'Bidirectional and deep RNNs' },
      { id: 'lstm-and-gru', title: 'LSTM and GRU' },
      { id: 'word-embeddings', title: 'Word embeddings' },
      { id: 'language-processing-applications', title: 'Language processing applications' },
    ],
  },
  {
    id: 'ch07',
    number: '07',
    title: 'Transformers and LLMs',
    lessons: [
      { id: 'attention', title: 'Attention' },
      { id: 'self-attention-multi-head', title: 'Self-attention and multi-head attention' },
      { id: 'the-transformer', title: 'The Transformer' },
      { id: 'tokenisation-tiny-gpt', title: 'Tokenisation and a tiny GPT' },
      { id: 'fine-tuning-and-rag', title: 'Fine-tuning and RAG' },
    ],
  },
  {
    id: 'ch08',
    number: '08',
    title: 'Autoencoders and generative models',
    lessons: [
      { id: 'complete-regularised-autoencoders', title: 'Complete and regularised autoencoders' },
      { id: 'stochastic-encoders-decoders', title: 'Stochastic encoders and decoders' },
      { id: 'contractive-encoders', title: 'Contractive encoders' },
      { id: 'image-generation-compression-ae', title: 'Image generation and compression' },
      { id: 'vae-gan-diffusion', title: 'VAE, GAN, diffusion' },
    ],
  },
  {
    id: 'ch09',
    number: '09',
    title: 'Associative memory and unsupervised networks',
    lessons: [
      { id: 'training-pattern-association', title: 'Training for pattern association' },
      { id: 'auto-heteroassociative-memory', title: 'Auto and heteroassociative memory' },
      { id: 'bidirectional-associative-memory', title: 'Bidirectional associative memory' },
      { id: 'hopfield-iterative-memory', title: 'Hopfield and iterative memory' },
      { id: 'temporal-associative-memory', title: 'Temporal associative memory' },
      { id: 'fixed-weight-competitive-nets', title: 'Fixed-weight competitive nets' },
      { id: 'kohonen-soms', title: 'Kohonen self-organising maps' },
      { id: 'learning-vector-quantisation', title: 'Learning vector quantisation' },
      { id: 'counterpropagation', title: 'Counterpropagation' },
      { id: 'adaptive-resonance-theory', title: 'Adaptive resonance theory' },
    ],
  },
  {
    id: 'ch10',
    number: '10',
    title: 'Spiking networks and ELM',
    lessons: [
      { id: 'spiking-neural-networks', title: 'Spiking neural networks' },
      { id: 'extreme-learning-machine', title: 'Extreme Learning Machine' },
      { id: 'deep-learning-networks-overview', title: 'Deep learning networks overview' },
    ],
  },
  {
    id: 'ch11',
    number: '11',
    title: 'From notebook to product',
    lessons: [
      { id: 'save-and-load-model', title: 'Save and load a model' },
      { id: 'run-model-in-browser', title: 'Run a model in the browser' },
      { id: 'serve-model-through-api', title: 'Serve a model through an API' },
    ],
  },
];

let globalCounter = 0;

export const COURSE_CHAPTERS: ChapterMeta[] = RAW_CHAPTERS.map((ch) => ({
  id: ch.id,
  number: ch.number,
  title: ch.title,
  lessons: ch.lessons.map((lesson, idx): LessonMeta => {
    globalCounter += 1;
    return {
      id: lesson.id,
      chapterId: ch.id,
      globalIndex: globalCounter,
      chapterIndex: idx + 1,
      title: lesson.title,
    };
  }),
}));

export const ALL_LESSONS: LessonMeta[] = COURSE_CHAPTERS.flatMap((ch) => ch.lessons);

export const TOTAL_LESSONS = ALL_LESSONS.length;

export const LESSON_BY_ID: Record<string, LessonMeta> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);

export const CHAPTER_BY_ID: Record<string, ChapterMeta> = Object.fromEntries(
  COURSE_CHAPTERS.map((ch) => [ch.id, ch])
);
