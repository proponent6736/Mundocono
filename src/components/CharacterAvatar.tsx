import React, { useEffect, useState } from 'react';

interface CharacterAvatarProps {
  id: string;
  alt: string;
  className?: string;
}

type ResolvedAsset = { status: 'svg' } | { status: 'img'; src: string };

// Cache per character ID so we never re-probe missing files or flicker
const assetCache = new Map<string, ResolvedAsset>();

function renderCharacterSvg(id: string): React.ReactNode {
  switch (id) {
    case 'luffy':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="bgLuffy" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill="url(#bgLuffy)" />
          <path d="M38 190 Q45 142 100 142 Q155 142 162 190 Z" fill="#dc2626" />
          <path d="M84 144 L100 190 L116 144 Z" fill="#fde68a" />
          <rect x="88" y="122" width="24" height="24" rx="8" fill="#fcd39d" />
          <circle cx="100" cy="102" r="40" fill="#fcd39d" stroke="#78350f" strokeWidth="3" />
          <path d="M62 84 Q75 66 100 66 Q125 66 138 84 L132 95 Q100 84 68 95 Z" fill="#1e293b" />
          <circle cx="84" cy="98" r="5" fill="#0f172a" />
          <circle cx="116" cy="98" r="5" fill="#0f172a" />
          <circle cx="86" cy="96" r="1.8" fill="#ffffff" />
          <circle cx="118" cy="96" r="1.8" fill="#ffffff" />
          <path d="M76 108 L88 112" stroke="#991b1b" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M81 106 L80 113 M85 107 L84 114" stroke="#991b1b" strokeWidth="1.5" />
          <path d="M80 118 Q100 136 120 118 Z" fill="#ffffff" stroke="#78350f" strokeWidth="2.5" />
          <line x1="88" y1="120" x2="88" y2="127" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="100" y1="120" x2="100" y2="128" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="112" y1="120" x2="112" y2="127" stroke="#94a3b8" strokeWidth="1.5" />
          <ellipse cx="100" cy="76" rx="68" ry="15" fill="#fde047" stroke="#92400e" strokeWidth="3" />
          <path d="M56 74 C56 28 144 28 144 74 Q100 82 56 74 Z" fill="#facc15" stroke="#92400e" strokeWidth="3" />
          <path d="M56 62 Q100 70 144 62 L144 74 Q100 82 56 74 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
        </svg>
      );

    case 'luffy-gear2':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="bgG2" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="60%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#881337" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill="url(#bgG2)" />
          <circle cx="38" cy="128" r="18" fill="#ffffff" opacity="0.7" />
          <circle cx="50" cy="106" r="14" fill="#ffffff" opacity="0.6" />
          <circle cx="162" cy="126" r="18" fill="#ffffff" opacity="0.7" />
          <circle cx="148" cy="104" r="14" fill="#ffffff" opacity="0.6" />
          <circle cx="34" cy="72" r="10" fill="#ffe4e6" opacity="0.7" />
          <circle cx="166" cy="72" r="10" fill="#ffe4e6" opacity="0.7" />
          <path d="M26 150 L50 130 M174 150 L150 130 M100 12 L100 28" stroke="#fecdd3" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 190 Q48 142 100 142 Q152 142 160 190 Z" fill="#b91c1c" />
          <circle cx="100" cy="104" r="39" fill="#fda4af" stroke="#7f1d1d" strokeWidth="3" />
          <path d="M62 84 Q100 68 138 84 L132 94 Q100 84 68 94 Z" fill="#1e293b" />
          <path d="M74 92 L92 97" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
          <path d="M126 92 L108 97" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="84" cy="101" r="4.5" fill="#0f172a" />
          <circle cx="116" cy="101" r="4.5" fill="#0f172a" />
          <path d="M77 109 L88 113" stroke="#881337" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M84 122 Q104 132 120 118" fill="none" stroke="#450a0a" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="100" cy="76" rx="66" ry="14" fill="#fde047" stroke="#92400e" strokeWidth="3" />
          <path d="M58 74 C58 30 142 30 142 74 Q100 82 58 74 Z" fill="#facc15" stroke="#92400e" strokeWidth="3" />
          <path d="M58 62 Q100 70 142 62 L142 74 Q100 82 58 74 Z" fill="#dc2626" />
        </svg>
      );

    case 'luffy-gear4':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="bgG4" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="65%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill="url(#bgG4)" />
          <path d="M30 132 Q42 84 74 86 Q100 64 126 86 Q158 84 170 132" fill="none" stroke="#f8fafc" strokeWidth="14" strokeLinecap="round" opacity="0.88" />
          <path d="M28 190 Q35 124 100 124 Q165 124 172 190 Z" fill="#991b1b" />
          <path d="M28 190 Q45 138 74 148 L64 190 Z" fill="#1e293b" />
          <path d="M172 190 Q155 138 126 148 L136 190 Z" fill="#1e293b" />
          <path d="M50 86 L42 56 L66 64 L78 36 L100 54 L122 36 L134 64 L158 56 L150 86 Z" fill="#0f172a" />
          <circle cx="100" cy="100" r="38" fill="#f5b895" stroke="#450a0a" strokeWidth="3" />
          <circle cx="84" cy="96" r="10" fill="#7f1d1d" opacity="0.35" />
          <circle cx="116" cy="96" r="10" fill="#7f1d1d" opacity="0.35" />
          <circle cx="84" cy="96" r="5" fill="#0f172a" />
          <circle cx="116" cy="96" r="5" fill="#0f172a" />
          <path d="M72 86 L92 92 M128 86 L108 92" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M78 116 Q100 134 122 116 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
          <circle cx="158" cy="158" r="22" fill="#111827" stroke="#ef4444" strokeWidth="4" />
          <path d="M148 158 L168 158 M158 148 L158 168" stroke="#fca5a5" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'luffy-gear5':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="bgG5" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#e0e7ff" />
              <stop offset="100%" stopColor="#7c3aed" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="96" fill="url(#bgG5)" />
          <path d="M30 64 L48 54 L40 78 L58 68" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M170 64 L152 54 L160 78 L142 68" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M34 148 L48 134 L44 156" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M24 146 Q40 94 74 108 Q100 84 126 108 Q160 94 176 146" fill="none" stroke="#ffffff" strokeWidth="18" strokeLinecap="round" />
          <path d="M24 146 Q40 94 74 108 Q100 84 126 108 Q160 94 176 146" fill="none" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round" />
          <path d="M44 190 Q52 142 100 142 Q148 142 156 190 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M52 94 Q40 60 68 54 Q76 28 100 38 Q124 28 132 54 Q160 60 148 94 Z" fill="#ffffff" stroke="#a5b4fc" strokeWidth="3" />
          <circle cx="100" cy="104" r="37" fill="#fde2c4" stroke="#64748b" strokeWidth="2.5" />
          <path d="M74 90 Q82 82 90 90" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <path d="M110 90 Q118 82 126 90" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <path d="M76 101 Q84 93 92 101" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M108 101 Q116 93 124 101" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="84" cy="104" r="3.5" fill="#dc2626" />
          <circle cx="116" cy="104" r="3.5" fill="#dc2626" />
          <path d="M76 116 Q100 140 124 116 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
        </svg>
      );

    case 'zoro':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#15803d" />
          <line x1="32" y1="36" x2="168" y2="168" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" />
          <line x1="168" y1="36" x2="32" y2="168" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" />
          <line x1="100" y1="22" x2="100" y2="178" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
          <circle cx="38" cy="42" r="7" fill="#facc15" />
          <circle cx="162" cy="42" r="7" fill="#facc15" />
          <path d="M40 190 Q48 140 100 140 Q152 140 160 190 Z" fill="#166534" stroke="#052e16" strokeWidth="3" />
          <path d="M56 84 L50 58 L70 62 L82 40 L100 54 L118 40 L130 62 L150 58 L144 84 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
          <circle cx="100" cy="102" r="38" fill="#fbd3b0" stroke="#14532d" strokeWidth="3" />
          <path d="M78 82 L88 112" stroke="#991b1b" strokeWidth="3" strokeLinecap="round" />
          <path d="M75 96 L91 96" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="116" cy="96" r="4.5" fill="#0f172a" />
          <circle cx="60" cy="108" r="3" fill="#facc15" />
          <circle cx="60" cy="115" r="3" fill="#facc15" />
          <path d="M84 121 Q100 128 116 119" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'nami':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#0284c7" />
          <line x1="158" y1="30" x2="146" y2="178" stroke="#38bdf8" strokeWidth="8" strokeLinecap="round" />
          <circle cx="158" cy="34" r="10" fill="#fde047" />
          <path d="M46 156 Q44 50 100 44 Q156 50 154 156 Q130 144 100 150 Q70 144 46 156 Z" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
          <path d="M54 190 Q60 146 100 146 Q140 146 146 190 Z" fill="#38bdf8" />
          <circle cx="100" cy="102" r="36" fill="#fde2c4" stroke="#9a3412" strokeWidth="2.5" />
          <path d="M64 88 Q90 62 136 86 Q116 64 100 66 Q80 64 64 88 Z" fill="#fb923c" />
          <circle cx="84" cy="99" r="5" fill="#7c2d12" />
          <circle cx="86" cy="97" r="1.8" fill="#ffffff" />
          <path d="M108 100 Q116 93 124 100" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <path d="M86 118 Q100 129 114 118" fill="none" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
          <circle cx="42" cy="152" r="14" fill="#fb923c" stroke="#ea580c" strokeWidth="2" />
          <path d="M42 138 Q48 130 54 136" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'chopper':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#fbcfe8" />
          <path d="M56 76 L34 46 M46 62 L32 66 M48 52 L54 38" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
          <path d="M144 76 L166 46 M154 62 L168 66 M152 52 L146 38" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="100" cy="122" rx="44" ry="38" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          <ellipse cx="100" cy="134" rx="28" ry="22" fill="#fde68a" />
          <circle cx="82" cy="116" r="7" fill="#0f172a" />
          <circle cx="118" cy="116" r="7" fill="#0f172a" />
          <circle cx="84" cy="113" r="2.5" fill="#ffffff" />
          <circle cx="120" cy="113" r="2.5" fill="#ffffff" />
          <ellipse cx="100" cy="128" rx="9" ry="7" fill="#2563eb" />
          <path d="M88 141 Q100 150 112 141" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          <path d="M62 84 C62 36 138 36 138 84 Z" fill="#ec4899" stroke="#831843" strokeWidth="3" />
          <ellipse cx="100" cy="86" rx="56" ry="13" fill="#f472b6" stroke="#831843" strokeWidth="3" />
          <rect x="94" y="50" width="12" height="28" rx="3" fill="#ffffff" />
          <rect x="86" y="58" width="28" height="12" rx="3" fill="#ffffff" />
        </svg>
      );

    case 'sanji':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#0f172a" />
          <path d="M24 178 Q36 126 56 146 Q68 110 80 152" fill="#f97316" opacity="0.85" />
          <path d="M176 178 Q164 126 144 146 Q132 110 120 152" fill="#ef4444" opacity="0.85" />
          <path d="M44 190 Q52 142 100 142 Q148 142 156 190 Z" fill="#1e293b" stroke="#475569" strokeWidth="2" />
          <path d="M88 142 L100 182 L112 142 Z" fill="#ffffff" />
          <path d="M97 146 L100 176 L103 146 Z" fill="#0f172a" />
          <circle cx="100" cy="102" r="38" fill="#fde2c4" stroke="#78350f" strokeWidth="2.5" />
          <path d="M58 96 Q62 46 108 48 Q144 52 140 94 Q112 72 96 106 Q78 86 58 96 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
          <path d="M108 88 Q120 82 126 88 Q124 94 118 92" fill="none" stroke="#92400e" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="116" cy="99" r="4.5" fill="#0f172a" />
          <path d="M86 119 Q102 127 118 117" fill="none" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M95 135 L100 141 L105 135" fill="none" stroke="#92400e" strokeWidth="2.5" />
        </svg>
      );

    case 'usopp':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#ca8a04" />
          <path d="M150 156 L158 106 L142 84 M158 106 L176 88" fill="none" stroke="#4d7c0f" strokeWidth="7" strokeLinecap="round" />
          <circle cx="64" cy="82" r="18" fill="#1e293b" />
          <circle cx="136" cy="82" r="18" fill="#1e293b" />
          <circle cx="76" cy="64" r="18" fill="#1e293b" />
          <circle cx="124" cy="64" r="18" fill="#1e293b" />
          <circle cx="100" cy="58" r="20" fill="#1e293b" />
          <path d="M44 190 Q52 144 100 144 Q148 144 156 190 Z" fill="#92400e" />
          <circle cx="100" cy="104" r="36" fill="#eab38c" stroke="#78350f" strokeWidth="2.5" />
          <rect x="64" y="64" width="72" height="16" rx="6" fill="#3f6212" />
          <circle cx="84" cy="72" r="11" fill="#38bdf8" stroke="#facc15" strokeWidth="3.5" />
          <circle cx="116" cy="72" r="11" fill="#38bdf8" stroke="#facc15" strokeWidth="3.5" />
          <circle cx="84" cy="99" r="4.5" fill="#0f172a" />
          <circle cx="116" cy="99" r="4.5" fill="#0f172a" />
          <path d="M100 102 L134 109 L100 113 Z" fill="#e09c72" stroke="#78350f" strokeWidth="2" />
          <path d="M84 124 Q100 133 116 124" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'robin':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#7e22ce" />
          <ellipse cx="42" cy="62" rx="10" ry="5" transform="rotate(-30 42 62)" fill="#f472b6" />
          <ellipse cx="158" cy="78" rx="10" ry="5" transform="rotate(25 158 78)" fill="#f472b6" />
          <ellipse cx="46" cy="142" rx="9" ry="5" transform="rotate(35 46 142)" fill="#f9a8d4" />
          <path d="M52 168 Q48 56 100 50 Q152 56 148 168 Z" fill="#0f172a" />
          <path d="M46 190 Q54 146 100 146 Q146 146 154 190 Z" fill="#581c87" />
          <circle cx="100" cy="102" r="35" fill="#fde2c4" stroke="#3b0764" strokeWidth="2.5" />
          <path d="M64 88 Q82 64 100 76 Q118 64 136 88" fill="#0f172a" />
          <circle cx="85" cy="99" r="5" fill="#6b21a8" />
          <circle cx="115" cy="99" r="5" fill="#6b21a8" />
          <circle cx="87" cy="97" r="1.5" fill="#ffffff" />
          <circle cx="117" cy="97" r="1.5" fill="#ffffff" />
          <path d="M88 120 Q100 127 112 120" fill="none" stroke="#9d174d" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="72" y="68" width="24" height="12" rx="5" fill="#f97316" stroke="#1e293b" strokeWidth="2" />
          <rect x="104" y="68" width="24" height="12" rx="5" fill="#f97316" stroke="#1e293b" strokeWidth="2" />
        </svg>
      );

    case 'franky':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#0369a1" />
          <path d="M26 190 Q36 134 100 134 Q164 134 174 190 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
          <circle cx="52" cy="166" r="12" fill="#38bdf8" />
          <circle cx="148" cy="166" r="12" fill="#38bdf8" />
          <path d="M60 80 Q52 34 108 32 Q152 34 136 80 Z" fill="#06b6d4" stroke="#0e7490" strokeWidth="3" />
          <rect x="64" y="74" width="72" height="66" rx="18" fill="#fbd3b0" stroke="#0e7490" strokeWidth="3" />
          <polygon points="68,90 98,94 74,108" fill="#0f172a" stroke="#facc15" strokeWidth="2" />
          <polygon points="132,90 102,94 126,108" fill="#0f172a" stroke="#facc15" strokeWidth="2" />
          <rect x="94" y="102" width="12" height="10" rx="3" fill="#0284c7" />
          <path d="M82 122 Q100 132 118 122" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'wapol':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#4c1d95" />
          <path d="M36 190 Q46 140 100 140 Q154 140 164 190 Z" fill="#f8fafc" stroke="#7c3aed" strokeWidth="3" />
          <polygon points="68,64 76,34 100,52 124,34 132,64" fill="#facc15" stroke="#92400e" strokeWidth="3" />
          <circle cx="100" cy="102" r="40" fill="#fde2c4" stroke="#312e81" strokeWidth="3" />
          <circle cx="84" cy="92" r="5" fill="#0f172a" />
          <circle cx="116" cy="92" r="5" fill="#0f172a" />
          <path d="M62 110 L138 110 Q134 146 100 146 Q66 146 62 110 Z" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
          <path d="M74 114 L82 126 L90 114 L98 126 L106 114 L114 126 L122 114" fill="none" stroke="#1e293b" strokeWidth="2.5" />
        </svg>
      );

    case 'arlong':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#0f766e" />
          <path d="M40 190 Q50 142 100 142 Q150 142 160 190 Z" fill="#eab308" />
          <path d="M54 88 L46 58 L70 64 L82 40 L100 54 L118 40 L130 64 L154 58 L146 88 Z" fill="#0f172a" />
          <circle cx="100" cy="104" r="39" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="3" />
          <circle cx="82" cy="96" r="5" fill="#0f172a" />
          <circle cx="118" cy="96" r="5" fill="#0f172a" />
          <polygon points="100,98 144,108 100,114" fill="#0284c7" stroke="#0c4a6e" strokeWidth="2.5" />
          <path d="M76 122 L84 132 L92 122 L100 132 L108 122 L116 132 L124 122" fill="#ffffff" stroke="#0c4a6e" strokeWidth="2" />
        </svg>
      );

    case 'caesar':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#581c87" />
          <circle cx="38" cy="144" r="22" fill="#c084fc" opacity="0.7" />
          <circle cx="162" cy="144" r="22" fill="#c084fc" opacity="0.7" />
          <circle cx="52" cy="166" r="18" fill="#e879f9" opacity="0.5" />
          <circle cx="148" cy="166" r="18" fill="#e879f9" opacity="0.5" />
          <path d="M70 72 Q40 48 50 28 Q64 38 78 60" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <path d="M130 72 Q160 48 150 28 Q136 38 122 60" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
          <path d="M56 190 Q64 140 100 140 Q136 140 144 190 Z" fill="#f3e8ff" />
          <circle cx="100" cy="100" r="38" fill="#f1f5f9" stroke="#475569" strokeWidth="2.5" />
          <path d="M58 84 Q100 54 142 84" fill="#0f172a" />
          <circle cx="84" cy="99" r="5" fill="#d97706" />
          <circle cx="116" cy="99" r="5" fill="#d97706" />
          <path d="M80 120 Q100 132 120 120" fill="none" stroke="#7e22ce" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'enel':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#eab308" />
          <circle cx="100" cy="94" r="76" fill="none" stroke="#fef08a" strokeWidth="5" />
          <circle cx="34" cy="60" r="12" fill="#78350f" stroke="#fde047" strokeWidth="3" />
          <circle cx="166" cy="60" r="12" fill="#78350f" stroke="#fde047" strokeWidth="3" />
          <circle cx="100" cy="20" r="12" fill="#78350f" stroke="#fde047" strokeWidth="3" />
          <path d="M62 78 Q100 44 138 78 L138 92 L62 92 Z" fill="#ffffff" stroke="#854d0e" strokeWidth="2.5" />
          <ellipse cx="56" cy="118" rx="6" ry="20" fill="#fde2c4" stroke="#854d0e" strokeWidth="2" />
          <ellipse cx="144" cy="118" rx="6" ry="20" fill="#fde2c4" stroke="#854d0e" strokeWidth="2" />
          <circle cx="100" cy="104" r="36" fill="#fde2c4" stroke="#854d0e" strokeWidth="2.5" />
          <circle cx="84" cy="101" r="4.5" fill="#0f172a" />
          <circle cx="116" cy="101" r="4.5" fill="#0f172a" />
          <path d="M86 122 Q100 116 114 122" fill="none" stroke="#854d0e" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'crocodile':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#92400e" />
          <path d="M24 156 Q64 134 104 156 T176 156" fill="none" stroke="#fde68a" strokeWidth="6" opacity="0.45" />
          <path d="M36 190 Q46 138 100 138 Q154 138 164 190 Z" fill="#1e293b" />
          <ellipse cx="100" cy="144" rx="54" ry="14" fill="#d97706" />
          <circle cx="100" cy="100" r="38" fill="#f5cca8" stroke="#451a03" strokeWidth="2.5" />
          <path d="M62 84 Q84 52 100 58 Q116 52 138 84 L132 76 Q100 66 68 76 Z" fill="#0f172a" />
          <line x1="68" y1="106" x2="132" y2="106" stroke="#991b1b" strokeWidth="3.5" />
          <circle cx="84" cy="94" r="4.5" fill="#0f172a" />
          <circle cx="116" cy="94" r="4.5" fill="#0f172a" />
          <path d="M84 122 Q100 128 116 120" fill="none" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
          <path d="M156 178 L156 146 Q156 126 174 134" fill="none" stroke="#facc15" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );

    case 'doflamingo':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#be185d" />
          <circle cx="46" cy="160" r="24" fill="#f472b6" />
          <circle cx="76" cy="156" r="22" fill="#ec4899" />
          <circle cx="124" cy="156" r="22" fill="#ec4899" />
          <circle cx="154" cy="160" r="24" fill="#f472b6" />
          <circle cx="100" cy="164" r="22" fill="#f472b6" />
          <path d="M56 84 L52 54 L76 62 L90 36 L108 54 L126 38 L136 62 L152 58 L142 84 Z" fill="#fde047" stroke="#a16207" strokeWidth="2.5" />
          <circle cx="100" cy="102" r="36" fill="#fde2c4" stroke="#831843" strokeWidth="2.5" />
          <polygon points="62,90 98,94 94,108 66,106" fill="#fb7185" stroke="#ffffff" strokeWidth="2.5" />
          <polygon points="138,90 102,94 106,108 134,106" fill="#fb7185" stroke="#ffffff" strokeWidth="2.5" />
          <path d="M78 120 Q100 134 122 120" fill="#ffffff" stroke="#831843" strokeWidth="2.5" />
        </svg>
      );

    case 'buggy':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#1d4ed8" />
          <circle cx="52" cy="108" r="18" fill="#06b6d4" />
          <circle cx="148" cy="108" r="18" fill="#06b6d4" />
          <path d="M40 78 Q100 30 160 78 Z" fill="#b91c1c" stroke="#facc15" strokeWidth="4" />
          <circle cx="100" cy="58" r="10" fill="#ffffff" />
          <circle cx="100" cy="106" r="38" fill="#fde2c4" stroke="#1e3a8a" strokeWidth="2.5" />
          <circle cx="82" cy="96" r="5" fill="#0f172a" />
          <circle cx="118" cy="96" r="5" fill="#0f172a" />
          <circle cx="100" cy="108" r="12" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="96" cy="104" r="3.5" fill="#fecaca" />
          <path d="M80 126 Q100 138 120 126" fill="none" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'akainu':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#7c2d12" />
          <circle cx="42" cy="156" r="16" fill="#f97316" opacity="0.8" />
          <circle cx="158" cy="156" r="16" fill="#ef4444" opacity="0.8" />
          <path d="M40 190 Q48 140 100 140 Q152 140 160 190 Z" fill="#991b1b" />
          <circle cx="100" cy="104" r="38" fill="#eab38c" stroke="#450a0a" strokeWidth="2.5" />
          <path d="M54 78 Q100 44 146 78 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="3" />
          <rect x="64" y="74" width="72" height="10" rx="3" fill="#1e293b" />
          <path d="M74 92 L92 97 M126 92 L108 97" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="84" cy="100" r="4" fill="#0f172a" />
          <circle cx="116" cy="100" r="4" fill="#0f172a" />
          <path d="M84 124 Q100 118 116 124" fill="none" stroke="#450a0a" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'lucci':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#1e293b" />
          <path d="M44 190 Q52 142 100 142 Q148 142 156 190 Z" fill="#0f172a" />
          <ellipse cx="152" cy="144" rx="14" ry="18" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <polygon points="140,136 132,140 140,144" fill="#f59e0b" />
          <circle cx="100" cy="106" r="36" fill="#fde2c4" stroke="#0f172a" strokeWidth="2.5" />
          <rect x="70" y="28" width="60" height="44" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="2" />
          <rect x="52" y="68" width="96" height="10" rx="4" fill="#0f172a" />
          <circle cx="84" cy="100" r="4.5" fill="#0f172a" />
          <circle cx="116" cy="100" r="4.5" fill="#0f172a" />
          <path d="M90 128 L100 142 L110 128" fill="#0f172a" />
          <path d="M88 122 Q100 125 112 122" fill="none" stroke="#0f172a" strokeWidth="2.5" />
        </svg>
      );

    case 'barbanegra':
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#312e81" />
          <circle cx="38" cy="144" r="20" fill="#0f172a" opacity="0.7" />
          <circle cx="162" cy="144" r="20" fill="#0f172a" opacity="0.7" />
          <path d="M36 190 Q46 140 100 140 Q154 140 164 190 Z" fill="#1e293b" />
          <circle cx="100" cy="104" r="38" fill="#d9a074" stroke="#0f172a" strokeWidth="2.5" />
          <path d="M62 108 Q64 158 100 164 Q136 158 138 108 L122 118 L100 112 L78 118 Z" fill="#0f172a" />
          <path d="M40 76 Q100 28 160 76 Z" fill="#0f172a" stroke="#facc15" strokeWidth="3" />
          <circle cx="84" cy="96" r="4.5" fill="#0f172a" />
          <circle cx="116" cy="96" r="4.5" fill="#0f172a" />
          <path d="M82 122 Q100 134 118 122 Z" fill="#ffffff" />
          <rect x="96" y="122" width="6" height="8" fill="#0f172a" />
        </svg>
      );

    case 'kaido':
    default:
      return (
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="96" fill="#064e3b" />
          <path d="M28 66 L44 58 L38 78" fill="none" stroke="#c084fc" strokeWidth="4" strokeLinecap="round" />
          <path d="M172 66 L156 58 L162 78" fill="none" stroke="#c084fc" strokeWidth="4" strokeLinecap="round" />
          <path d="M26 190 Q38 132 100 132 Q162 132 174 190 Z" fill="#312e81" />
          <ellipse cx="100" cy="142" rx="58" ry="16" fill="#a855f7" opacity="0.6" />
          <path d="M68 72 Q30 46 38 18 Q54 32 76 58" fill="#fef3c7" stroke="#78350f" strokeWidth="3" />
          <path d="M132 72 Q170 46 162 18 Q146 32 124 58" fill="#fef3c7" stroke="#78350f" strokeWidth="3" />
          <path d="M52 146 Q48 56 100 50 Q152 56 148 146 Z" fill="#0f172a" />
          <circle cx="100" cy="102" r="38" fill="#e2a888" stroke="#1e293b" strokeWidth="3" />
          <path d="M74 88 L92 95 M126 88 L108 95" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="84" cy="99" r="4.5" fill="#dc2626" />
          <circle cx="116" cy="99" r="4.5" fill="#dc2626" />
          <path d="M78 114 Q52 128 46 152 M122 114 Q148 128 154 152" fill="none" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
          <path d="M84 126 Q100 134 116 126" fill="none" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
  }
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({ id, alt, className = '' }) => {
  const [resolved, setResolved] = useState<ResolvedAsset>(
    () => assetCache.get(id) ?? { status: 'svg' }
  );

  useEffect(() => {
    const cached = assetCache.get(id);
    if (cached) {
      setResolved(cached);
      return;
    }

    let cancelled = false;
    setResolved({ status: 'svg' });

    const probeImage = (src: string): Promise<boolean> =>
      new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img.naturalWidth > 0);
        img.onerror = () => resolve(false);
        img.src = src;
      });

    (async () => {
      const pngSrc = `./img/${id}.png`;
      if (await probeImage(pngSrc)) {
        const next: ResolvedAsset = { status: 'img', src: pngSrc };
        assetCache.set(id, next);
        if (!cancelled) setResolved(next);
        return;
      }

      const webpSrc = `./img/${id}.webp`;
      if (await probeImage(webpSrc)) {
        const next: ResolvedAsset = { status: 'img', src: webpSrc };
        assetCache.set(id, next);
        if (!cancelled) setResolved(next);
        return;
      }

      const jpgSrc = `./img/${id}.jpg`;
      if (await probeImage(jpgSrc)) {
        const next: ResolvedAsset = { status: 'img', src: jpgSrc };
        assetCache.set(id, next);
        if (!cancelled) setResolved(next);
        return;
      }

      const jpegSrc = `./img/${id}.jpeg`;
      if (await probeImage(jpegSrc)) {
        const next: ResolvedAsset = { status: 'img', src: jpegSrc };
        assetCache.set(id, next);
        if (!cancelled) setResolved(next);
        return;
      }

      assetCache.set(id, { status: 'svg' });
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (resolved.status === 'img') {
    return (
      <div className={`relative flex items-center justify-center overflow-hidden select-none ${className}`}>
        <img
          src={resolved.src}
          alt={alt}
          className="h-full w-full object-contain"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative flex items-center justify-center overflow-hidden select-none ${className}`}
    >
      {renderCharacterSvg(id)}
    </div>
  );
};
