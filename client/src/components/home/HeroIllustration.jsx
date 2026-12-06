/** Decorative line illustration: PC tower, monitor, router and CCTV camera on a shared network. */
export default function HeroIllustration({ className }) {
  return (
    <svg
      viewBox="0 0 520 420"
      className={className}
      role="img"
      aria-label="Illustration of a desktop PC, monitor, Wi-Fi router and CCTV camera connected together"
    >
      <defs>
        <linearGradient id="hi-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#13284F" />
          <stop offset="1" stopColor="#0B1A38" />
        </linearGradient>
        <linearGradient id="hi-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#173061" />
          <stop offset="1" stopColor="#0F1F40" />
        </linearGradient>
      </defs>

      {/* network links */}
      <g
        fill="none"
        stroke="#3B6FD8"
        strokeWidth="2"
        strokeDasharray="6 8"
        className="hero-links"
        opacity="0.8"
      >
        <path d="M118 318 C 150 300, 170 290, 200 280" />
        <path d="M150 322 C 260 360, 360 350, 404 330" />
        <path d="M96 300 C 70 240, 56 170, 62 112" />
      </g>

      {/* CCTV camera on wall bracket */}
      <g transform="translate(8 44) scale(0.85)">
        <rect
          x="0"
          y="0"
          width="16"
          height="44"
          rx="4"
          fill="url(#hi-metal)"
          stroke="#1F3560"
          strokeWidth="2"
        />
        <path d="M14 22 h22" stroke="#1F3560" strokeWidth="6" strokeLinecap="round" />
        <g transform="rotate(14 36 22)">
          <rect
            x="30"
            y="6"
            width="96"
            height="36"
            rx="12"
            fill="url(#hi-metal)"
            stroke="#2A4A85"
            strokeWidth="2"
          />
          <rect x="34" y="2" width="92" height="10" rx="5" fill="#1B3770" />
          <circle cx="112" cy="24" r="11" fill="#081329" stroke="#2A4A85" strokeWidth="2" />
          <circle cx="112" cy="24" r="5" fill="#1F66F0" />
          <circle cx="114" cy="22" r="1.6" fill="#E8EEFA" />
          <circle cx="48" cy="24" r="3" fill="#EF4444" className="hero-blink" />
        </g>
      </g>

      {/* Monitor */}
      <g transform="translate(150 70)">
        <rect
          x="0"
          y="0"
          width="250"
          height="168"
          rx="14"
          fill="url(#hi-metal)"
          stroke="#2A4A85"
          strokeWidth="2"
        />
        <rect x="10" y="10" width="230" height="140" rx="8" fill="url(#hi-screen)" />
        {/* dashboard-ish screen content */}
        <rect x="24" y="24" width="70" height="8" rx="4" fill="#1F66F0" />
        <rect x="24" y="40" width="120" height="6" rx="3" fill="#2A4A85" />
        <rect x="24" y="64" width="62" height="64" rx="8" fill="#13284F" stroke="#2A4A85" />
        <rect x="94" y="64" width="62" height="64" rx="8" fill="#13284F" stroke="#2A4A85" />
        <rect x="164" y="64" width="62" height="64" rx="8" fill="#13284F" stroke="#2A4A85" />
        <path
          d="M34 112 l10 -12 l10 6 l12 -18"
          stroke="#6EA0FF"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="125" cy="96" r="16" fill="none" stroke="#2A4A85" strokeWidth="6" />
        <path
          d="M125 80 a16 16 0 0 1 15 20"
          fill="none"
          stroke="#1F66F0"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="174" y="78" width="10" height="36" rx="2" fill="#2A4A85" />
        <rect x="190" y="90" width="10" height="24" rx="2" fill="#1F66F0" />
        <rect x="206" y="84" width="10" height="30" rx="2" fill="#6EA0FF" />
        <path
          d="M104 168 h42 l8 34 h-58 z"
          fill="url(#hi-metal)"
          stroke="#2A4A85"
          strokeWidth="2"
        />
        <rect
          x="70"
          y="200"
          width="110"
          height="10"
          rx="5"
          fill="#173061"
          stroke="#2A4A85"
          strokeWidth="2"
        />
      </g>

      {/* PC tower */}
      <g transform="translate(410 120)">
        <rect
          x="0"
          y="0"
          width="86"
          height="196"
          rx="12"
          fill="url(#hi-metal)"
          stroke="#2A4A85"
          strokeWidth="2"
        />
        <rect x="12" y="14" width="62" height="10" rx="5" fill="#13284F" />
        <rect x="12" y="32" width="62" height="10" rx="5" fill="#13284F" />
        <g stroke="#2A4A85" strokeWidth="2">
          <circle cx="43" cy="96" r="24" fill="#0B1A38" />
          <circle cx="43" cy="96" r="12" fill="none" />
          <circle cx="43" cy="150" r="18" fill="#0B1A38" />
        </g>
        <path
          d="M43 72 a24 24 0 0 1 24 24"
          stroke="#1F66F0"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="70" cy="180" r="4" fill="#22C55E" className="hero-blink" />
        <rect x="12" y="176" width="36" height="6" rx="3" fill="#13284F" />
      </g>

      {/* Router */}
      <g transform="translate(40 300)">
        <path d="M24 0 l-8 -40" stroke="#2A4A85" strokeWidth="5" strokeLinecap="round" />
        <path d="M108 0 l8 -40" stroke="#2A4A85" strokeWidth="5" strokeLinecap="round" />
        <rect
          x="0"
          y="0"
          width="132"
          height="40"
          rx="12"
          fill="url(#hi-metal)"
          stroke="#2A4A85"
          strokeWidth="2"
        />
        <circle cx="24" cy="20" r="4" fill="#22C55E" />
        <circle cx="40" cy="20" r="4" fill="#1F66F0" className="hero-blink" />
        <circle cx="56" cy="20" r="4" fill="#1F66F0" />
        <rect x="78" y="15" width="40" height="10" rx="5" fill="#13284F" />
        <g fill="none" stroke="#6EA0FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.9">
          <path d="M52 -26 a20 20 0 0 1 28 0" />
          <path d="M44 -36 a32 32 0 0 1 44 0" opacity="0.6" />
        </g>
      </g>

      {/* Keyboard */}
      <rect
        x="210"
        y="300"
        width="160"
        height="22"
        rx="8"
        fill="url(#hi-metal)"
        stroke="#2A4A85"
        strokeWidth="2"
      />
      <path d="M222 311 h136" stroke="#2A4A85" strokeWidth="2" strokeDasharray="8 4" />
    </svg>
  );
}
