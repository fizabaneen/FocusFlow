import { useState } from 'react';
import { useSoundscapes } from '../../hooks/useSoundscapes.js';
import ExternalStream from './ExternalStream.jsx';
import { Pause, Play, SlidersHorizontal, Volume2, X } from 'lucide-react';
import { ODYSSEY_SIRENS, TRACK_GROUPS, trackForScene, TRACKS } from '../../config/tracks.js';
import Modal from '../layout/Modal.jsx';
import IconSwap from '../motion/IconSwap.jsx';
import VolumeSlider from '../motion/VolumeSlider.jsx';

export default function SoundMixer(props) {
  const { scene, mode, isRunning, volumes, onVolumeChange, isOpen, onOpen, onClose, officialOpen, onToggleOfficial } = props;
  const [streamPlaying, setStreamPlaying] = useState(false);
  const music = trackForScene(scene);
  const { playing, toggle, error } = useSoundscapes({ ...props, sceneTrack: music.id, streamPlaying, officialOpen });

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

  const layers = playing.filter((id) => id !== music.id).length + Number(streamPlaying);

  return (
    <div className="audio-bar glass">
      {playButton(music)}
      <button className="track-info" onClick={onOpen}>
        <strong>{music.label}</strong>
        <span>{music.detail}</span>
      </button>
      <span className="equalizer" data-playing={playing.length > 0 || streamPlaying || officialOpen} aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <Volume2 size={17} aria-hidden="true" />
      <VolumeSlider label={`${music.label} volume`} value={volumes[music.id]}
        onChange={(value) => onVolumeChange(music.id, value)} />
      <button className="mixer-open" onClick={onOpen} aria-label="Ambient sound mixer">
        <SlidersHorizontal size={17} />Ambient{layers > 0 && <b>{layers}</b>}
      </button>
      <Modal title="Sound mixer" open={isOpen} onClose={onClose}>
        {TRACK_GROUPS.map((group) => (
          <section className="track-group" key={group}>
            <h3>{group}</h3>
            {TRACKS.filter((track) => track.group === group).map((track) => (
              <div className="track" data-playing={playing.includes(track.id)} key={track.id}>
                {playButton(track)}
                <div className="track-info">
                  <strong>{track.label}</strong>
                  <span>{track.id === music.id ? 'Matches your wallpaper' : track.detail}</span>
                </div>
                <VolumeSlider label={`${track.label} volume`} value={volumes[track.id]}
                  onChange={(value) => onVolumeChange(track.id, value)} />
                <output>{Math.round(volumes[track.id] * 100)}%</output>
              </div>
            ))}
          </section>
        ))}
        <section className="track-group">
          <h3>From YouTube</h3>
          <div className="track" data-playing={officialOpen}>
            <button className="icon play-track" aria-pressed={officialOpen}
              aria-label={`${officialOpen ? 'Close' : 'Play'} ${ODYSSEY_SIRENS.title}`} onClick={onToggleOfficial}>
              <IconSwap id={officialOpen ? 'close' : 'play'}>
                {officialOpen ? <X size={16} /> : <Play size={16} fill="currentColor" />}
              </IconSwap>
            </button>
            <div className="track-info">
              <strong>{ODYSSEY_SIRENS.title}</strong><span>{ODYSSEY_SIRENS.credit}</span>
            </div>
          </div>
        </section>
        <ExternalStream mode={mode} isRunning={isRunning} isOpen={isOpen}
          playing={streamPlaying} setPlaying={setStreamPlaying} />
        {isOpen && error && <p role="alert">{error}</p>}
      </Modal>
    </div>
  );
}
