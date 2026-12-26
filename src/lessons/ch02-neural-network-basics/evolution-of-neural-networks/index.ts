import { LessonModule } from '../../../types/course';
import { EVOLUTION_CODE, EVOLUTION_INFO, EVOLUTION_STEPS, EvolutionSimState } from './content';
import { EvolutionSimulation } from './Simulation';

export const evolutionOfNeuralNetworksLesson: LessonModule<EvolutionSimState> = {
  lessonId: 'evolution-of-neural-networks',
  code: EVOLUTION_CODE,
  info: EVOLUTION_INFO,
  steps: EVOLUTION_STEPS,
  Simulation: EvolutionSimulation,
};
