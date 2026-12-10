import React from 'react';

export function RoadmapEmblem({ roadmapId, className = 'w-12 h-12' }) {
  if (roadmapId === 'python') {
    // Naruto-inspired Shinobi Spiral & Kunai Crest
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="shinobiGrad" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="28" stroke="url(#shinobiGrad)" strokeWidth="2.5" strokeDasharray="6 4" />
        <circle cx="32" cy="32" r="21" fill="#f97316" fillOpacity="0.12" stroke="#fdba74" strokeWidth="1.5" />
        {/* Spiral seal */}
        <path
          d="M32 22c5.5 0 10 4.5 10 10s-4.5 10-10 10-9-3.8-9-8.5 3.6-7.5 7.5-7.5 6.5 2.8 6.5 6-2.5 5-5 5-4-1.6-4-3.5 1.5-3 3-3"
          stroke="#fb923c"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Leaf-inspired flame accents */}
        <path d="M32 6l4 7h-8l4-7z" fill="#fb923c" />
        <path d="M58 32l-7 4v-8l7 4z" fill="#fb923c" />
        <path d="M6 32l7-4v8l-7-4z" fill="#fb923c" />
      </svg>
    );
  }

  if (roadmapId === 'frontend') {
    // One Piece-inspired Grand Line Log Pose & Horizon Crest
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="pirateGrad" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="28" stroke="url(#pirateGrad)" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="20" fill="#0ea5e9" fillOpacity="0.12" stroke="#eab308" strokeWidth="1.5" />
        {/* Compass star */}
        <path d="M32 10l5 17 17 5-17 5-5 17-5-17-17-5 17-5 5-17z" fill="#eab308" fillOpacity="0.25" stroke="#fde047" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Ocean wave */}
        <path d="M16 40c4-4 8-4 12 0s8 4 12 0 6-3 8 0" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="32" cy="32" r="4" fill="#38bdf8" />
      </svg>
    );
  }

  if (roadmapId === 'dsa') {
    // Solo Leveling-inspired Dungeon Gate & Shadow Blade
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="shadowGrad" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>
        </defs>
        <polygon points="32,4 58,19 58,45 32,60 6,45 6,19" fill="#9333ea" fillOpacity="0.14" stroke="url(#shadowGrad)" strokeWidth="2.2" />
        <polygon points="32,12 50,23 50,41 32,52 14,41 14,23" stroke="#d8b4fe" strokeWidth="1.2" strokeOpacity="0.5" />
        {/* Shadow dagger / crystal core */}
        <path d="M32 14l7 18-7 18-7-18 7-18z" fill="#a855f7" fillOpacity="0.35" stroke="#e9d5ff" strokeWidth="2" strokeLinejoin="round" />
        <path d="M22 32h20" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (roadmapId === 'fastapi') {
    // Demon Slayer-inspired Thunder Breathing Lightning Seal
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="fastapiGrad" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="28" stroke="url(#fastapiGrad)" strokeWidth="2.5" strokeDasharray="8 4" />
        <circle cx="32" cy="32" r="20" fill="#10b981" fillOpacity="0.14" stroke="#5eead4" strokeWidth="1.5" />
        {/* Lightning bolt core */}
        <path
          d="M35 12L20 34h11l-3 18 16-22H33l2-18z"
          fill="#34d399"
          fillOpacity="0.35"
          stroke="#6ee7b7"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // AI Engineering: Futuristic Cyber Neural Core
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="cyberGrad" x1="0" y1="0" x2="64" y2="64">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="27" stroke="url(#cyberGrad)" strokeWidth="2" strokeDasharray="10 4 3 4" />
      <circle cx="32" cy="32" r="18" fill="#06b6d4" fillOpacity="0.1" stroke="#22d3ee" strokeWidth="1.5" />
      {/* Neural nodes */}
      <line x1="20" y1="22" x2="32" y2="32" stroke="#22d3ee" strokeWidth="1.8" />
      <line x1="44" y1="22" x2="32" y2="32" stroke="#a78bfa" strokeWidth="1.8" />
      <line x1="20" y1="42" x2="32" y2="32" stroke="#a78bfa" strokeWidth="1.8" />
      <line x1="44" y1="42" x2="32" y2="32" stroke="#22d3ee" strokeWidth="1.8" />
      <circle cx="20" cy="22" r="3.5" fill="#22d3ee" />
      <circle cx="44" cy="22" r="3.5" fill="#a78bfa" />
      <circle cx="20" cy="42" r="3.5" fill="#a78bfa" />
      <circle cx="44" cy="42" r="3.5" fill="#22d3ee" />
      <circle cx="32" cy="32" r="5.5" fill="#0f172a" stroke="#67e8f9" strokeWidth="2" />
    </svg>
  );
}

export function RankCrest({ rankIndex = 0, className = 'w-10 h-10' }) {
  const palettes = [
    ['#94a3b8', '#475569'],
    ['#34d399', '#059669'],
    ['#38bdf8', '#0284c7'],
    ['#c084fc', '#7e22ce'],
    ['#fbbf24', '#d97706'],
    ['#fb7185', '#f59e0b'],
  ];
  const [c1, c2] = palettes[Math.min(rankIndex, palettes.length - 1)];
  const stars = rankIndex + 1;

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`rankGrad-${rankIndex}`} x1="0" y1="0" x2="64" y2="64">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <path
        d="M32 6l22 10v16c0 14-9.5 23-22 27C19.5 55 10 46 10 32V16L32 6z"
        fill={c1}
        fillOpacity="0.16"
        stroke={`url(#rankGrad-${rankIndex})`}
        strokeWidth="2.5"
      />
      <path
        d="M32 16l4.5 9.5L47 27l-7.5 7.2 1.8 10.3L32 39.6l-9.3 4.9 1.8-10.3L17 27l10.5-1.5L32 16z"
        fill={c1}
        fillOpacity="0.85"
      />
      <text
        x="32"
        y="53"
        textAnchor="middle"
        fill={c1}
        fontSize="9"
        fontWeight="700"
        fontFamily="monospace"
      >
        {`${'★'.repeat(Math.min(stars, 3))}`}
      </text>
    </svg>
  );
}

export function HeroAnimeBackdrop({ variant = 'dashboard' }) {
  const colorMap = {
    dashboard: { a: '#8b5cf6', b: '#06b6d4', c: '#f97316' },
    python: { a: '#f97316', b: '#fbbf24', c: '#ea580c' },
    frontend: { a: '#0ea5e9', b: '#eab308', c: '#0284c7' },
    dsa: { a: '#a855f7', b: '#ec4899', c: '#6366f1' },
    ai: { a: '#06b6d4', b: '#8b5cf6', c: '#22d3ee' },
    fastapi: { a: '#10b981', b: '#14b8a6', c: '#34d399' },
  };
  const { a, b, c } = colorMap[variant] || colorMap.dashboard;

  return (
    <svg
      viewBox="0 0 1200 260"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glowA-${variant}`} cx="20%" cy="20%" r="55%">
          <stop offset="0%" stopColor={a} stopOpacity="0.45" />
          <stop offset="100%" stopColor={a} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`glowB-${variant}`} cx="85%" cy="30%" r="50%">
          <stop offset="0%" stopColor={b} stopOpacity="0.35" />
          <stop offset="100%" stopColor={b} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="260" fill={`url(#glowA-${variant})`} />
      <rect width="1200" height="260" fill={`url(#glowB-${variant})`} />
      {/* Anime speed lines */}
      <g stroke={c} strokeOpacity="0.22" strokeWidth="1.2">
        <line x1="780" y1="0" x2="1200" y2="140" />
        <line x1="860" y1="0" x2="1200" y2="110" />
        <line x1="940" y1="0" x2="1200" y2="85" />
        <line x1="720" y1="260" x2="1200" y2="120" />
      </g>
      {/* Horizon arc */}
      <path d="M0 245 Q600 185 1200 245" stroke={b} strokeOpacity="0.25" strokeWidth="1.5" fill="none" />
    </svg>
  );
}
