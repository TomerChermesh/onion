/** The Onion mark: an onion peeking out of a hoodie. */
export const OnionMark = ({ size = 32, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M9 63C9 50 16 43.5 32 43.5S55 50 55 63Z" fill="#9B3354" />
    <path d="M23 55H41L39.5 62H24.5Z" fill="#84284A" />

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
    <circle cx="27.8" cy="33.5" r="1.9" fill="#2A1F17" />
    <circle cx="36.2" cy="33.5" r="1.9" fill="#2A1F17" />
    <path d="M29.8 37.6Q32 39.4 34.2 37.6" fill="none" stroke="#2A1F17" strokeWidth="1.5" strokeLinecap="round" />

    <path d="M27 46V54.5M37 46V54.5" stroke="#F7F1E6" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="27" cy="55.5" r="1.4" fill="#F7F1E6" />
    <circle cx="37" cy="55.5" r="1.4" fill="#F7F1E6" />
  </svg>
);

export const Logo = ({ compact = false, light = false }: { compact?: boolean; light?: boolean }) => (
  <span className="inline-flex items-center gap-2" dir="ltr">
    <OnionMark size={compact ? 32 : 40} />
    <span className={`text-[1.7rem] font-bold leading-none tracking-tight ${light ? "text-paper" : "text-ink"}`}>onion</span>
  </span>
);

/** The Outfit tab's icon: a hoodie with its strings, in the line style of the other tab icons */
export const HoodieIcon = (props: { className?: string }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M9 4.5C9.6 3.3 10.7 2.8 12 2.8s2.4.5 3 1.7" />
    <path d="M9 4.5 5.2 6.4A2 2 0 0 0 4 8.2V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8.2a2 2 0 0 0-1.2-1.8L15 4.5" />
    <path d="M9 4.5c0 2.6 1.3 4.3 3 4.3s3-1.7 3-4.3" />
    <path d="M10.6 8.6v3.2M13.4 8.6v3.2" />
    <path d="M8.5 21v-5.5h7V21" />
  </svg>
);
