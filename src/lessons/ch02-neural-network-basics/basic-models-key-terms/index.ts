import { LessonModule } from '../../../types/course';
import {
  BASIC_MODELS_CODE,
  BASIC_MODELS_INFO,
  BASIC_MODELS_STEPS,
  BasicModelsSimState,
} from './content';
import { BasicModelsSimulation } from './Simulation';

export const basicModelsKeyTermsLesson: LessonModule<BasicModelsSimState> = {
  lessonId: 'basic-models-key-terms',
  code: BASIC_MODELS_CODE,
  info: BASIC_MODELS_INFO,
  steps: BASIC_MODELS_STEPS,
  Simulation: BasicModelsSimulation,
};
