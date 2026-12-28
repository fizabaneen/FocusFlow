import { Bell } from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_SETTINGS } from '../../config/constants.js';
import ActivePill from '../motion/ActivePill.jsx';
import Modal from './Modal.jsx';

const durations = [['pomodoro', 'Focus', 90], ['shortBreak', 'Guided Break', 30], ['longBreak', 'Long Break', 60]];
const presets = [
  ['Classic', 25, 5, 15],
  ['Deep work', 50, 10, 20],
  ['Long haul', 90, 20, 30],
];
const switches = [
  ['autoStartBreaks', 'Auto-start breaks'],
  ['autoStartPomodoros', 'Auto-start focus sessions'],
  ['autoMusic', 'Start music with focus'],
  ['soundEnabled', 'Completion chime'],
  ['showQuote', 'Show a focus quote'],
];

export default function SettingsModal({ flow, showQuote, onQuoteChange, onClose }) {
  const [draft, setDraft] = useState({ ...flow.settings, soundEnabled: flow.soundEnabled, showQuote });
  const update = (key, value) => setDraft({ ...draft, [key]: value });

  function save(event) {
    event.preventDefault();
    flow.applySettings(draft);
    flow.setSoundEnabled(draft.soundEnabled);
    onQuoteChange(draft.showQuote);
    onClose();
  }

  return (
    <Modal title="Timer settings" onClose={onClose}>
      <form onSubmit={save}>
        <h3>Duration in minutes</h3>
        <div className="presets" role="group" aria-label="Duration presets">
          {presets.map(([name, pomodoro, shortBreak, longBreak]) => {
            const selected = Number(draft.pomodoro) === pomodoro && Number(draft.shortBreak) === shortBreak
              && Number(draft.longBreak) === longBreak;
            return (
              <button type="button" key={name} aria-pressed={selected}
                onClick={() => setDraft({ ...draft, pomodoro, shortBreak, longBreak })}>
                {selected && <ActivePill group="duration-preset" />}
                {name}<small>{pomodoro} / {shortBreak} / {longBreak}</small>
              </button>
            );
          })}
        </div>
        <div className="durations">
          {durations.map(([key, title, max]) => (
            <label key={key}>{title}
              <input type="number" required min="1" max={max} value={draft[key]}
                onChange={(event) => update(key, event.target.value)} />
            </label>
          ))}
        </div>
        {flow.isRunning && <p>New durations take effect from the next session.</p>}
        {switches.map(([key, title]) => (
          <label className="setting-row" key={key}>
            {title}
            <input type="checkbox" checked={draft[key]} onChange={(event) => update(key, event.target.checked)} />
          </label>
        ))}
        <label className="setting-row">Break step cues
          <select value={draft.breakCues} onChange={(event) => update('breakCues', event.target.value)}>
            <option value="off">Off</option>
            <option value="chime">Soft chime</option>
            <option value="voice">Voice</option>
          </select>
        </label>
        <button type="button" className="soft" onClick={flow.testChime}><Bell size={16} />Test chime</button>
        <footer className="sheet-actions">
          <button type="button" onClick={() => setDraft({ ...DEFAULT_SETTINGS, soundEnabled: true, showQuote: true })}>
            Reset defaults
          </button>
          <button className="primary">Save changes</button>
        </footer>
      </form>
    </Modal>
  );
}
