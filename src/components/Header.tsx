import { IS_DEV_BUILD } from '../state/storage';
import { ThemeMode } from '../types/course';
import { MenuIcon, MoonIcon, SearchIcon, SunIcon } from './Icons';
import { Logo } from './Logo';

interface HeaderProps {
  theme: ThemeMode;
  devMode: boolean;
  transparent?: boolean;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
  onGoHome: () => void;
}

export function Header({
  theme,
  devMode,
  transparent = false,
  onOpenMenu,
  onOpenSearch,
  onToggleTheme,
  onGoHome,
}: HeaderProps) {
  return (
    <header className={`app-header ${transparent ? 'is-transparent' : ''}`}>
      <div className="header-group">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenMenu}
          aria-label="Open course menu"
          title="Course menu"
        >
          <MenuIcon />
        </button>
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Go to NeuroLab home"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <Logo />
          {IS_DEV_BUILD && devMode && <span className="dev-pill">Dev</span>}
        </button>
      </div>
      <div className="header-group">
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSearch}
          aria-label="Search lessons"
          title="Search lessons"
        >
          <SearchIcon />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          title={theme === 'light' ? 'Dark theme' : 'Light theme'}
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>
    </header>
  );
}
