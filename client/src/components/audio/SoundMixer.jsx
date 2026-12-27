import { useState } from 'react';
import { useSoundscapes } from '../../hooks/useSoundscapes.js';
import ExternalStream from './ExternalStream.jsx';
import { Pause, Play, SlidersHorizontal, Volume2 } from 'lucide-react';
import Modal from '../layout/Modal.jsx';
import IconSwap from '../motion/IconSwap.jsx';
import VolumeSlider from '../motion/VolumeSlider.jsx';

const TRACKS = [
  { id: 'lofiBeats', label: 'Focus music', detail: 'Lo-fi beats · 50 min' },
  { id: 'deepFocus', label: 'Deep focus', detail: 'Binaural · headphones' },
  { id: 'brownNoise', label: 'Brown noise', detail: 'Low, steady hush' },
  { id: 'softRain', label: 'Soft rain', detail: 'Gentle pink noise' },
];

export default function SoundMixer(props) {
  const { mode, isRunning, volumes, onVolumeChange, isOpen, onOpen, onClose } = props;
  const [streamPlaying, setStreamPlaying] = useState(false);
  const { playing, toggle, error } = useSoundscapes({ ...props, streamPlaying });

  function playButton(track) {
    const active = playing.includes(track.id);
    return (
      <button className="icon play-track" aria-label={`${active ? 'Pause' : 'Play'} ${track.label}`}
        aria-pressed={active} onClick={() => toggle(track.id)}>
        <IconSwap id={active ? 'pause' : 'play'}>
          {active ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </IconSwap>
      </button>
    );
  }

  const music = TRACKS[0];
  const layers = TRACKS.slice(1).filter(({ id }) => playing.includes(id)).length + Number(streamPlaying);

  return (
    <div className="audio-bar glass">
      {playButton(music)}
      <button className="track-info" onClick={onOpen}>
        <strong>Focus music</strong>
        <span>{music.detail}</span>
      </button>
      <span className="equalizer" data-playing={playing.length > 0 || streamPlaying} aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <Volume2 size={17} aria-hidden="true" />
      <VolumeSlider label="Focus music volume" value={volumes[music.id]}
        onChange={(value) => onVolumeChange(music.id, value)} />
      <button className="mixer-open" onClick={onOpen} aria-label="Ambient sound mixer">
        <SlidersHorizontal size={17} />Ambient{layers > 0 && <b>{layers}</b>}
      </button>
      <Modal title="Sound mixer" open={isOpen} onClose={onClose}>
        {TRACKS.map((track) => (
          <div className="track" data-playing={playing.includes(track.id)} key={track.id}>
            {playButton(track)}
            <div className="track-info"><strong>{track.label}</strong><span>{track.detail}</span></div>
            <VolumeSlider label={`${track.label} volume`} value={volumes[track.id]}
              onChange={(value) => onVolumeChange(track.id, value)} />
            <output>{Math.round(volumes[track.id] * 100)}%</output>
          </div>
        ))}
        <ExternalStream mode={mode} isRunning={isRunning} isOpen={isOpen}
          playing={streamPlaying} setPlaying={setStreamPlaying} />
        {isOpen && error && <p role="alert">{error}</p>}
      </Modal>
    </div>
  );
}
