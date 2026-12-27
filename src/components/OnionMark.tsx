/** The Onion mark: a cut onion whose rings stand for layers of clothing. */
export const OnionMark = ({ size = 32, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M32 7C30 2.5 26.5 1 23.5 2 26 3.5 29 5 32 7Z" fill="#5E8C3A" />
    <path d="M32 7C34 1.5 38 0 41.5 1 38.5 3 35 5 32 7Z" fill="#5E8C3A" />
    <path d="M32 6C35 14 52 20 52 38 52 50 43 58 32 58 21 58 12 50 12 38 12 20 29 14 32 6Z" fill="#C8782F" />
    <path d="M32 14.5C34 20.5 45 26 45 39 45 48 39 53 32 53 25 53 19 48 19 39 19 26 30 20.5 32 14.5Z" fill="#E3A453" />
    <path d="M32 23C33.5 28 38.5 31.5 38.5 40 38.5 45 35.5 48 32 48 28.5 48 25.5 45 25.5 40 25.5 31.5 30.5 28 32 23Z" fill="#F4CE87" />
    <path d="M27.5 58.5 26.5 62M32 58.5V63M36.5 58.5 37.5 62" stroke="#2A1F17" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const Logo = ({ compact = false, light = false }: { compact?: boolean; light?: boolean }) => (
  <span className="inline-flex items-center gap-2" dir="ltr">
    <OnionMark size={compact ? 28 : 34} />
    <span className={`text-[1.6rem] font-bold leading-none tracking-tight ${light ? "text-paper" : "text-ink"}`}>onion</span>
  </span>
);
