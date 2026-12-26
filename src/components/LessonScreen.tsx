import { useCallback, useEffect, useState } from 'react';
import { TOTAL_LESSONS } from '../data/courseCatalog';
import { ChapterMeta, CodeTab, LessonMeta, LessonModule, StepTag, TraceEvent } from '../types/course';
import { CodeCard } from './CodeCard';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';
import { InfoSheet } from './InfoSheet';
import { QuizCard } from './QuizCard';
import { StepTrack } from './StepTrack';

interface LessonScreenProps<TSimState> {
  chapter: ChapterMeta;
  lessonMeta: LessonMeta;
  lessonModule: LessonModule<TSimState>;
  initialStep: number;
  isPassed: boolean;
  codeTab: CodeTab;
  onCodeTabChange: (tab: CodeTab) => void;
  onStepChange: (stepIndex: number) => void;
  onPassQuiz: () => void;
  nextLessonMeta: LessonMeta | null;
  canOpenNextLesson: boolean;
  onOpenNextLesson: () => void;
}

const TAG_CLASS: Record<StepTag, string> = {
  Concept: 'step-tag tag-concept',
  'Try it': 'step-tag tag-try',
  Check: 'step-tag tag-check',
};

export function LessonScreen<TSimState>({
  chapter,
  lessonMeta,
  lessonModule,
  initialStep,
  isPassed,
  codeTab,
  onCodeTabChange,
  onStepChange,
  onPassQuiz,
  nextLessonMeta,
  canOpenNextLesson,
  onOpenNextLesson,
}: LessonScreenProps<TSimState>) {
  const maxStep = lessonModule.steps.length - 1;
  const safeInitial = Math.min(Math.max(initialStep, 0), maxStep);
  const [stepIndex, setStepIndex] = useState(safeInitial);
  const [infoOpen, setInfoOpen] = useState(false);
  const [traceEvent, setTraceEvent] = useState<TraceEvent | null>(null);

  useEffect(() => {
    setStepIndex(Math.min(Math.max(initialStep, 0), maxStep));
    setTraceEvent(null);
  }, [lessonMeta.id, initialStep, maxStep]);

  const goToStep = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, 0), maxStep);
      setStepIndex(clamped);
      setTraceEvent(null);
      onStepChange(clamped);
    },
    [maxStep, onStepChange]
  );

  const step = lessonModule.steps[stepIndex];
  const nextStep = stepIndex < maxStep ? lessonModule.steps[stepIndex + 1] : null;
  const Simulation = lessonModule.Simulation;

  const handleTrace = useCallback((event: TraceEvent | null) => {
    setTraceEvent(event);
  }, []);

  return (
    <main className="lesson-page">
      <div className="lesson-meta">
        <div className="lesson-eyebrow">
          <span className="lesson-chapter-badge">
            Chapter {chapter.number} · {chapter.title}
          </span>
          <span>
            Lesson {lessonMeta.globalIndex} of {TOTAL_LESSONS}
          </span>
        </div>
        <h1 className="lesson-title">{lessonMeta.title}</h1>
      </div>

      <div className="lesson-layout">
        {/* Simulation panel: pinned at top on mobile, left sticky column on desktop */}
        <div className="lesson-sim-col">
          <Simulation
            stepIndex={stepIndex}
            stepState={step.simState}
            info={lessonModule.info}
            onOpenInfo={() => setInfoOpen(true)}
            onTraceHighlight={handleTrace}
          />
        </div>

        {/* Step card, Step track, and Code card */}
        <div className="lesson-content-col">
          <article className="card step-card">
            <div className="step-card-top">
              <span className="step-counter">
                Step {stepIndex + 1} of {lessonModule.steps.length}
              </span>
              <span className={TAG_CLASS[step.tag]}>{step.tag}</span>
            </div>

            <h2 className="step-title">{step.title}</h2>
            <p className="step-text">{step.text}</p>

            {step.quiz && (
              <QuizCard
                key={`${lessonMeta.id}-${step.id}`}
                quiz={step.quiz}
                alreadyPassed={isPassed}
                onPass={onPassQuiz}
              />
            )}

            <div className="notice-box">
              <span className="notice-label">Notice</span>
              <p className="notice-text">{step.notice}</p>
            </div>
          </article>

          <StepTrack
            steps={lessonModule.steps}
            currentIndex={stepIndex}
            onSelectStep={goToStep}
          />

          <CodeCard
            code={lessonModule.code}
            activeTab={codeTab}
            onTabChange={onCodeTabChange}
            stepHighlights={step.highlights}
            traceHighlights={traceEvent?.highlights ?? null}
            traceLabel={traceEvent?.label ?? null}
          />
        </div>
      </div>

      {/* Fixed Bottom Navigation Bar */}
      <nav className="bottom-bar" aria-label="Lesson step navigation">
        <div className="bottom-bar-inner">
          <button
            type="button"
            className="nav-btn nav-btn-back"
            disabled={stepIndex === 0}
            onClick={() => goToStep(stepIndex - 1)}
          >
            <ChevronLeftIcon size={16} />
            <span>Back</span>
          </button>

          {nextStep ? (
            <button
              type="button"
              className="nav-btn nav-btn-next"
              onClick={() => goToStep(stepIndex + 1)}
            >
              <span className="nav-btn-next-label">Next: {nextStep.shortLabel}</span>
              <ChevronRightIcon size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="nav-btn nav-btn-next"
              disabled={!nextLessonMeta || !canOpenNextLesson}
              onClick={onOpenNextLesson}
            >
              <span className="nav-btn-next-label">
                {nextLessonMeta && canOpenNextLesson
                  ? `Next lesson: ${nextLessonMeta.title}`
                  : isPassed
                    ? 'Lesson complete'
                    : 'Pass the check to finish'}
              </span>
              <ChevronRightIcon size={16} />
            </button>
          )}
        </div>
      </nav>

      <InfoSheet open={infoOpen} info={lessonModule.info} onClose={() => setInfoOpen(false)} />
    </main>
  );
}
