// Cute octopus mascot — big round eyes, tiny smile, flowing tentacles with
// suction cups. Drawn translucent white to sit on the gradient hero.
export function OctopusHero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 300"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="oh-body" x1="80" y1="40" x2="240" y2="210" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffffff" stopOpacity="0.97" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.78" />
        </linearGradient>
        <radialGradient id="oh-eye" cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#2a2740" />
          <stop offset="0.55" stopColor="#14121f" />
          <stop offset="1" stopColor="#050509" />
        </radialGradient>
      </defs>

      {/* flowing tentacles */}
      <g fill="url(#oh-body)">
        <path d="M132 176 C108 196 92 214 70 214 C50 214 44 230 60 236 C40 236 40 214 64 206 C84 199 96 186 118 168 Z" />
        <path d="M146 184 C134 214 126 236 108 250 C98 258 104 244 112 230 C120 216 124 200 134 180 Z" />
        <path d="M174 184 C186 214 194 236 212 250 C222 258 216 244 208 230 C200 216 196 200 186 180 Z" />
        <path d="M188 176 C212 196 228 214 250 214 C270 214 276 230 260 236 C280 236 280 214 256 206 C236 199 224 186 202 168 Z" />
        <path d="M120 162 C92 172 70 168 52 180 C40 188 50 196 62 188 C78 178 98 178 124 172 Z" />
        <path d="M200 162 C228 172 250 168 268 180 C280 188 270 196 258 188 C242 178 222 178 196 172 Z" />
        <path d="M160 188 C158 214 150 240 138 256 C150 246 162 230 162 210 C172 230 168 246 180 256 C170 240 162 214 160 188 Z" opacity="0.85" />
      </g>

      {/* suction-cup dots */}
      <g fill="#fff" opacity="0.55">
        <circle cx="78" cy="222" r="2.4" /><circle cx="92" cy="212" r="2.4" /><circle cx="108" cy="204" r="2.4" />
        <circle cx="120" cy="244" r="2.4" /><circle cx="128" cy="228" r="2.4" />
        <circle cx="200" cy="244" r="2.4" /><circle cx="192" cy="228" r="2.4" />
        <circle cx="242" cy="222" r="2.4" /><circle cx="228" cy="212" r="2.4" /><circle cx="212" cy="204" r="2.4" />
      </g>

      {/* head */}
      <path
        d="M160 44 C106 44 74 84 74 130 C74 158 88 178 108 190 C124 199 140 200 160 200 C180 200 196 199 212 190 C232 178 246 158 246 130 C246 84 214 44 160 44 Z"
        fill="url(#oh-body)"
      />

      {/* freckles */}
      <g fill="#c7d2fe" opacity="0.7">
        <circle cx="150" cy="74" r="2.6" /><circle cx="166" cy="70" r="2.2" />
        <circle cx="178" cy="80" r="2.4" /><circle cx="142" cy="86" r="2" />
      </g>

      {/* big glossy eyes */}
      <ellipse cx="126" cy="134" rx="35" ry="38" fill="url(#oh-eye)" />
      <ellipse cx="194" cy="134" rx="35" ry="38" fill="url(#oh-eye)" />
      {/* big highlights */}
      <circle cx="114" cy="120" r="12" fill="#fff" />
      <circle cx="182" cy="120" r="12" fill="#fff" />
      <circle cx="136" cy="146" r="5" fill="#fff" opacity="0.9" />
      <circle cx="204" cy="146" r="5" fill="#fff" opacity="0.9" />

      {/* smile + tongue */}
      <path d="M150 178 C156 186 164 186 170 178" stroke="#5B4BE8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M156 182 C158 188 162 188 164 182 Z" fill="#fb7185" />

      {/* cheeks */}
      <circle cx="100" cy="158" r="8" fill="#fb7185" opacity="0.5" />
      <circle cx="220" cy="158" r="8" fill="#fb7185" opacity="0.5" />
    </svg>
  );
}
