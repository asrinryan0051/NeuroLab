import { useEffect, useState } from 'react';
import { COURSE_CHAPTERS, LESSON_BY_ID, TOTAL_LESSONS } from '../data/courseCatalog';
import { hasLessonModule } from '../data/lessonRegistry';
import { IS_DEV_BUILD } from '../state/storage';
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, CloseIcon, LockIcon } from './Icons';

interface CourseDrawerProps {
  open: boolean;
  activeLessonId: string;
  passedLessons: Record<string, boolean>;
  passedCount: number;
  devMode: boolean;
  isChapterUnlocked: (chapterId: string) => boolean;
  onSelectLesson: (lessonId: string) => void;
  onToggleDevMode: () => void;
  onClose: () => void;
}

export function CourseDrawer({
  open,
  activeLessonId,
  passedLessons,
  passedCount,
  devMode,
  isChapterUnlocked,
  onSelectLesson,
  onToggleDevMode,
  onClose,
}: CourseDrawerProps) {
  const activeChapterId = LESSON_BY_ID[activeLessonId]?.chapterId ?? 'ch01';
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    ch01: true,
    [activeChapterId]: true,
  });

  useEffect(() => {
    if (open) {
      setExpanded((prev) => ({ ...prev, [activeChapterId]: true }));
    }
  }, [open, activeChapterId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const progressPct = Math.round((passedCount / TOTAL_LESSONS) * 100);

  const toggleFolder = (chapterId: string) => {
    setExpanded((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Course menu">
        <div className="drawer-header">
          <div className="drawer-title-wrap">
            <h2 className="drawer-title">Course</h2>
            <span className="drawer-subtitle">{TOTAL_LESSONS} lessons across {COURSE_CHAPTERS.length} chapters</span>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close course menu">
            <CloseIcon />
          </button>
        </div>

        <div className="drawer-body">
          {COURSE_CHAPTERS.map((chapter) => {
            const unlocked = isChapterUnlocked(chapter.id);
            const doneCount = chapter.lessons.filter((l) => passedLessons[l.id]).length;
            const isOpen = Boolean(expanded[chapter.id]);

            return (
              <div key={chapter.id} className={`chapter-folder ${unlocked ? '' : 'is-locked'}`}>
                <button
                  type="button"
                  className="chapter-trigger"
                  onClick={() => toggleFolder(chapter.id)}
                  aria-expanded={isOpen}
                >
                  <span className="chapter-trigger-left">
                    <span className="chapter-num">{chapter.number}</span>
                    <span className="chapter-name">{chapter.title}</span>
                  </span>
                  <span className="chapter-meta">
                    <span>
                      {doneCount}/{chapter.lessons.length}
                    </span>
                    {unlocked ? (
                      isOpen ? <ChevronDownIcon size={15} /> : <ChevronRightIcon size={15} />
                    ) : (
                      <LockIcon size={13} />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="chapter-lessons">
                    {chapter.lessons.map((lesson) => {
                      const isDone = Boolean(passedLessons[lesson.id]);
                      const isActive = lesson.id === activeLessonId;
                      const isBuilt = hasLessonModule(lesson.id);

                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          className={`lesson-item ${isActive ? 'is-active' : ''}`}
                          disabled={!unlocked}
                          onClick={() => {
                            onSelectLesson(lesson.id);
                            onClose();
                          }}
                          title={!unlocked ? 'Complete the previous chapter to unlock' : lesson.title}
                        >
                          <span className="lesson-item-left">
                            <span className="lesson-item-num">{String(lesson.globalIndex).padStart(2, '0')}</span>
                            <span className="lesson-item-title">{lesson.title}</span>
                          </span>
                          {!unlocked ? (
                            <LockIcon size={12} />
                          ) : isDone ? (
                            <CheckIcon size={14} className="logo-accent" />
                          ) : (
                            <span
                              className={`lesson-status-dot ${isBuilt ? 'is-ready' : ''}`}
                              title={isBuilt ? 'Interactive lesson ready' : 'Coming soon'}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="drawer-footer">
          <div className="progress-row">
            <span>Course progress</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>
              {passedCount}/{TOTAL_LESSONS} ({progressPct}%)
            </span>
          </div>
          <div className="progress-track" role="progressbar" aria-valuenow={passedCount} aria-valuemin={0} aria-valuemax={TOTAL_LESSONS}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          {IS_DEV_BUILD && (
            <div className="dev-toggle-row">
              <span>Developer mode (unlock all)</span>
              <button
                type="button"
                role="switch"
                aria-checked={devMode}
                className="toggle-switch"
                onClick={onToggleDevMode}
                aria-label="Toggle developer mode to unlock all chapters"
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
