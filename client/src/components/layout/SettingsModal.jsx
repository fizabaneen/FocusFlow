import { AnimatePresence, motion } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AUDIO_TRACKS, DEFAULT_SETTINGS } from '../../config/constants.js';

function getDraft(settings) {
  return {
    pomodoro: settings.pomodoro,
    shortBreak: settings.shortBreak,
    longBreak: settings.longBreak,
    autoStartBreaks: settings.autoStartBreaks,
    autoStartPomodoros: settings.autoStartPomodoros,
    pianoTrack: settings.pianoTrack,
    pianoVolume: settings.pianoVolume,
  };
}

export default function SettingsModal({
  isOpen,
  settings,
  onApply,
  onClose,
  onTestChime,
  onTrackChange,
  onVolumeChange,
}) {
  const [draft, setDraft] = useState(() => getDraft(settings));

  useEffect(() => {
    if (isOpen) setDraft(getDraft(settings));
  }, [isOpen]);

  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  const restoreDefaults = () => {
    setDraft(getDraft(DEFAULT_SETTINGS));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            className="modal-card glass-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-title"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.22 }}
          >
            <div className="modal-header">
              <h2 id="settings-title" className="modal-title">Timer Settings</h2>
              <button className="modal-close-btn" type="button" aria-label="Close settings" onClick={onClose}>
                <X size={20} strokeWidth={2.5} />
              </button>
            </div>

            <div className="modal-body">
              <div className="setting-row">
                <label htmlFor="setting-pomodoro" className="setting-label">
                  <span className="label-primary">Pomodoro Duration</span>
                  <span className="label-desc">Minutes per focus block</span>
                </label>
                <div className="number-input-wrapper">
                  <input
                    id="setting-pomodoro"
                    type="number"
                    min="1"
                    max="90"
                    value={draft.pomodoro}
                    onChange={(event) => update('pomodoro', event.target.value)}
                  />
                  <span className="unit-tag">min</span>
                </div>
              </div>

              <div className="setting-row">
                <label htmlFor="setting-short-break" className="setting-label">
                  <span className="label-primary">Short Break Duration</span>
                  <span className="label-desc">Minutes for quick breathers</span>
                </label>
                <div className="number-input-wrapper">
                  <input
                    id="setting-short-break"
                    type="number"
                    min="1"
                    max="30"
                    value={draft.shortBreak}
                    onChange={(event) => update('shortBreak', event.target.value)}
                  />
                  <span className="unit-tag">min</span>
                </div>
              </div>

              <div className="setting-row">
                <label htmlFor="setting-long-break" className="setting-label">
                  <span className="label-primary">Long Break Duration</span>
                  <span className="label-desc">Minutes after 4 focus sessions</span>
                </label>
                <div className="number-input-wrapper">
                  <input
                    id="setting-long-break"
                    type="number"
                    min="1"
                    max="60"
                    value={draft.longBreak}
                    onChange={(event) => update('longBreak', event.target.value)}
                  />
                  <span className="unit-tag">min</span>
                </div>
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="label-primary">Auto-Start Breaks</span>
                  <span className="label-desc">Automatically begin break countdown</span>
                </div>
                <label className="switch" aria-label="Auto-start breaks">
                  <input
                    type="checkbox"
                    checked={draft.autoStartBreaks}
                    onChange={(event) => update('autoStartBreaks', event.target.checked)}
                  />
                  <span className="slider round" />
                </label>
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="label-primary">Auto-Start Pomodoros</span>
                  <span className="label-desc">Automatically start work after break</span>
                </div>
                <label className="switch" aria-label="Auto-start pomodoros">
                  <input
                    type="checkbox"
                    checked={draft.autoStartPomodoros}
                    onChange={(event) => update('autoStartPomodoros', event.target.checked)}
                  />
                  <span className="slider round" />
                </label>
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="label-primary">Gentle Tibetan Bell</span>
                  <span className="label-desc">Chime on timer completion</span>
                </div>
                <button className="btn-test-chime" type="button" onClick={onTestChime}>
                  <Bell size={15} />
                  <span>Test Chime</span>
                </button>
              </div>

              <div className="setting-row">
                <label htmlFor="piano-track-select" className="setting-label">
                  <span className="label-primary">Solo Piano Track</span>
                  <span className="label-desc">Select piano background piece</span>
                </label>
                <select
                  id="piano-track-select"
                  className="priority-select"
                  value={draft.pianoTrack}
                  onChange={(event) => {
                    update('pianoTrack', event.target.value);
                    onTrackChange(event.target.value);
                  }}
                >
                  {AUDIO_TRACKS.map(({ value, label }) => (
                    <option value={value} key={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="setting-row">
                <label htmlFor="piano-volume-slider" className="setting-label">
                  <span className="label-primary">Piano Music Volume</span>
                  <span className="label-desc">
                    Background music level ({Math.round(Number(draft.pianoVolume) * 100)}%)
                  </span>
                </label>
                <div className="volume-slider-wrapper">
                  <input
                    id="piano-volume-slider"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={draft.pianoVolume}
                    className="range-slider"
                    onChange={(event) => {
                      update('pianoVolume', Number(event.target.value));
                      onVolumeChange(event.target.value);
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-ghost" type="button" onClick={restoreDefaults}>
                Reset Defaults
              </button>
              <button className="btn-accent-save" type="button" onClick={() => onApply(draft)}>
                Save Changes
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
