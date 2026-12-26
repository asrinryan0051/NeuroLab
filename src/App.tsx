import { useCallback, useState } from 'react';
import { BetaModal } from './components/BetaModal';
import { BrowseChaptersScreen } from './components/BrowseChaptersScreen';
import { CourseDrawer } from './components/CourseDrawer';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { LessonScreen } from './components/LessonScreen';
import { PlaceholderLesson } from './components/PlaceholderLesson';
import { SearchModal } from './components/SearchModal';
import { NeuralFoundations } from './components/NeuralFoundations';
import { ALL_LESSONS, CHAPTER_BY_ID, LESSON_BY_ID } from './data/courseCatalog';
import { getLessonModule } from './data/lessonRegistry';
import { loadBetaSeen, saveBetaSeen } from './state/storage';
import { useCourseState } from './state/useCourseState';

type AppView = 'home' | 'chapters' | 'lesson' | 'foundations';

export default function App() {
  const {
    progress,
    passedCount,
    hasSavedProgress,
    codeTab,
    setCodeTab,
    theme,
    toggleTheme,
    devMode,
    toggleDevMode,
    isChapterUnlocked,
    isLessonUnlocked,
    activeLessonId,
    selectLesson,
    setLastStep,
    markLessonPassed,
  } = useCourseState();

  const [view, setView] = useState<AppView>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [betaOpen, setBetaOpen] = useState(() => !loadBetaSeen());

  const handleCloseBeta = useCallback(() => {
    saveBetaSeen();
    setBetaOpen(false);
  }, []);

  const lessonMeta = LESSON_BY_ID[activeLessonId] ?? ALL_LESSONS[0];
  const chapter = CHAPTER_BY_ID[lessonMeta.chapterId];
  const lessonModule = getLessonModule(lessonMeta.id);

  const nextLessonMeta =
    lessonMeta.globalIndex < ALL_LESSONS.length ? ALL_LESSONS[lessonMeta.globalIndex] : null;
  const canOpenNextLesson = nextLessonMeta ? isLessonUnlocked(nextLessonMeta.id) : false;

  const openLesson = (lessonId: string) => {
    selectLesson(lessonId);
    setView('lesson');
  };

  const handleOpenChapter = (chapterId: string) => {
    const ch = CHAPTER_BY_ID[chapterId];
    if (!ch || !isChapterUnlocked(chapterId)) return;
    const firstIncomplete = ch.lessons.find((l) => !progress.passedLessons[l.id]);
    const target = firstIncomplete ?? ch.lessons[0];
    if (target) {
      openLesson(target.id);
    }
  };

  const handleStartOrContinue = () => {
    if (hasSavedProgress) {
      openLesson(activeLessonId);
    } else {
      openLesson(ALL_LESSONS[0].id);
    }
  };

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        devMode={devMode}
        transparent={view === 'home'}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onToggleTheme={toggleTheme}
        onGoHome={() => setView('home')}
      />

      {view === 'home' && (
        <HomeScreen
          hasSavedProgress={hasSavedProgress}
          passedCount={passedCount}
          onStartOrContinue={handleStartOrContinue}
          onBrowseChapters={() => setView('chapters')}
          onOpenFoundations={() => setView('foundations')}
        />
      )}

      {view === 'chapters' && (
        <BrowseChaptersScreen
          passedLessons={progress.passedLessons}
          passedCount={passedCount}
          isChapterUnlocked={isChapterUnlocked}
          onOpenChapter={handleOpenChapter}
          onGoHome={() => setView('home')}
        />
      )}

      {view === 'foundations' && <NeuralFoundations onBack={() => setView('home')} />}

      {view === 'lesson' &&
        (lessonModule ? (
          <LessonScreen
            chapter={chapter}
            lessonMeta={lessonMeta}
            lessonModule={lessonModule}
            initialStep={progress.lastStepByLesson[lessonMeta.id] ?? 0}
            isPassed={Boolean(progress.passedLessons[lessonMeta.id])}
            codeTab={codeTab}
            onCodeTabChange={setCodeTab}
            onStepChange={(idx) => setLastStep(lessonMeta.id, idx)}
            onPassQuiz={() => markLessonPassed(lessonMeta.id)}
            nextLessonMeta={nextLessonMeta}
            canOpenNextLesson={canOpenNextLesson}
            onOpenNextLesson={() => {
              if (nextLessonMeta && canOpenNextLesson) {
                openLesson(nextLessonMeta.id);
              }
            }}
          />
        ) : (
          <PlaceholderLesson
            chapter={chapter}
            lessonMeta={lessonMeta}
            onGoHome={() => setView('home')}
            onBrowseChapters={() => setView('chapters')}
          />
        ))}

      <CourseDrawer
        open={menuOpen}
        activeLessonId={view === 'lesson' ? lessonMeta.id : ''}
        passedLessons={progress.passedLessons}
        passedCount={passedCount}
        devMode={devMode}
        isChapterUnlocked={isChapterUnlocked}
        onSelectLesson={openLesson}
        onToggleDevMode={toggleDevMode}
        onClose={() => setMenuOpen(false)}
      />

      <SearchModal
        open={searchOpen}
        isLessonUnlocked={isLessonUnlocked}
        onSelectLesson={openLesson}
        onClose={() => setSearchOpen(false)}
      />

      <BetaModal open={betaOpen} onClose={handleCloseBeta} />
    </div>
  );
}
