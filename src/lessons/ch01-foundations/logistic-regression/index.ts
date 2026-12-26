import { LessonModule } from '../../../types/course';
import { LOGISTIC_CODE, LOGISTIC_INFO, LOGISTIC_STEPS, LogisticSimState } from './content';
import { LogisticRegressionSimulation } from './Simulation';

export const logisticRegressionLesson: LessonModule<LogisticSimState> = {
  lessonId: 'logistic-regression',
  code: LOGISTIC_CODE,
  info: LOGISTIC_INFO,
  steps: LOGISTIC_STEPS,
  Simulation: LogisticRegressionSimulation,
};
