import { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_LESSONS, CHAPTER_BY_ID } from '../data/courseCatalog';
import { hasLessonModule } from '../data/lessonRegistry';
import { CloseIcon, LockIcon, SearchIcon } from './Icons';

interface SearchModalProps {
  open: boolean;
  isLessonUnlocked: (lessonId: string) => boolean;
  onSelectLesson: (lessonId: string) => void;
  onClose: () => void;
}

export function SearchModal({ open, isLessonUnlocked, onSelectLesson, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_LESSONS;
    return ALL_LESSONS.filter((lesson) => {
      const ch = CHAPTER_BY_ID[lesson.chapterId];
      return (
        lesson.title.toLowerCase().includes(q) ||
        ch.title.toLowerCase().includes(q) ||
        ch.number.includes(q)
      );
    });
  }, [query]);

  if (!open) return null;

  return (
    <div className="search-backdrop" onClick={onClose} role="presentation">
      <div
        className="search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Search lessons"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-input-row">
          <SearchIcon size={18} />
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            placeholder="Search 60 lessons or chapters..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <p style={{ padding: '16px 12px', margin: 0, color: 'var(--ink-muted)', fontSize: 13.5 }}>
              No lessons matched "{query}".
            </p>
          ) : (
            results.map((lesson) => {
              const ch = CHAPTER_BY_ID[lesson.chapterId];
              const unlocked = isLessonUnlocked(lesson.id);
              const built = hasLessonModule(lesson.id);

              return (
                <button
                  key={lesson.id}
                  type="button"
                  className="search-result-btn"
                  disabled={!unlocked}
                  onClick={() => {
                    onSelectLesson(lesson.id);
                    onClose();
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>{lesson.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      Chapter {ch.number}: {ch.title} · Lesson {lesson.globalIndex} of {ALL_LESSONS.length}
                    </div>
                  </div>
                  {!unlocked ? (
                    <LockIcon size={14} />
                  ) : built ? (
                    <span className="dev-pill">Live</span>
                  ) : null}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
