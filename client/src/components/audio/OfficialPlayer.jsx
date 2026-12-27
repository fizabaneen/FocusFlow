import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { duration } from '../../config/motion.js';
import { ODYSSEY_SIRENS } from '../../config/tracks.js';

const { videoId, title, credit } = ODYSSEY_SIRENS;
const source = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&playsinline=1`;

export default function OfficialPlayer({ onClose }) {
  return (
    <motion.aside className="official-player" aria-label={`${title} player`}
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
      transition={{ duration: duration.normal }}>
      <header>
        <p><strong>{title}</strong><span>{credit}</span></p>
        <button type="button" className="icon" aria-label="Close player" onClick={onClose}><X size={16} /></button>
      </header>
      <iframe title={`${title}, ${credit}`} src={source} allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin" />
    </motion.aside>
  );
}
