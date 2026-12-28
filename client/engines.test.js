import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTINES, stepAt } from './src/config/routines.js';
import { TRACKS, trackForScene } from './src/config/tracks.js';
import { SCENES } from './src/config/wallpapers.js';
import { restoreTasks } from './src/config/tasks.js';
import { createSoundscape } from './src/components/audio/soundscapes.js';

test('all routine boundaries scale with break duration', () => {
  for (const { steps } of Object.values(ROUTINES)) {
    for (const total of [60, 600, 900, 1200]) {
      for (const [index, [start]] of steps.entries()) {
        const remaining = total - Math.round(total * start / 600);
        assert.equal(stepAt(steps, total, remaining).index, index);
        if (index) assert.equal(stepAt(steps, total, remaining + 0.01).index, index - 1);
      }
      assert.equal(stepAt(steps, total, 0).left, 0);
    }
  }
});

test('undo restores removed tasks in place and keeps later edits', () => {
  const previous = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const current = [{ id: 'new' }, { id: 'a', completed: true }, { id: 'd' }];
  assert.deepEqual(
    restoreTasks(current, previous, new Set(['b'])),
    [{ id: 'new' }, { id: 'a', completed: true }, { id: 'b' }, { id: 'd' }],
  );
});

const context = {
  createBuffer(numberOfChannels, length, sampleRate) {
    const channels = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
    return { numberOfChannels, sampleRate, getChannelData: (index) => channels[index] };
  },
};

test('every scene and default volume maps to a known track', () => {
  const ids = TRACKS.map(({ id }) => id);
  for (const scene of SCENES) assert.ok(ids.includes(scene.sound), scene.id);
  assert.equal(trackForScene({ id: 'upload' }).id, 'lofiBeats');
});

for (const { id } of TRACKS) {
  test(id + ' has continuous finite audio across the loop boundary', () => {
    const buffer = createSoundscape(context, id);
    const samples = buffer.getChannelData(0);
    assert.ok(samples.every((sample) => Number.isFinite(sample) && Math.abs(sample) <= 1));
    const span = buffer.sampleRate / 20;
    for (let start = 0; start < samples.length; start += span) {
      const power = samples.subarray(start, start + span).reduce((sum, x) => sum + x * x, 0);
      assert.ok(power / span > 1e-7);
    }
    if (id === 'deepFocus') {
      assert.equal(buffer.numberOfChannels, 2);
      assert.notDeepEqual(samples, buffer.getChannelData(1));
      assert.ok(Math.abs(samples[0] - samples.at(-1)) < 0.02);
    }
  });
}

test('late completion, daily streaks and pending records survive rehydration', async (t) => {
  const memory = new Map();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  const { useFocusStore } = await import('./src/store/useFocusStore.js');
  const state = useFocusStore.getState;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const taskId = state().tasks[0].id;
  state().setActiveTaskId(taskId);
  state().setSettings({ pomodoro: 45 });
  state().recordPomodoro(50, taskId, 'yesterday', yesterday.toISOString());
  assert.equal(state().stats.totalFocusMinutes, 0);
  state().recordPomodoro(45, taskId, 'today', new Date().toISOString());
  state().recordPomodoro(45, taskId, 'today', new Date().toISOString());
  state().markSynced('yesterday');
  await useFocusStore.persist.rehydrate();
  assert.equal(state().settings.pomodoro, 45);
  assert.equal(state().activeTaskId, taskId);
  assert.equal(state().stats.totalFocusMinutes, 45);
  assert.equal(state().stats.currentStreak, 2);
  assert.equal(state().stats.sessionsCompleted, 1);
  assert.deepEqual(state().sessions.map((session) => session.synced), [true, false]);
});
