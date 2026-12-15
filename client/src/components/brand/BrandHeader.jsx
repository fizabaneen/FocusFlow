import { BarChart3, Eye, EyeOff, Settings } from 'lucide-react';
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
  zenMode,
  onBackdropModeChange,
  onBlurLevelChange,
  onCustomBackgroundChange,
  onSelectWallpaper,
  onOpenStats,
  onPersonaChange,
  onOpenSettings,
  onThemeToggle,
  onToggleZen,
  onVisualThemeChange,
  onError,
}) {
  return (
    <header className="app-header">
      <FocusFlowLogo />

      <nav className="header-actions" aria-label="FocusFlow tools">
        <button
          className="header-btn icon-only"
          type="button"
          title="Stats and streaks"
          aria-label="Open stats and streaks"
          onClick={onOpenStats}
        >
          <BarChart3 size={18} aria-hidden="true" />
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
          className="header-btn icon-only"
          type="button"
          title={zenMode ? 'Exit Zen mode' : 'Enter Zen mode'}
          aria-label={zenMode ? 'Exit Zen mode' : 'Enter Zen mode'}
          aria-pressed={zenMode}
          onClick={onToggleZen}
        >
          {zenMode
            ? <Eye size={18} aria-hidden="true" />
            : <EyeOff size={18} aria-hidden="true" />}
        </button>

        <button
          className="header-btn icon-only"
          type="button"
          title="Timer settings"
          aria-label="Timer settings"
          onClick={onOpenSettings}
        >
          <Settings size={18} aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
