import { Flame, MessageCircle, Settings, Trophy } from 'lucide-react';
import BackdropControl from '../background/BackdropControl.jsx';
import FocusFlowLogo from './FocusFlowLogo.jsx';

export default function BrandHeader({
  backdropMode,
  blurLevel,
  customBackground,
  wallpapers,
  selectedWallpaper,
  persona,
  theme,
  visualTheme,
  currentStreak,
  onBackdropModeChange,
  onBlurLevelChange,
  onCustomBackgroundChange,
  onSelectWallpaper,
  onOpenStats,
  onPersonaChange,
  onOpenSettings,
  onThemeToggle,
  onVisualThemeChange,
  onError,
}) {
  return (
    <>
      <header className="app-header">
        <FocusFlowLogo />
      </header>
      <nav className="winter-sidebar" aria-label="FocusFlow tools">
        <button
          className="winter-sidebar-button"
          type="button"
          title="Achievements and focus stats"
          aria-label="Open achievements and focus stats"
          onClick={onOpenStats}
        >
          <Trophy size={20} aria-hidden="true" />
        </button>
        <button
          className="winter-sidebar-button winter-sidebar-streak"
          type="button"
          title={`${currentStreak} day focus streak`}
          aria-label={`${currentStreak} day focus streak; open stats`}
          onClick={onOpenStats}
        >
          <Flame size={20} aria-hidden="true" />
          <span className="winter-streak-count" aria-hidden="true">{currentStreak}</span>
        </button>
        <BackdropControl
          mode={backdropMode}
          blurLevel={blurLevel}
          customBackground={customBackground}
          wallpapers={wallpapers}
          selectedWallpaper={selectedWallpaper}
          persona={persona}
          theme={theme}
          visualTheme={visualTheme}
          onModeChange={onBackdropModeChange}
          onBlurLevelChange={onBlurLevelChange}
          onCustomBackgroundChange={onCustomBackgroundChange}
          onSelectWallpaper={onSelectWallpaper}
          onPersonaChange={onPersonaChange}
          onThemeToggle={onThemeToggle}
          onVisualThemeChange={onVisualThemeChange}
          onError={onError}
        />
        <button
          className="winter-sidebar-button"
          type="button"
          title="Timer settings"
          aria-label="Timer settings"
          onClick={onOpenSettings}
        >
          <Settings size={18} aria-hidden="true" />
        </button>
        <button
          className="winter-sidebar-button winter-community-button"
          type="button"
          title="Community invite coming soon"
          aria-label="Discord community invite not configured"
          disabled
        >
          <MessageCircle size={19} aria-hidden="true" />
        </button>
      </nav>
    </>
  );
}
