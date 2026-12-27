// The Onion mascot, head only, peeking up over an edge and glancing at the clothes.
// Eyes look toward the inline end; in RTL the whole head mirrors so it still faces the outfit.

export const Peeker = ({ className = "" }: { className?: string }) => (
  <span className={`block rtl:-scale-x-100 ${className}`} aria-hidden="true">
    <svg viewBox="8 2 48 44" className="peeker block w-full">
      <path d="M32 13C46.5 13 53 23 53 33.5 53 43 45.5 48.5 32 48.5S11 43 11 33.5C11 23 17.5 13 32 13Z" fill="#9B3354" />
      <path
        d="M32 16.5C42.5 16.5 47.5 24.5 47.5 33 47.5 40.5 41.5 44.5 32 44.5S16.5 40.5 16.5 33C16.5 24.5 21.5 16.5 32 16.5Z"
        fill="#6E1F3B"
      />
      <path
        d="M32 9.5C34.5 17 44.5 21.5 44.5 32.5 44.5 39.5 39.5 43.5 32 43.5S19.5 39.5 19.5 32.5C19.5 21.5 29.5 17 32 9.5Z"
        fill="#E3A453"
      />
      <path
        d="M32 15C33.5 21 40 25 40.5 32.5M32 15C30.5 21 24 25 23.5 32.5"
        fill="none"
        stroke="#C8782F"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M32 10C30.3 5.6 27 4 23.8 4.6 26.4 6.3 29 8 32 10Z" fill="#5E8C3A" />
      <path d="M32 10C33.8 4.8 37.5 3.2 40.8 3.8 37.9 5.8 35 7.8 32 10Z" fill="#5E8C3A" />
      <g className="peeker-eyes">
        <ellipse cx="27.6" cy="32" rx="2.9" ry="3.3" fill="#FFFBF4" />
        <ellipse cx="36.4" cy="32" rx="2.9" ry="3.3" fill="#FFFBF4" />
        <circle cx="28.9" cy="30.9" r="1.7" fill="#2A1F17" />
        <circle cx="37.7" cy="30.9" r="1.7" fill="#2A1F17" />
      </g>
      <circle cx="24.2" cy="37" r="1.9" fill="#E8836B" opacity="0.5" />
      <circle cx="39.8" cy="37" r="1.9" fill="#E8836B" opacity="0.5" />
      <path d="M30.4 38.2Q32.4 39.6 34.2 38" fill="none" stroke="#2A1F17" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  </span>
);
