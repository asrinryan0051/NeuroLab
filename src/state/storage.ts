import { CodeTab, CourseProgress, ThemeMode } from '../types/course';

const KEYS = {
  progress: 'neurolab.progress.v1',
  codeTab: 'neurolab.codeTab.v1',
  theme: 'neurolab.theme.v1',
  devMode: 'neurolab.devMode.v1',
  betaSeen: 'neurolab.betaSeen.v1',
};

const DEFAULT_PROGRESS: CourseProgress = {
  passedLessons: {},
  lastStepByLesson: {},
  lastLessonId: null,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(): CourseProgress {
  const data = safeRead<Partial<CourseProgress>>(KEYS.progress, DEFAULT_PROGRESS);
  return {
    passedLessons: data.passedLessons && typeof data.passedLessons === 'object' ? data.passedLessons : {},
    lastStepByLesson:
      data.lastStepByLesson && typeof data.lastStepByLesson === 'object' ? data.lastStepByLesson : {},
    lastLessonId: typeof data.lastLessonId === 'string' ? data.lastLessonId : null,
  };
}

export function saveProgress(progress: CourseProgress): void {
  safeWrite(KEYS.progress, progress);
}

export function loadCodeTab(): CodeTab {
  const tab = safeRead<string>(KEYS.codeTab, 'pseudocode');
  if (tab === 'tensorflow' || tab === 'pytorch' || tab === 'pseudocode') return tab;
  return 'pseudocode';
}

export function saveCodeTab(tab: CodeTab): void {
  safeWrite(KEYS.codeTab, tab);
}

export function loadTheme(): ThemeMode {
  const saved = safeRead<string | null>(KEYS.theme, null);
  if (saved === 'dark' || saved === 'light') return saved;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  safeWrite(KEYS.theme, theme);
}

// Developer flag is OFF by default and only available when running `npm run dev`.
export const IS_DEV_BUILD = import.meta.env.DEV;
export const DEFAULT_DEV_FLAG = false;

export function loadDevMode(): boolean {
  if (!IS_DEV_BUILD) return false;
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('dev') === '1') return true;
    if (params.get('dev') === '0') return false;
  }
  const saved = safeRead<boolean | null>(KEYS.devMode, null);
  return typeof saved === 'boolean' ? saved : DEFAULT_DEV_FLAG;
}

export function saveDevMode(enabled: boolean): void {
  if (!IS_DEV_BUILD) return;
  safeWrite(KEYS.devMode, enabled);
}

export function loadBetaSeen(): boolean {
  return safeRead<boolean>(KEYS.betaSeen, false) === true;
}

export function saveBetaSeen(): void {
  safeWrite(KEYS.betaSeen, true);
}
