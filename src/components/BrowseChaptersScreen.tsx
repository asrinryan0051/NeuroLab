import { COURSE_CHAPTERS, TOTAL_LESSONS } from '../data/courseCatalog';
import { Footer } from './Footer';
import { ArrowRightIcon, CheckIcon, LockIcon } from './Icons';

interface BrowseChaptersScreenProps {
  passedLessons: Record<string, boolean>;
  passedCount: number;
  isChapterUnlocked: (chapterId: string) => boolean;
  onOpenChapter: (chapterId: string) => void;
  onGoHome: () => void;
}

export function BrowseChaptersScreen({
  passedLessons,
  passedCount,
  isChapterUnlocked,
  onOpenChapter,
  onGoHome,
}: BrowseChaptersScreenProps) {
  const overallPct = Math.round((passedCount / TOTAL_LESSONS) * 100);

  return (
    <div className="page-with-footer">
      <main className="chapters-page">
        <div className="chapters-header">
          <div>
            <span className="lesson-chapter-badge">
              {COURSE_CHAPTERS.length} chapters · {TOTAL_LESSONS} lessons
            </span>
            <h1 className="chapters-title">Browse chapters</h1>
            <p className="chapters-subtitle">
              Pass every check in a chapter to unlock the next one. Progress: {passedCount}/{TOTAL_LESSONS} ({overallPct}%).
            </p>
          </div>
          <button type="button" className="nav-btn nav-btn-back" onClick={onGoHome}>
            Back to home
          </button>
        </div>

        <div className="chapters-grid">
          {COURSE_CHAPTERS.map((chapter) => {
            const unlocked = isChapterUnlocked(chapter.id);
            const total = chapter.lessons.length;
            const done = chapter.lessons.filter((l) => passedLessons[l.id]).length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const isComplete = done === total && total > 0;

            return (
              <button
                key={chapter.id}
                type="button"
                className={`card chapter-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${isComplete ? 'is-complete' : ''}`}
                disabled={!unlocked}
                onClick={() => onOpenChapter(chapter.id)}
              >
                <div className="chapter-card-top">
                  <span className="chapter-num">Chapter {chapter.number}</span>
                  <span className={`chapter-state-pill ${!unlocked ? 'is-locked' : isComplete ? 'is-complete' : 'is-open'}`}>
                    {!unlocked ? (
                      <>
                        <LockIcon size={12} />
                        <span>Locked</span>
                      </>
                    ) : isComplete ? (
                      <>
                        <CheckIcon size={12} />
                        <span>Done</span>
                      </>
                    ) : (
                      <span>Unlocked</span>
                    )}
                  </span>
                </div>

                <h2 className="chapter-card-title">{chapter.title}</h2>

                <div className="chapter-card-bottom">
                  <div className="chapter-card-stats">
                    <span>
                      {total} {total === 1 ? 'lesson' : 'lessons'}
                    </span>
                    <span className="chapter-card-ratio">
                      {done}/{total}
                    </span>
                  </div>
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  {unlocked && (
                    <span className="chapter-card-cta">
                      <span>{done > 0 && !isComplete ? 'Continue' : isComplete ? 'Review' : 'Open chapter'}</span>
                      <ArrowRightIcon size={14} />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
