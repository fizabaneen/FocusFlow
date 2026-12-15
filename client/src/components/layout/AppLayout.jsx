import AmbientBackdrop from '../background/AmbientBackdrop.jsx';
import ToastViewport from './ToastViewport.jsx';

export default function AppLayout({
  canvasRef,
  backdropMode,
  blurLevel,
  customBackground,
  visualTheme,
  wallpapers,
  selectedWallpaper,
  onSelectWallpaper,
  isTimerRunning,
  header,
  footer,
  children,
  toasts,
  onDismissToast,
}) {
  return (
    <>
      <AmbientBackdrop
        canvasRef={canvasRef}
        mode={backdropMode}
        blurLevel={blurLevel}
        customBackground={customBackground}
        visualTheme={visualTheme}
        wallpapers={wallpapers}
        selectedWallpaper={selectedWallpaper}
        onSelectWallpaper={onSelectWallpaper}
        isTimerRunning={isTimerRunning}
      />
      <div className="app-wrapper mx-auto w-full">
        {header}
        <main className="dashboard-grid pb-12">{children}</main>
        {footer}
      </div>
      <ToastViewport toasts={toasts} onDismiss={onDismissToast} />
    </>
  );
}
