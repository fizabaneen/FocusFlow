import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { formatTime } from '../../config/constants.js';
import { duration, smooth } from '../../config/motion.js';

const roll = {
  enter: (direction) => ({ opacity: 0, y: `${-0.12 * direction}em` }),
  rest: { opacity: 1, y: 0 },
  leave: (direction) => ({ opacity: 0, y: `${0.12 * direction}em` }),
};

export default function RollingTime({ seconds }) {
  const previous = useRef(seconds);
  const direction = seconds > previous.current ? -1 : 1;
  useEffect(() => {
    previous.current = seconds;
  }, [seconds]);

  const text = formatTime(seconds);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((character, index) => (character === ':' ? <span key="colon">:</span> : (
          <span className="digit" key={text.length - index}>
            <AnimatePresence initial={false} custom={direction}>
              <motion.span key={character} custom={direction} variants={roll}
                initial="enter" animate="rest" exit="leave"
                transition={{ duration: duration.normal, ease: smooth }}>
                {character}
              </motion.span>
            </AnimatePresence>
          </span>
        )))}
      </span>
    </>
  );
}
