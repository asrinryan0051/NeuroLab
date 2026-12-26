import { LessonModule } from '../../../types/course';
import {
  PERCEPTRON_CODE,
  PERCEPTRON_INFO,
  PERCEPTRON_STEPS,
  PerceptronSimState,
} from './content';
import { PerceptronAdalineSimulation } from './Simulation';

export const perceptronAdalineLesson: LessonModule<PerceptronSimState> = {
  lessonId: 'perceptron-adaline-supervised',
  code: PERCEPTRON_CODE,
  info: PERCEPTRON_INFO,
  steps: PERCEPTRON_STEPS,
  Simulation: PerceptronAdalineSimulation,
};
