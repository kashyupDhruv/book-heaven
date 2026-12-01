export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="lg-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dc9a" />
          <stop offset="0.55" stopColor="#C49A45" />
          <stop offset="1" stopColor="#8c6a22" />
        </linearGradient>
        <linearGradient id="lg-page" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFDF6" />
          <stop offset="1" stopColor="#EADBBA" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="55" rx="22" ry="3.2" fill="rgba(0,0,0,0.3)" />
      <path d="M32 21C25 15.5 14 14.5 5 17v31c9-2.5 20-1.5 27 4z" fill="url(#lg-page)" stroke="url(#lg-gold)" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M32 21c7-5.5 18-6.5 27-4v31c-9-2.5-20-1.5-27 4z" fill="url(#lg-page)" stroke="url(#lg-gold)" strokeWidth="2.4" strokeLinejoin="round" style={{ transform: "scaleX(-1)", transformOrigin: "32px 0" }} />
      <path d="M11 24c6-1.4 12-.8 17 2M11 30c6-1.4 12-.8 17 2M11 36c6-1.4 12-.8 17 2" stroke="#b79a64" strokeWidth="1.1" strokeLinecap="round" opacity=".75" />
      <path d="M53 24c-6-1.4-12-.8-17 2M53 30c-6-1.4-12-.8-17 2M53 36c-6-1.4-12-.8-17 2" stroke="#b79a64" strokeWidth="1.1" strokeLinecap="round" opacity=".75" />
      <path d="M32 21v31" stroke="url(#lg-gold)" strokeWidth="2.2" />
      <path d="M32 21v22l3-2.4 3 2.4V22.6c-1-.8-2-1.4-3-1.9z" fill="#B94736" stroke="#7c2a20" strokeWidth=".8" />
      <path d="M32 3l1.8 5.2L39 10l-5.2 1.8L32 17l-1.8-5.2L25 10l5.2-1.8z" fill="url(#lg-gold)" />
    </svg>
  );
}

export function Logo({ variant = "light", compact = false }: { variant?: "light" | "dark"; compact?: boolean }) {
  const light = variant === "light";
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <LogoMark size={compact ? 38 : 48} />
      <span className="flex flex-col leading-none">
        <span
          className="font-display font-bold tracking-[0.2em]"
          style={{
            fontSize: compact ? "1.15rem" : "1.5rem",
            color: light ? "#f6e2a8" : "#3B2417",
            textShadow: light ? "0 2px 0 rgba(0,0,0,.45), 0 0 14px rgba(255,214,120,.25)" : "0 1px 0 rgba(255,250,235,.8)",
          }}
        >
          BOOKHAVEN
        </span>
        {!compact && (
          <span className="font-display italic mt-1 text-[0.72rem] tracking-[0.12em]" style={{ color: light ? "#d6b878" : "#776453" }}>
            Your World of Stories.
          </span>
        )}
      </span>
    </span>
  );
}
