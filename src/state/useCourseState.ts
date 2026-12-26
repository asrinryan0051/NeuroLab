import { useCallback, useEffect, useMemo, useState } from 'react';
import { COURSE_CHAPTERS, LESSON_BY_ID } from '../data/courseCatalog';
import { hasLessonModule } from '../data/lessonRegistry';
import { CodeTab, CourseProgress, ThemeMode } from '../types/course';
import {
  IS_DEV_BUILD,
  loadCodeTab,
  loadDevMode,
  loadProgress,
  loadTheme,
  saveCodeTab,
  saveDevMode,
  saveProgress,
  saveTheme,
} from './storage';

// Only chapters 01 and 02 are complete in this release.
// Chapter 03 opens (as "Coming soon") once both 01 and 02 are completed.
// Chapters 04 to 11 stay locked in production builds.
const COMING_SOON_CHAPTER_INDEX = 2;

export function useCourseState() {
  const [progress, setProgress] = useState<CourseProgress>(() => loadProgress());
  const [codeTab, setCodeTabState] = useState<CodeTab>(() => loadCodeTab());
  const [theme, setThemeState] = useState<ThemeMode>(() => loadTheme());
  const [devMode, setDevModeState] = useState<boolean>(() => (IS_DEV_BUILD ? loadDevMode() : false));

  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    const initial = loadProgress().lastLessonId;
    if (initial && LESSON_BY_ID[initial]) return initial;
    return COURSE_CHAPTERS[0].lessons[0].id;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveCodeTab(codeTab);
  }, [codeTab]);

  useEffect(() => {
    if (IS_DEV_BUILD) saveDevMode(devMode);
  }, [devMode]);

  const effectiveDevMode = IS_DEV_BUILD && devMode;

  // Only real (implemented) lessons may ever count as completed.
  const validPassedLessons = useMemo(() => {
    const filtered: Record<string, boolean> = {};
    for (const [id, passed] of Object.entries(progress.passedLessons)) {
      if (passed && hasLessonModule(id)) {
        filtered[id] = true;
      }
    }
    return filtered;
  }, [progress.passedLessons]);

  const unlockedChapterIds = useMemo(() => {
    const set = new Set<string>();
    COURSE_CHAPTERS.forEach((chapter, index) => {
      if (effectiveDevMode) {
        set.add(chapter.id);
        return;
      }
      if (index === 0) {
        set.add(chapter.id);
        return;
      }
      // Chapters 04 to 11 always stay locked until ready.
      if (index > COMING_SOON_CHAPTER_INDEX) {
        return;
      }
      const prevChapter = COURSE_CHAPTERS[index - 1];
      const allPrevPassed =
        prevChapter.lessons.length > 0 &&
        prevChapter.lessons.every((lesson) => Boolean(validPassedLessons[lesson.id]));
      if (index === COMING_SOON_CHAPTER_INDEX) {
        const ch01Passed = COURSE_CHAPTERS[0].lessons.every((l) => Boolean(validPassedLessons[l.id]));
        if (ch01Passed && allPrevPassed) {
          set.add(chapter.id);
        }
        return;
      }
      if (allPrevPassed) {
        set.add(chapter.id);
      }
    });
    return set;
  }, [effectiveDevMode, validPassedLessons]);

  const isChapterUnlocked = useCallback(
    (chapterId: string) => unlockedChapterIds.has(chapterId),
    [unlockedChapterIds]
  );

  const isLessonUnlocked = useCallback(
    (lessonId: string) => {
      const lesson = LESSON_BY_ID[lessonId];
      if (!lesson) return false;
      return unlockedChapterIds.has(lesson.chapterId);
    },
    [unlockedChapterIds]
  );

  const selectLesson = useCallback(
    (lessonId: string) => {
      if (!LESSON_BY_ID[lessonId]) return;
      if (!effectiveDevMode && !isLessonUnlocked(lessonId)) return;
      setActiveLessonId(lessonId);
      setProgress((prev) => ({
        ...prev,
        lastLessonId: lessonId,
      }));
    },
    [effectiveDevMode, isLessonUnlocked]
  );

  const setLastStep = useCallback((lessonId: string, stepIndex: number) => {
    setProgress((prev) => {
      if (prev.lastStepByLesson[lessonId] === stepIndex && prev.lastLessonId === lessonId) {
        return prev;
      }
      return {
        ...prev,
        lastLessonId: lessonId,
        lastStepByLesson: {
          ...prev.lastStepByLesson,
          [lessonId]: stepIndex,
        },
      };
    });
  }, []);

  const markLessonPassed = useCallback((lessonId: string) => {
    // Coming-soon lessons must never count as completed.
    if (!hasLessonModule(lessonId)) return;
    setProgress((prev) => ({
      ...prev,
      passedLessons: {
        ...prev.passedLessons,
        [lessonId]: true,
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setCodeTab = useCallback((tab: CodeTab) => {
    setCodeTabState(tab);
  }, []);

  const toggleDevMode = useCallback(() => {
    if (!IS_DEV_BUILD) return;
    setDevModeState((prev) => !prev);
  }, []);

  const enableDevAndOpen = useCallback((lessonId: string) => {
    if (!IS_DEV_BUILD || !LESSON_BY_ID[lessonId]) return;
    setDevModeState(true);
    setActiveLessonId(lessonId);
    setProgress((prev) => ({
      ...prev,
      lastLessonId: lessonId,
    }));
  }, []);

  const passedCount = useMemo(
    () => Object.keys(validPassedLessons).length,
    [validPassedLessons]
  );

  const hasSavedProgress = useMemo(
    () =>
      Boolean(progress.lastLessonId) ||
      passedCount > 0 ||
      Object.keys(progress.lastStepByLesson).length > 0,
    [progress.lastLessonId, progress.lastStepByLesson, passedCount]
  );

  // If devMode turns off while viewing a locked lesson, fall back to chapter 01 lesson 1
  const effectiveLessonId = isLessonUnlocked(activeLessonId)
    ? activeLessonId
    : COURSE_CHAPTERS[0].lessons[0].id;

  return {
    progress: {
      ...progress,
      passedLessons: validPassedLessons,
    },
    passedCount,
    hasSavedProgress,
    codeTab,
    setCodeTab,
    theme,
    toggleTheme,
    devMode: effectiveDevMode,
    toggleDevMode,
    enableDevAndOpen,
    isChapterUnlocked,
    isLessonUnlocked,
    activeLessonId: effectiveLessonId,
    selectLesson,
    setLastStep,
    markLessonPassed,
  };
}
