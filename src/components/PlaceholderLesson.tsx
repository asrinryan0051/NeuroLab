import { TOTAL_LESSONS } from '../data/courseCatalog';
import { ChapterMeta, LessonMeta } from '../types/course';

interface PlaceholderLessonProps {
  chapter: ChapterMeta;
  lessonMeta: LessonMeta;
  onGoHome: () => void;
  onBrowseChapters: () => void;
}

export function PlaceholderLesson({
  chapter,
  lessonMeta,
  onGoHome,
  onBrowseChapters,
}: PlaceholderLessonProps) {
  return (
    <main className="lesson-page" style={{ maxWidth: 780 }}>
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

      <section className="card placeholder-card">
        <span className="step-tag tag-concept">Coming soon</span>
        <h2 className="step-title" style={{ margin: 0 }}>
          Coming soon: this chapter is under development
        </h2>
        <p className="step-text" style={{ margin: 0 }}>
          We are actively building the interactive simulations and checks for this chapter.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="nav-btn nav-btn-next"
            style={{ maxWidth: '100%' }}
            onClick={onGoHome}
          >
            Back to Home
          </button>
          <button type="button" className="nav-btn nav-btn-back" onClick={onBrowseChapters}>
            Browse chapters
          </button>
        </div>
      </section>
    </main>
  );
}
