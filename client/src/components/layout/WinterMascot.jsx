import { useState } from 'react';

export default function WinterMascot() {
  const [hasGreeted, setHasGreeted] = useState(false);

  return (
    <aside className="winter-mascot" aria-label="Koko the winter mascot">
      <div className="winter-mascot-card">
        <p aria-live="polite">{hasGreeted ? 'Happy focusing!' : "Hi, I'm Koko"}</p>
        <button type="button" onClick={() => setHasGreeted((greeted) => !greeted)}>
          {hasGreeted ? 'Say hi again' : 'Hi Koko'}
        </button>
      </div>
      <svg
        className="winter-mascot-illustration"
        viewBox="0 0 128 144"
        role="img"
        aria-label="Glossy purple snow mascot wearing a Santa hat"
      >
        <defs>
          <radialGradient id="koko-body" cx="30%" cy="20%" r="80%">
            <stop offset="0" stopColor="#e2d7ff" />
            <stop offset="0.35" stopColor="#b69aff" />
            <stop offset="1" stopColor="#7152c6" />
          </radialGradient>
          <linearGradient id="koko-hat" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#ff8f9b" />
            <stop offset="1" stopColor="#d54471" />
          </linearGradient>
          <filter id="koko-shadow" x="-35%" y="-25%" width="170%" height="175%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
            <feOffset dy="4" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <ellipse cx="67" cy="134" rx="38" ry="7" fill="#06091d" opacity="0.4" />
        <g className="winter-mascot-bob" filter="url(#koko-shadow)">
          <path
            d="M22 96c0-25 16-45 41-47 27-2 47 17 47 44 0 25-18 40-45 40-26 0-43-13-43-37Z"
            fill="url(#koko-body)"
          />
          <ellipse cx="49" cy="68" rx="14" ry="7" fill="#fff" opacity="0.34" transform="rotate(-27 49 68)" />
          <path d="M52 96c0-4 3-7 6-7s6 3 6 7" fill="#29203e" />
          <path d="M78 96c0-4 3-7 6-7s6 3 6 7" fill="#29203e" />
          <path d="M65 107q8 8 16 0" fill="none" stroke="#382550" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="43" cy="105" rx="7" ry="4" fill="#ffb5ce" opacity="0.7" />
          <ellipse cx="94" cy="105" rx="7" ry="4" fill="#ffb5ce" opacity="0.7" />
          <path d="M42 54 51 24q3-8 12-4l34 19q8 5 2 12l-12 9Z" fill="url(#koko-hat)" />
          <path d="m49 35 46 25q-8 9-17 4L43 47Z" fill="#fff4f3" />
          <circle cx="102" cy="45" r="9" fill="#fff7f2" />
          <circle cx="99" cy="42" r="3" fill="#fff" opacity="0.8" />
        </g>
      </svg>
    </aside>
  );
}
