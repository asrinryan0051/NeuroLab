import { LessonModule } from '../../../types/course';
import { SPLIT_CODE, SPLIT_INFO, SPLIT_STEPS, SplitSimState } from './content';
import { SplitBiasVarianceSimulation } from './Simulation';

export const trainValTestBiasVarianceLesson: LessonModule<SplitSimState> = {
  lessonId: 'train-val-test-bias-variance',
  code: SPLIT_CODE,
  info: SPLIT_INFO,
  steps: SPLIT_STEPS,
  Simulation: SplitBiasVarianceSimulation,
};
