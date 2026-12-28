import { motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ROUTINES, stepAt } from '../../config/routines.js';
import { formatTime } from '../../config/constants.js';
import { duration, smooth } from '../../config/motion.js';
import { storage } from '../../config/storage.js';
import { useFocusStore } from '../../store/useFocusStore.js';

const checklistKey = 'focusflow-break-checklist';

function restoreChecklist(sessionId) {
  try {
    const saved = JSON.parse(storage.getItem(checklistKey));
    if (saved?.sessionId === sessionId && Array.isArray(saved.items)) return saved.items;
  } catch {
    storage.removeItem(checklistKey);
  }
  return [];
}

export default function BreakGuide({ flow }) {
  const { settings, sessionId, totalDuration, timeRemaining, isRunning, playCue } = flow;
  const setSettings = useFocusStore((state) => state.setSettings);
  const routine = Object.hasOwn(ROUTINES, settings.routine) ? settings.routine : 'reset';
  const { steps } = ROUTINES[routine];
  const { index, starts, left } = stepAt(steps, totalDuration, timeRemaining);
  const [preview, setPreview] = useState(null);
  const [checked, setChecked] = useState(() => restoreChecklist(sessionId));
  const step = preview ?? index;
  const [, heading, instruction] = steps[step];
  const item = routine + '-' + step;
  const cueKey = routine + '-' + index;
  const lastCue = useRef(null);

  useEffect(() => {
    setPreview(null);
  }, [index, routine, isRunning]);

  useEffect(() => {
    if (!isRunning || lastCue.current === cueKey || settings.breakCues === 'off') return;
    lastCue.current = cueKey;
    if (settings.breakCues === 'voice' && window.speechSynthesis) {
      const voice = new SpeechSynthesisUtterance(steps[index][2]);
      voice.lang = 'en';
      voice.volume = 0.45;
      voice.rate = 0.9;
      voice.onerror = (event) => {
        if (!['interrupted', 'canceled'].includes(event.error)) playCue(true);
      };
      window.speechSynthesis.speak(voice);
      return () => {
        voice.onerror = null;
        window.speechSynthesis.cancel();
      };
    }
    if (index > 0 || !flow.soundEnabled) playCue(true);
  }, [cueKey, flow.soundEnabled, index, isRunning, playCue, settings.breakCues, steps]);

  function toggle() {
    const items = checked.includes(item) ? checked.filter((key) => key !== item) : [...checked, item];
    setChecked(items);
    storage.setItem(checklistKey, JSON.stringify({ sessionId, items }));
  }

  return (
    <section className="guide glass" aria-label="Guided recovery">
      <button className="icon" aria-label="Previous step" disabled={!step} onClick={() => setPreview(step - 1)}>
        <ChevronLeft size={18} />
      </button>
      <div>
        <select aria-label="Break routine" value={routine} onChange={(event) => {
          setPreview(null);
          setSettings({ routine: event.target.value });
        }}>
          {Object.entries(ROUTINES).map(([id, plan]) => <option key={id} value={id}>{plan.name}</option>)}
        </select>
        <small>Step {step + 1} of {steps.length} · {step === index
          ? formatTime(Math.max(0, left)) + ' left'
          : 'Starts at ' + formatTime(starts[step])}</small>
        <motion.div className="guide-step" key={item} aria-live="polite"
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.normal, ease: smooth }}>
          <h2>{heading}</h2>
          <p>{instruction}</p>
        </motion.div>
        <div className="checklist">
          <button role="checkbox" aria-checked={checked.includes(item)} aria-label={`Complete ${heading}`} onClick={toggle}>
            <span>{checked.includes(item) && <Check size={13} />}</span>
            {steps.filter((_, i) => checked.includes(routine + '-' + i)).length}/{steps.length} done
          </button>
          {step !== index && <button onClick={() => setPreview(null)}>Current step</button>}
        </div>
      </div>
      <button className="icon" aria-label="Next step" disabled={step === steps.length - 1} onClick={() => setPreview(step + 1)}>
        <ChevronRight size={18} />
      </button>
    </section>
  );
}
