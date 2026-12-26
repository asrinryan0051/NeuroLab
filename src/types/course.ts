export type CodeTab = 'pseudocode' | 'tensorflow' | 'pytorch';

export type StepTag = 'Concept' | 'Try it' | 'Check';

export interface ChapterMeta {
  id: string;
  number: string; // '01' .. '11'
  title: string;
  lessons: LessonMeta[];
}

export interface LessonMeta {
  id: string;
  chapterId: string;
  globalIndex: number; // 1 .. 60
  chapterIndex: number; // 1 .. N in chapter
  title: string;
}

export interface SimulationInfo {
  title: string;
  whatYouSee: string;
  whyItMatters: string;
  everydayExample: string;
}

export interface QuizDef {
  question: string;
  options: string[];
  correctIndex: number;
  passFeedback: string;
  failFeedback: string;
}

export interface CodeHighlights {
  pseudocode: number[];
  tensorflow: number[];
  pytorch: number[];
}

export interface StepDef<TSimState = Record<string, unknown>> {
  id: string;
  title: string;
  shortLabel: string;
  tag: StepTag;
  text: string;
  notice: string;
  highlights: CodeHighlights;
  simState: TSimState;
  quiz?: QuizDef;
}

export interface TraceEvent {
  id: string;
  label: string;
  activePart: string; // identifier for diagram amber highlighting
  highlights: CodeHighlights;
}

export interface SimulationProps<TSimState = Record<string, unknown>> {
  stepIndex: number;
  stepState: TSimState;
  info: SimulationInfo;
  onOpenInfo: () => void;
  onTraceHighlight: (event: TraceEvent | null) => void;
  onStepReady?: (advance: boolean) => void;
}

export interface LessonModule<TSimState = Record<string, unknown>> {
  lessonId: string;
  code: Record<CodeTab, string[]>;
  info: SimulationInfo;
  steps: StepDef<TSimState>[];
  Simulation: React.ComponentType<SimulationProps<TSimState>>;
}

export interface CourseProgress {
  passedLessons: Record<string, boolean>;
  lastStepByLesson: Record<string, number>;
  lastLessonId: string | null;
}

export type ThemeMode = 'light' | 'dark';
