import React from 'react';
import { CHARACTERS } from '../data/catalog';
import type { CharacterId, PosterFrameId } from '../types/game';
import { formatBerries } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';

interface WantedPosterProps {
  pirateName: string;
  characterId: CharacterId;
  bounty: number;
  frameId: PosterFrameId;
  compact?: boolean;
}

const FRAME_STYLES: Record<PosterFrameId, { outer: string; inner: string; badge: string }> = {
  classic: {
    outer: 'bg-[#e6cf9e] border-[#78350f] shadow-xl',
    inner: 'bg-[#f6ead0] border-[#92400e]',
    badge: 'bg-amber-900 text-amber-100',
  },
  marine_blue: {
    outer: 'bg-gradient-to-br from-sky-500 to-blue-800 border-sky-200 shadow-xl',
    inner: 'bg-[#f0f9ff] border-sky-700',
    badge: 'bg-sky-800 text-sky-100',
  },
  magma: {
    outer: 'bg-gradient-to-br from-red-600 via-orange-500 to-amber-500 border-amber-200 shadow-xl',
    inner: 'bg-[#fff7ed] border-red-800',
    badge: 'bg-red-800 text-amber-100',
  },
  gold_king: {
    outer: 'bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 border-yellow-100 shadow-2xl',
    inner: 'bg-[#fefce8] border-amber-700',
    badge: 'bg-amber-700 text-yellow-100',
  },
  nika_rays: {
    outer: 'bg-gradient-to-br from-white via-indigo-200 to-violet-400 border-white shadow-2xl',
    inner: 'bg-gradient-to-b from-white to-indigo-50 border-indigo-400',
    badge: 'bg-indigo-700 text-white',
  },
};

export const WantedPoster: React.FC<WantedPosterProps> = ({
  pirateName,
  characterId,
  bounty,
  frameId,
  compact = false,
}) => {
  const frame = FRAME_STYLES[frameId];
  const charInfo = CHARACTERS[characterId];

  return (
    <div
      className={`rounded-2xl border-4 p-2.5 transition-all ${frame.outer} ${
        compact ? 'w-full max-w-[270px]' : 'w-full max-w-[320px]'
      }`}
    >
      <div className={`rounded-xl border-2 px-3 py-3 text-center ${frame.inner}`}>
        <div className="font-serif text-2xl font-black tracking-[0.22em] text-amber-950 sm:text-3xl">
          SE BUSCA
        </div>
        <div className="mb-2 text-[10px] font-bold tracking-[0.3em] text-amber-800 uppercase">
          WANTED · DEAD OR ALIVE
        </div>

        <div className="mx-auto my-2 flex aspect-square w-36 items-center justify-center overflow-hidden rounded-xl border-2 border-amber-900/50 bg-sky-100/80 p-1.5 shadow-inner sm:w-40">
          <CharacterAvatar id={characterId} alt={charInfo.name} className="h-full w-full rounded-lg" />
        </div>

        <div
          className={`mt-2 break-words font-serif font-black tracking-wide text-slate-900 uppercase leading-tight ${
            compact ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
          }`}
        >
          {pirateName || 'Capitán Pirata'}
        </div>

        <div className={`mx-auto mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-bold ${frame.badge}`}>
          {charInfo.name}
        </div>

        <div className="mt-2.5 flex items-center justify-center gap-1.5 border-t-2 border-dashed border-amber-800/30 pt-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-amber-950 ring-2 ring-amber-700">
            ฿
          </span>
          <span className="font-serif text-xl font-black tracking-wider text-amber-950 sm:text-2xl">
            {formatBerries(bounty)}
          </span>
          <span className="text-xs font-bold text-amber-800 uppercase">Berries</span>
        </div>
      </div>
    </div>
  );
};
