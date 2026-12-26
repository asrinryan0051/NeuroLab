import { LessonModule } from '../../../types/course';
import { VMG_CODE, VMG_INFO, VMG_STEPS, VmgSimState } from './content';
import { VectorsMatricesGradientsSimulation } from './Simulation';

export const vectorsMatricesGradientsLesson: LessonModule<VmgSimState> = {
  lessonId: 'vectors-matrices-gradients',
  code: VMG_CODE,
  info: VMG_INFO,
  steps: VMG_STEPS,
  Simulation: VectorsMatricesGradientsSimulation,
};
