export default function AmbientBackground({ canvasRef }) {
  return (
    <>
      <div className="ambient-glow glow-top-left" aria-hidden="true" />
      <div className="ambient-glow glow-bottom-right" aria-hidden="true" />
      <div className="ambient-glow glow-center" aria-hidden="true" />
      <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />
    </>
  );
}
