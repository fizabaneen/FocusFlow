export const ROUTINES = {
  reset: {
    name: 'Physical & eye reset',
    steps: [
      [0, '20-20-20 eye reset', 'Look at something 20 feet away for 20 seconds.'],
      [120, 'Stretch and reset', 'Stand up, relax your shoulders and gently stretch.'],
      [240, 'Hydration check', 'Take a few slow sips of water away from your desk.'],
      [360, 'Clear your mind', 'Set your phone aside. Close your eyes and breathe slowly.'],
    ],
  },
  breathe: {
    name: 'Breath & mental reset',
    steps: [
      [0, 'Settle in', 'Sit comfortably. Let your hands rest and soften your gaze.'],
      [120, 'Follow your breath', 'Notice each breath without trying to change it.'],
      [360, 'Release tension', 'Relax your jaw, shoulders and hands. Let thoughts pass.'],
      [540, 'Return gently', 'Open your eyes and choose one small next step.'],
    ],
  },
  move: {
    name: 'Movement & hydration',
    steps: [
      [0, 'Hydrate and stand', 'Leave your desk and refill your glass.'],
      [120, 'Walk and look up', 'Take an easy walk. Rest your eyes on something distant.'],
      [360, 'Quiet breathing', 'Put screens away. Rest and breathe at your own pace.'],
    ],
  },
};

export function stepAt(steps, total, remaining) {
  const elapsed = total - Math.ceil(remaining);
  const starts = steps.map(([seconds]) => Math.round(total * seconds / 600));
  const index = Math.max(0, starts.findLastIndex((start) => elapsed >= start));
  return { index, starts, left: (starts[index + 1] ?? total) - elapsed };
}
