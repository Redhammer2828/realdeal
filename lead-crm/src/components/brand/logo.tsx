// Inkwell mark — an ink drop forming a little octopus (head + tentacle curls).
export function Logo({ size = 36 }: { size?: number }) {
  const id = "inkwell-grad";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4F46E5" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      {/* rounded squircle badge */}
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${id})`} />
      {/* ink-drop octopus head */}
      <path
        d="M24 11c-5.2 0-9 4-9 9 0 3.1 1.5 5.3 3 6.7v3.1c0 .8.9 1.2 1.5.7l1.4-1.1c.9.2 1.9.3 3.1.3s2.2-.1 3.1-.3l1.4 1.1c.6.5 1.5.1 1.5-.7v-3.1c1.5-1.4 3-3.6 3-6.7 0-5-3.8-9-9-9Z"
        fill="#fff"
      />
      {/* eyes */}
      <circle cx="20.8" cy="19.8" r="1.7" fill="#4F46E5" />
      <circle cx="27.2" cy="19.8" r="1.7" fill="#4F46E5" />
      {/* tentacle curls */}
      <path d="M18 31c-.6 1.8-2 2.6-3.6 2.8M24 31.4v2.6M30 31c.6 1.8 2 2.6 3.6 2.8"
        stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ subtitle = true }: { subtitle?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={34} />
      <div className="leading-tight">
        <div className="text-[1.05rem] font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
          Inkwell
        </div>
        {subtitle && (
          <div className="text-[0.7rem] font-medium text-[var(--color-muted-foreground)]">by Octapus</div>
        )}
      </div>
    </div>
  );
}
