import { motion } from 'framer-motion';
import { springs } from '../../config/motion.js';

export default function ActivePill({ group }) {
  return <motion.i className="active-pill" layoutId={group} transition={springs.snappy} aria-hidden="true" />;
}
