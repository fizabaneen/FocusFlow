export default function VolumeSlider({ label, value, onChange }) {
  return (
    <input type="range" className="slider" aria-label={label} min="0" max="1" step="0.01" value={value}
      style={{ '--fill': `${value * 100}%` }} onChange={(event) => onChange(event.target.value)} />
  );
}
