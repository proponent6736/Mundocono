import React from 'react';
import type { FlagStyleId, SailStyleId, ShipAccessoryId } from '../types/game';

interface ThousandSunnyShipProps {
  sailStyle: SailStyleId;
  flagStyle: FlagStyleId;
  accessory: ShipAccessoryId;
  className?: string;
}

export const ThousandSunnyShip: React.FC<ThousandSunnyShipProps> = ({
  sailStyle,
  flagStyle,
  accessory,
  className = '',
}) => {
  const sailColors: Record<SailStyleId, { main: string; stripe: string; trim: string }> = {
    classic: { main: '#fefce8', stripe: '#dc2626', trim: '#92400e' },
    ocean: { main: '#0284c7', stripe: '#bae6fd', trim: '#0c4a6e' },
    strawhat: { main: '#dc2626', stripe: '#facc15', trim: '#7f1d1d' },
    tangerine: { main: '#fb923c', stripe: '#ffffff', trim: '#c2410c' },
    gold: { main: '#facc15', stripe: '#fef08a', trim: '#a16207' },
  };

  const sail = sailColors[sailStyle];

  return (
    <div className={`relative select-none ${className}`}>
      <svg viewBox="0 0 360 240" className="h-full w-full drop-shadow-lg" aria-label="Barco Thousand Sunny">
        {/* Sky glow */}
        <circle cx="290" cy="48" r="28" fill="#fde047" opacity="0.75" />
        <circle cx="290" cy="48" r="38" fill="#fef08a" opacity="0.25" />

        {/* Back Mast & Small Sail */}
        <rect x="115" y="56" width="8" height="106" rx="3" fill="#78350f" />
        <path
          d="M123 64 Q156 88 123 122 L88 118 Q106 90 92 68 Z"
          fill={sail.main}
          stroke={sail.trim}
          strokeWidth="2.5"
        />

        {/* Main Mast */}
        <rect x="182" y="28" width="10" height="134" rx="3" fill="#78350f" />

        {/* Pirate Flag at Top */}
        <g transform="translate(192, 26)">
          {flagStyle === 'andalucia' ? (
            <>
              <path d="M0 0 L52 4 L46 28 L0 26 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
              <rect x="2" y="9" width="44" height="8" fill="#ffffff" />
              <circle cx="24" cy="13" r="5" fill="#facc15" />
            </>
          ) : flagStyle === 'santoryu' ? (
            <>
              <path d="M0 0 L52 4 L46 28 L0 26 Z" fill="#14532d" stroke="#052e16" strokeWidth="1.5" />
              <line x1="10" y1="6" x2="38" y2="22" stroke="#e2e8f0" strokeWidth="2.5" />
              <line x1="38" y1="6" x2="10" y2="22" stroke="#e2e8f0" strokeWidth="2.5" />
              <circle cx="24" cy="13" r="5.5" fill="#bbf7d0" />
            </>
          ) : flagStyle === 'nika' ? (
            <>
              <path d="M0 0 L52 4 L46 28 L0 26 Z" fill="#f8fafc" stroke="#6366f1" strokeWidth="1.5" />
              <circle cx="24" cy="13" r="7" fill="#facc15" />
              <circle cx="24" cy="13" r="3" fill="#ffffff" />
            </>
          ) : (
            <>
              <path d="M0 0 L52 4 L46 28 L0 26 Z" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
              <circle cx="24" cy="14" r="6" fill="#ffffff" />
              <path d="M16 11 Q24 5 32 11 Z" fill="#facc15" />
              <rect x="17" y="10" width="14" height="2.5" fill="#dc2626" />
            </>
          )}
        </g>

        {/* Main Sail */}
        <path
          d="M132 54 Q188 46 244 54 Q264 96 244 136 Q188 128 132 136 Q150 94 132 54 Z"
          fill={sail.main}
          stroke={sail.trim}
          strokeWidth="3"
        />
        {/* Sail Stripe / Emblem */}
        <path
          d="M142 86 Q188 80 248 86 L248 102 Q188 96 142 102 Z"
          fill={sail.stripe}
          opacity="0.9"
        />
        <circle cx="192" cy="94" r="14" fill="#ffffff" stroke={sail.trim} strokeWidth="2.5" />
        <path d="M182 93 Q192 84 202 93 Z" fill="#facc15" />
        <rect x="182" y="92" width="20" height="3.5" fill="#dc2626" />

        {/* Ship Accessories on Deck */}
        {accessory === 'tangerines' && (
          <g>
            <rect x="106" y="138" width="6" height="20" fill="#78350f" />
            <circle cx="109" cy="134" r="14" fill="#16a34a" />
            <circle cx="103" cy="132" r="3.5" fill="#fb923c" />
            <circle cx="114" cy="136" r="3.5" fill="#fb923c" />
            <circle cx="109" cy="126" r="3.5" fill="#fb923c" />
          </g>
        )}

        {accessory === 'aquarium' && (
          <g>
            <rect x="92" y="134" width="44" height="24" rx="6" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
            <ellipse cx="108" cy="146" rx="5" ry="3" fill="#f97316" />
            <ellipse cx="123" cy="143" rx="4" ry="2.5" fill="#fde047" />
          </g>
        )}

        {accessory === 'gaon' && (
          <g>
            <rect x="242" y="142" width="32" height="12" rx="4" fill="#facc15" stroke="#92400e" strokeWidth="2" />
            <circle cx="274" cy="148" r="6" fill="#78350f" />
          </g>
        )}

        {/* Ship Wooden Hull */}
        <path
          d="M54 156 L276 156 L252 196 L82 196 Z"
          fill="#b45309"
          stroke="#451a03"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Hull Red Trim */}
        <path d="M62 162 L268 162 L262 174 L68 174 Z" fill="#dc2626" />
        {/* Portholes */}
        <circle cx="110" cy="182" r="6" fill="#bae6fd" stroke="#facc15" strokeWidth="2" />
        <circle cx="144" cy="182" r="6" fill="#bae6fd" stroke="#facc15" strokeWidth="2" />
        <circle cx="178" cy="182" r="6" fill="#bae6fd" stroke="#facc15" strokeWidth="2" />

        {/* Iconic Lion Figurehead (Thousand Sunny) */}
        <g transform="translate(274, 152)">
          {accessory === 'lion_glow' && (
            <circle cx="0" cy="0" r="32" fill="#fde047" opacity="0.45" />
          )}
          {/* Lion Mane */}
          <circle cx="0" cy="0" r="22" fill="#f97316" stroke="#9a3412" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="15" fill="#facc15" stroke="#9a3412" strokeWidth="2" />
          <circle cx="-5" cy="-3" r="2.2" fill="#0f172a" />
          <circle cx="5" cy="-3" r="2.2" fill="#0f172a" />
          <polygon points="-3,3 3,3 0,7" fill="#78350f" />
        </g>

        {/* Animated Ocean Waves */}
        <path
          d="M16 196 Q50 184 84 196 T152 196 T220 196 T288 196 T344 196 L344 232 L16 232 Z"
          fill="#0284c7"
          opacity="0.92"
        />
        <path
          d="M16 208 Q56 196 96 208 T176 208 T256 208 T344 208 L344 236 L16 236 Z"
          fill="#0369a1"
        />
      </svg>
    </div>
  );
};
