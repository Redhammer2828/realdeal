// real lead deal mark — octopus in a rounded badge.
export function Logo({ size = 36 }: { size?: number }) {
  const id = "rld-grad";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4F6BFF" />
          <stop offset="1" stopColor="#5B4BE8" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${id})`} />
      {/* octopus head */}
      <path
        d="M24 11c-5.2 0-9 4-9 9 0 3.1 1.5 5.3 3 6.7v3.1c0 .8.9 1.2 1.5.7l1.4-1.1c.9.2 1.9.3 3.1.3s2.2-.1 3.1-.3l1.4 1.1c.6.5 1.5.1 1.5-.7v-3.1c1.5-1.4 3-3.6 3-6.7 0-5-3.8-9-9-9Z"
        fill="#fff"
      />
      {/* sunglasses */}
      <rect x="16.4" y="17.6" width="6.2" height="5" rx="2" fill="#14121f" />
      <rect x="25.4" y="17.6" width="6.2" height="5" rx="2" fill="#14121f" />
      <path d="M22.6 19c.9-.5 1.9-.5 2.8 0M14.5 18.4l1.9-.4M33.5 18.4l-1.9-.4"
        stroke="#14121f" strokeWidth="1.3" strokeLinecap="round" />
      {/* tentacles */}
      <path d="M18 31c-.6 1.8-2 2.6-3.6 2.8M24 31.4v2.6M30 31c.6 1.8 2 2.6 3.6 2.8"
        stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Overlapping wordmark: rea·lead·eal — "real lead deal" sharing letters,
 * with "lead" in brand blue. `onDark` for gradient/dark backgrounds.
 */
export function Wordmark({ subtitle = true, onDark = false }: { subtitle?: boolean; onDark?: boolean }) {
  const base = onDark ? "#ffffff" : "var(--color-foreground)";
  const lead = onDark ? "#c7d2fe" : "var(--color-primary)";
  const sub = onDark ? "rgba(255,255,255,0.7)" : "var(--color-muted-foreground)";
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={34} />
      <div className="leading-tight">
        <div className="text-[1.1rem] font-extrabold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          <span style={{ color: base }}>rea</span>
          <span style={{ color: lead }}>lead</span>
          <span style={{ color: base }}>eal</span>
        </div>
        {subtitle && (
          <div className="text-[0.7rem] font-medium" style={{ color: sub }}>Software with Purpose</div>
        )}
      </div>
    </div>
  );
}
