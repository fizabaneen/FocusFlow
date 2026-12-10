import AmbientBackdrop from '../background/AmbientBackdrop.jsx';
import ToastViewport from './ToastViewport.jsx';

export default function AppLayout({
  canvasRef,
  backdropMode,
  blurLevel,
  isTimerRunning,
  persona,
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
        persona={persona}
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
