import { PenLine, Plus } from 'lucide-react';
import { useState } from 'react';
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../../config/constants.js';

export default function TaskComposer({ inputRef, onAddTask }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');
  const [priority, setPriority] = useState('medium');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (onAddTask(title, category, priority)) {
      setTitle('');
      inputRef.current?.focus();
    }
  };

  return (
    <form className="task-input-box" onSubmit={handleSubmit}>
      <div className="input-row-main">
        <span className="input-prefix-icon" aria-hidden="true">
          <PenLine size={17} />
        </span>
        <input
          id="task-input"
          ref={inputRef}
          type="text"
          placeholder="Add a new focus task... (Press Enter)"
          autoComplete="off"
          maxLength={120}
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button type="submit" className="btn-add-task" aria-label="Add task to list">
          <Plus size={18} strokeWidth={2.5} />
          <span>Add</span>
        </button>
      </div>

      <div className="input-meta-bar">
        <div className="meta-selector-group">
          <span className="meta-label">Category:</span>
          <div className="category-options">
            {TASK_CATEGORIES.map((item) => (
              <label className="category-choice" key={item}>
                <input
                  type="radio"
                  name="task-category"
                  value={item}
                  checked={category === item}
                  onChange={() => setCategory(item)}
                />
                <span className={`cat-pill pill-${item.toLowerCase()}`}>{item}</span>
              </label>
            ))}
          </div>
        </div>

        <label className="priority-selector-group">
          <span className="meta-label">Priority:</span>
          <select
            className="priority-select"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            {TASK_PRIORITIES.map((item) => (
              <option value={item} key={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </label>
      </div>
    </form>
  );
}
