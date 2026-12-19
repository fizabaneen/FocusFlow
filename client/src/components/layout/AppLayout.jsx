import AmbientBackdrop from '../background/AmbientBackdrop.jsx';
import ToastViewport from './ToastViewport.jsx';

export default function AppLayout({
  canvasRef,
  backdropMode,
  blurLevel,
  customBackground,
  wallpapers,
  selectedWallpaper,
  onSelectWallpaper,
  header,
  footer,
  landing,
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
        wallpapers={wallpapers}
        selectedWallpaper={selectedWallpaper}
        onSelectWallpaper={onSelectWallpaper}
      />
      <div className="app-wrapper mx-auto w-full" id="top">
        {header}
        <main className="dashboard-grid pb-12">{children}</main>
        {footer}
      </div>
      {landing}
      <ToastViewport toasts={toasts} onDismiss={onDismissToast} />
    </>
  );
}
