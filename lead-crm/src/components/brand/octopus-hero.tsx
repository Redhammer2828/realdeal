// Large decorative octopus mascot — 8 curling tentacles, friendly face.
// Drawn in translucent white to sit on the gradient hero.
export function OctopusHero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 280"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="oh-body" x1="80" y1="40" x2="240" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.75" />
        </linearGradient>
      </defs>

      {/* tentacles */}
      <g stroke="url(#oh-body)" strokeWidth="13" strokeLinecap="round" fill="none" opacity="0.9">
        <path d="M120 170 C95 200 70 205 55 240 C48 255 60 268 74 258" />
        <path d="M135 178 C120 215 110 230 96 260" />
        <path d="M160 182 C158 220 158 240 158 266" />
        <path d="M185 178 C200 215 210 230 224 260" />
        <path d="M200 170 C225 200 250 205 265 240 C272 255 260 268 246 258" />
        <path d="M110 158 C78 175 56 168 40 185" />
        <path d="M210 158 C242 175 264 168 280 185" />
        <path d="M160 185 C160 210 150 235 138 250" opacity="0.6" />
      </g>

      {/* head */}
      <path
        d="M160 50 C112 50 80 86 80 128 C80 152 92 168 108 180 C124 190 140 192 160 192 C180 192 196 190 212 180 C228 168 240 152 240 128 C240 86 208 50 160 50 Z"
        fill="url(#oh-body)"
      />

      {/* eyes */}
      <circle cx="138" cy="120" r="13" fill="#4F46E5" />
      <circle cx="182" cy="120" r="13" fill="#4F46E5" />
      <circle cx="142" cy="116" r="4.5" fill="#fff" />
      <circle cx="186" cy="116" r="4.5" fill="#fff" />

      {/* smile */}
      <path d="M146 146 C154 156 166 156 174 146" stroke="#4F46E5" strokeWidth="4.5" strokeLinecap="round" fill="none" />

      {/* cheeks */}
      <circle cx="120" cy="140" r="7" fill="#7C3AED" opacity="0.35" />
      <circle cx="200" cy="140" r="7" fill="#7C3AED" opacity="0.35" />
    </svg>
  );
}
