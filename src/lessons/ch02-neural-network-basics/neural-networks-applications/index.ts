import { LessonModule } from '../../../types/course';
import { APP_CODE, APP_INFO, APP_STEPS, AppSimState } from './content';
import { ApplicationsSimulation } from './Simulation';

export const neuralNetworksApplicationsLesson: LessonModule<AppSimState> = {
  lessonId: 'neural-networks-applications',
  code: APP_CODE,
  info: APP_INFO,
  steps: APP_STEPS,
  Simulation: ApplicationsSimulation,
};
