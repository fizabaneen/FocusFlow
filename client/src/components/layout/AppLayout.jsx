import AmbientBackground from '../background/AmbientBackground.jsx';
import ToastViewport from './ToastViewport.jsx';

export default function AppLayout({ canvasRef, header, footer, children, toasts, onDismissToast }) {
  return (
    <>
      <AmbientBackground canvasRef={canvasRef} />
      <div className="app-wrapper mx-auto w-full">
        {header}
        <main className="dashboard-grid pb-12">{children}</main>
        {footer}
      </div>
      <ToastViewport toasts={toasts} onDismiss={onDismissToast} />
    </>
  );
}
