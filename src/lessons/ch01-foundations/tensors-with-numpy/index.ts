import { LessonModule } from '../../../types/course';
import { TENSOR_CODE, TENSOR_INFO, TENSOR_STEPS, TensorSimState } from './content';
import { TensorsSimulation } from './Simulation';

export const tensorsWithNumpyLesson: LessonModule<TensorSimState> = {
  lessonId: 'tensors-with-numpy',
  code: TENSOR_CODE,
  info: TENSOR_INFO,
  steps: TENSOR_STEPS,
  Simulation: TensorsSimulation,
};
