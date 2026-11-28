import React from 'react';
import { Anchor, ArrowLeft, Flame, Lock, Volume2, VolumeX } from 'lucide-react';
import type { AppScreen } from '../types/game';
import { formatBerries } from '../utils/storage';

interface TopBarProps {
  screen: AppScreen;
  berries: number;
  streakCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigate: (screen: AppScreen) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  screen,
  berries,
  streakCount,
  soundEnabled,
  onToggleSound,
  onNavigate,
}) => {
  const showBack = screen !== 'deck' && screen !== 'onboarding';

  return (
    <header className="sticky top-0 z-40 border-b-2 border-amber-400/40 bg-[#0b2545]/95 px-3 py-2.5 text-white shadow-lg backdrop-blur-md sm:px-5">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3">
          {showBack ? (
            <button
              type="button"
              onClick={() => onNavigate('deck')}
              className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-sky-700/80 px-3.5 py-2 text-sm font-extrabold text-white shadow transition hover:bg-sky-600 active:scale-95 sm:text-base"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="hidden sm:inline">Cubierta</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow ring-2 ring-amber-200">
                <Anchor className="h-6 w-6" />
              </div>
              <div>
                <div className="text-lg font-black tracking-wide text-amber-300 leading-tight sm:text-xl">
                  MundoCono
                </div>
                <div className="hidden text-[11px] font-semibold text-sky-200 sm:block">
                  4º Primaria · Andalucía
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {screen !== 'onboarding' && (
            <>
              <div
                className="flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-amber-400/50 bg-amber-950/60 px-3 py-1.5 shadow-inner"
                title="Tus Berries disponibles"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-amber-950">
                  ฿
                </span>
                <span className="text-sm font-black text-amber-300 sm:text-base">
                  {formatBerries(berries)}
                </span>
              </div>

              <div
                className="flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-orange-400/40 bg-orange-950/50 px-3 py-1.5"
                title="Racha de días seguidos practicando"
              >
                <Flame className="h-5 w-5 text-orange-400" />
                <span className="text-sm font-black text-orange-200 sm:text-base">
                  {streakCount} {streakCount === 1 ? 'día' : 'días'}
                </span>
              </div>
            </>
          )}

          {/* Always-visible Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
            className={`flex min-h-[48px] min-w-[48px] items-center justify-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-bold shadow transition active:scale-95 ${
              soundEnabled
                ? 'bg-emerald-600/90 text-white hover:bg-emerald-500'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            <span className="hidden md:inline">{soundEnabled ? 'Sonido' : 'Silencio'}</span>
          </button>

          {/* Discreet Parent Panel Icon */}
          {screen !== 'onboarding' && screen !== 'battle' && screen !== 'parents' && (
            <button
              type="button"
              onClick={() => onNavigate('parents')}
              aria-label="Panel de Padres"
              title="Panel de Padres (PIN)"
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-slate-800/80 text-slate-300 ring-1 ring-slate-600 transition hover:bg-slate-700 hover:text-white active:scale-95"
            >
              <Lock className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
