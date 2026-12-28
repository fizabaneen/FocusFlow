import Modal from './Modal.jsx';

const SHORTCUTS = [
  ['Space', 'Start or pause the timer'],
  ['R', 'Reset the timer'],
  ['S', 'Skip to the next session'],
  ['/', 'Add a task'],
  ['Z', 'Toggle Zen mode'],
  ['?', 'Show these shortcuts'],
  ['Esc', 'Close a dialog or leave Zen mode'],
];

export default function ShortcutsModal({ onClose }) {
  return (
    <Modal title="Keyboard shortcuts" onClose={onClose}>
      <dl className="shortcuts">
        {SHORTCUTS.map(([key, description]) => (
          <div key={key}>
            <dt><kbd>{key}</kbd></dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
