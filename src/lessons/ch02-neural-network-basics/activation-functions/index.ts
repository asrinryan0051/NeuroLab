import { LessonModule } from '../../../types/course';
import {
  ACTIVATION_CODE,
  ACTIVATION_INFO,
  ACTIVATION_STEPS,
  ActivationSimState,
} from './content';
import { ActivationFunctionsSimulation } from './Simulation';

export const activationFunctionsLesson: LessonModule<ActivationSimState> = {
  lessonId: 'activation-functions',
  code: ACTIVATION_CODE,
  info: ACTIVATION_INFO,
  steps: ACTIVATION_STEPS,
  Simulation: ActivationFunctionsSimulation,
};
