export const duration = { fast: 0.18, normal: 0.3, slow: 0.8 };
export const smooth = [0.22, 1, 0.36, 1];
export const springs = {
  snappy: { type: 'spring', stiffness: 420, damping: 34 },
  pop: { type: 'spring', stiffness: 520, damping: 22 },
};
export const DIALOG_EXIT_MS = 160;

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
