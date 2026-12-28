import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { duration, smooth } from '../../config/motion.js';

export default function CountUp({ value, format }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  const latest = useRef(shown);

  useEffect(() => {
    const controls = animate(latest.current, value, {
      duration: reduced ? 0 : duration.slow,
      ease: smooth,
      onUpdate: (next) => {
        latest.current = next;
        setShown(next);
      },
    });
    return () => controls.stop();
  }, [reduced, value]);

  return (
    <>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
