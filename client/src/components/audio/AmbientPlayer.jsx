import { Pause, Piano, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function AmbientPlayer({
  onError,
  track,
  volume,
}) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.play().catch((error) => {
        console.warn('Audio playback error:', error);
        setPlaying(false);
        onError('Unable to play the selected piano track');
      });
    } else {
      audio.pause();
    }
  }, [onError, playing, track]);

  const togglePlayback = () => setPlaying((current) => !current);

  return (
    <div className="ambient-player-bar">
      <audio ref={audioRef} src={track} preload="metadata" loop />
      <button
        className={`ambient-audio-control ${playing ? 'active' : ''}`}
        type="button"
        title={playing ? 'Pause piano ambience' : 'Play piano ambience'}
        aria-label={playing ? 'Pause piano ambience' : 'Play piano ambience'}
        aria-pressed={playing}
        onClick={togglePlayback}
      >
        {playing ? <Pause className="icon-piano" size={16} /> : <Piano className="icon-piano" size={16} />}
        <span className="ambient-track-info">
          <span className="ambient-track-title">{playing ? 'Playing Piano' : 'Solo Piano Ambience'}</span>
          <span className="ambient-track-caption">Ambient audio</span>
        </span>
        <span className="ambient-waveform" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
      </button>
    </div>
  );
}
