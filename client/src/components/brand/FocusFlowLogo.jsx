export default function FocusFlowLogo() {
  return (
    <div className="brand-area">
      <div className="brand-icon inline-flex items-center justify-center">
        <svg
          width="28"
          height="28"
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="24" cy="26" r="17" strokeDasharray="91 16" transform="rotate(-42 24 26)" />
          <path d="M24 4v5" />
          <path d="M18 35V16h13M18 24h10" strokeWidth="3.2" />
          <path d="M24 26l8-8" strokeWidth="2.2" />
        </svg>
      </div>
      <div className="brand-text">
        <h1 className="brand-title">FocusFlow</h1>
        <span className="brand-tagline">flow &amp; mindful work</span>
      </div>
    </div>
  );
}
