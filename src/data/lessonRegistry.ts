import { logisticRegressionLesson } from '../lessons/ch01-foundations/logistic-regression';
import { tensorsWithNumpyLesson } from '../lessons/ch01-foundations/tensors-with-numpy';
import { trainValTestBiasVarianceLesson } from '../lessons/ch01-foundations/train-val-test-bias-variance';
import { vectorsMatricesGradientsLesson } from '../lessons/ch01-foundations/vectors-matrices-gradients';
import { activationFunctionsLesson } from '../lessons/ch02-neural-network-basics/activation-functions';
import { basicModelsKeyTermsLesson } from '../lessons/ch02-neural-network-basics/basic-models-key-terms';
import { evolutionOfNeuralNetworksLesson } from '../lessons/ch02-neural-network-basics/evolution-of-neural-networks';
import { neuralNetworksApplicationsLesson } from '../lessons/ch02-neural-network-basics/neural-networks-applications';
import { perceptronAdalineLesson } from '../lessons/ch02-neural-network-basics/perceptron-adaline-supervised';
import { LessonModule } from '../types/course';

// Registry of completed interactive lessons.
// Add each new lesson here as chapters are built.
const LESSON_REGISTRY: Record<string, LessonModule<any>> = {
  // Chapter 01: Foundations
  'tensors-with-numpy': tensorsWithNumpyLesson,
  'vectors-matrices-gradients': vectorsMatricesGradientsLesson,
  'train-val-test-bias-variance': trainValTestBiasVarianceLesson,
  'logistic-regression': logisticRegressionLesson,

  // Chapter 02: Neural network basics
  'neural-networks-applications': neuralNetworksApplicationsLesson,
  'evolution-of-neural-networks': evolutionOfNeuralNetworksLesson,
  'basic-models-key-terms': basicModelsKeyTermsLesson,
  'perceptron-adaline-supervised': perceptronAdalineLesson,
  'activation-functions': activationFunctionsLesson,
};

export function getLessonModule(lessonId: string): LessonModule<any> | null {
  return LESSON_REGISTRY[lessonId] ?? null;
}

export function hasLessonModule(lessonId: string): boolean {
  return Boolean(LESSON_REGISTRY[lessonId]);
}
