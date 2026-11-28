import React, { useState } from 'react';
import {
  Compass,
  Flame,
  Gift,
  Lock,
  Map as MapIcon,
  ShoppingBag,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { CHARACTERS, UNIT_MAP } from '../data/catalog';
import type { AppScreen, CharacterId, SaveState } from '../types/game';
import {
  countDefeatedIslands,
  getEffectiveActiveUnitId,
  getLocalTodayISO,
} from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { ThousandSunnyShip } from './ThousandSunnyShip';
import { WantedPoster } from './WantedPoster';

interface DeckScreenProps {
  state: SaveState;
  onStartDailyMission: () => void;
  onNavigate: (screen: AppScreen) => void;
  onSelectCharacter: (id: CharacterId) => void;
}

export const DeckScreen: React.FC<DeckScreenProps> = ({
  state,
  onStartDailyMission,
  onNavigate,
  onSelectCharacter,
}) => {
  const [showQuickHeroModal, setShowQuickHeroModal] = useState(false);

  const activeUnitId = getEffectiveActiveUnitId(state);
  const activeUnit = UNIT_MAP[activeUnitId];
  const defeatedCount = countDefeatedIslands(state);
  const today = getLocalTodayISO();
  const playedToday = state.lastPlayedDate === today;

  // Next Luffy Gear milestone
  const nextGearInfo =
    defeatedCount < 3
      ? { target: 3, label: 'Luffy Gear 2 (1er Trimestre)', pct: (defeatedCount / 3) * 100 }
      : defeatedCount < 7
        ? { target: 7, label: 'Luffy Gear 4 (2º Trimestre)', pct: ((defeatedCount - 3) / 4) * 100 }
        : defeatedCount < 11
          ? { target: 11, label: 'Luffy Gear 5 Nika (Fin de curso)', pct: ((defeatedCount - 7) / 4) * 100 }
          : { target: 11, label: '¡Todos los Gears de Luffy desbloqueados!', pct: 100 };

  // 5-day streak chest progress
  const streakStep =
    state.streakCount === 0
      ? 0
      : state.streakCount % 5 === 0
        ? 5
        : state.streakCount % 5;

  const isChestDayToday =
    (state.streakCount > 0 && state.streakCount % 5 === 0 && state.lastChestClaimedDate === today) ||
    (!playedToday && (state.streakCount + 1) % 5 === 0 && state.lastPlayedDate !== null);

  const playableHeroes: CharacterId[] = Array.from(
    new Set([...state.unlockedGears, ...state.unlockedCharacters])
  );

  const totalFruits =
    state.inventory.fruta_5050 +
    state.inventory.escudo_haki +
    state.inventory.pista_robin;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-5 sm:px-5">
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column: Interactive Wanted Poster + Gear Progress */}
        <div className="flex flex-col items-center space-y-4 lg:col-span-4">
          <button
            type="button"
            onClick={() => setShowQuickHeroModal(true)}
            className="group relative flex w-full flex-col items-center rounded-3xl p-1 transition hover:scale-[1.01] active:scale-[0.99]"
            title="Toca para cambiar tu personaje o Gear activo"
          >
            <WantedPoster
              pirateName={state.pirateName}
              characterId={state.activeCharacter}
              bounty={state.bounty}
              frameId={state.posterFrame}
            />
            <span className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-amber-400 px-4 py-2 text-sm font-black text-amber-950 shadow-md ring-2 ring-amber-200 group-hover:bg-amber-300">
              <Users className="h-4 w-4" />
              Cambiar Héroe / Gear ({playableHeroes.length})
            </span>
          </button>

          {/* Luffy Gear Progression Card */}
          <div className="w-full max-w-[340px] rounded-3xl border-2 border-rose-400/40 bg-slate-900/75 p-4 text-white shadow-lg">
            <div className="flex items-center justify-between text-xs font-extrabold tracking-wide text-rose-300 uppercase">
              <span>Poder de Luffy (Gears)</span>
              <span>{defeatedCount} / 11 islas</span>
            </div>
            <p className="mt-1 text-sm font-bold text-white">{nextGearInfo.label}</p>
            <div className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full bg-slate-800 ring-1 ring-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-yellow-300 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(6, nextGearInfo.pct))}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-bold text-slate-300">
              <span className={defeatedCount >= 3 ? 'text-amber-300' : ''}>3: Gear 2</span>
              <span className={defeatedCount >= 7 ? 'text-amber-300' : ''}>7: Gear 4</span>
              <span className={defeatedCount >= 11 ? 'text-amber-300' : ''}>11: Gear 5</span>
            </div>
          </div>
        </div>

        {/* Right Column: Main Daily CTA, Streak, Ship & Navigation */}
        <div className="space-y-4 lg:col-span-8">
          {/* Primary Smartick Daily Mission Banner */}
          <div className="relative overflow-hidden rounded-3xl border-4 border-amber-300/80 bg-gradient-to-br from-[#0e4d92] via-[#0369a1] to-[#0f766e] p-5 text-white shadow-2xl sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold tracking-wide text-amber-200 uppercase">
                  <Compass className="h-4 w-4" />
                  <span>Unidad activa: Unidad {activeUnit.id} · {activeUnit.islandName}</span>
                </div>
                <h1 className="text-2xl font-black text-white sm:text-3xl">
                  {activeUnit.title}
                </h1>
                <p className="max-w-xl text-sm font-semibold text-sky-100 sm:text-base">
                  Sesión rápida de 10 preguntas (~10 min): 80% de esta isla + 20% de repaso para derrotar a{' '}
                  <span className="font-black text-amber-300">{activeUnit.villainName}</span>.
                </p>
                {playedToday && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/25 px-3 py-1 text-xs font-extrabold text-emerald-200 ring-1 ring-emerald-300/40">
                    <Sparkles className="h-4 w-4" />
                    ¡Ya navegaste hoy! Puedes seguir practicando para ganar más Berries.
                  </div>
                )}
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={onStartDailyMission}
                  className="flex min-h-[68px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 px-6 py-4 text-xl font-black text-amber-950 shadow-xl ring-4 ring-amber-200/70 transition hover:scale-[1.02] hover:brightness-105 active:scale-95 sm:w-auto sm:text-2xl"
                >
                  <Swords className="h-7 w-7" />
                  <div className="text-left leading-tight">
                    <div>¡ZARPAR!</div>
                    <div className="text-xs font-extrabold uppercase opacity-80">Misión Diaria</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* 5-Day Streak Chest + Thousand Sunny Ship */}
          <div className="grid gap-4 md:grid-cols-12">
            {/* Streak Card */}
            <div className="flex flex-col justify-between rounded-3xl border-2 border-orange-300/40 bg-[#0d335d]/90 p-4 text-white shadow-lg md:col-span-6">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-black text-orange-300">
                    <Flame className="h-5 w-5 text-orange-400" />
                    Racha de Navegación
                  </h2>
                  <span className="rounded-full bg-orange-500/25 px-3 py-0.5 text-sm font-black text-orange-200">
                    {state.streakCount} {state.streakCount === 1 ? 'día' : 'días'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-sky-100">
                  Practica cada día. ¡Cada 5 días seguidos abres un Cofre del Tesoro con doble premio (x2 Berries)!
                </p>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((dayNum) => {
                  const filled = streakStep >= dayNum;
                  const isChest = dayNum === 5;
                  return (
                    <div
                      key={dayNum}
                      className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl border-2 p-1 text-center transition ${
                        filled
                          ? isChest
                            ? 'border-yellow-300 bg-gradient-to-b from-amber-400 to-orange-500 text-amber-950 shadow-md'
                            : 'border-emerald-300 bg-emerald-500/85 text-white'
                          : isChest
                            ? 'border-amber-400/50 bg-amber-950/40 text-amber-200'
                            : 'border-white/15 bg-slate-900/50 text-slate-400'
                      }`}
                    >
                      {isChest ? <Gift className="h-5 w-5" /> : <Flame className="h-4 w-4" />}
                      <span className="mt-0.5 text-[10px] font-black uppercase">
                        {isChest ? 'x2!' : `Día ${dayNum}`}
                      </span>
                    </div>
                  );
                })}
              </div>

              {isChestDayToday && (
                <div className="mt-3 rounded-xl bg-amber-400/20 px-3 py-1.5 text-center text-xs font-black text-amber-200 ring-1 ring-amber-300/40">
                  ¡Hoy es día de Cofre del Tesoro x2 Berries!
                </div>
              )}
            </div>

            {/* Thousand Sunny Showcase Card */}
            <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-sky-300/35 bg-gradient-to-b from-sky-500/25 to-blue-900/60 p-3 text-white shadow-lg md:col-span-6">
              <div className="w-full max-w-[270px] animate-float-slow">
                <ThousandSunnyShip
                  sailStyle={state.sailStyle}
                  flagStyle={state.flagStyle}
                  accessory={state.shipAccessory}
                />
              </div>
              <div className="text-center text-xs font-bold text-sky-100">
                Thousand Sunny · Personalizable en la Tienda
              </div>
            </div>
          </div>

          {/* Big Touch Navigation Buttons */}
          <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="flex min-h-[76px] items-center gap-3.5 rounded-3xl border-2 border-teal-300/60 bg-gradient-to-br from-teal-600 to-emerald-800 p-4 text-left text-white shadow-lg transition hover:brightness-110 active:scale-95"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
                <MapIcon className="h-7 w-7 text-teal-100" />
              </div>
              <div>
                <div className="text-base font-black leading-tight sm:text-lg">Mapa Grand Line</div>
                <div className="text-xs font-bold text-teal-100">
                  11 Islas · Jefes ({defeatedCount}/11)
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="flex min-h-[76px] items-center gap-3.5 rounded-3xl border-2 border-amber-300/60 bg-gradient-to-br from-amber-600 to-orange-700 p-4 text-left text-white shadow-lg transition hover:brightness-110 active:scale-95"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20">
                <ShoppingBag className="h-7 w-7 text-amber-100" />
              </div>
              <div>
                <div className="text-base font-black leading-tight sm:text-lg">Tripulación y Barco</div>
                <div className="text-xs font-bold text-amber-100">
                  Tienda · {totalFruits} Frutas del Diablo
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('parents')}
              className="flex min-h-[76px] items-center gap-3.5 rounded-3xl border-2 border-slate-500/50 bg-slate-800/85 p-4 text-left text-slate-100 shadow-lg transition hover:bg-slate-700 active:scale-95"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-700">
                <Lock className="h-6 w-6 text-slate-300" />
              </div>
              <div>
                <div className="text-base font-black leading-tight sm:text-lg">Panel de Padres</div>
                <div className="text-xs font-bold text-slate-300">
                  Ritmo del cole · PIN
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Hero / Gear Picker Modal */}
      {showQuickHeroModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="animate-pop-in max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-4 border-amber-400 bg-[#0d2d53] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <h3 className="text-xl font-black text-amber-300">
                Elige tu Héroe o Transformación
              </h3>
              <button
                type="button"
                onClick={() => setShowQuickHeroModal(false)}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-white hover:bg-slate-700"
                aria-label="Cerrar"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {playableHeroes.map((charId) => {
                const info = CHARACTERS[charId];
                const isSelected = state.activeCharacter === charId;
                return (
                  <button
                    key={charId}
                    type="button"
                    onClick={() => {
                      onSelectCharacter(charId);
                      setShowQuickHeroModal(false);
                    }}
                    className={`flex min-h-[76px] items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-95 ${
                      isSelected
                        ? 'border-amber-300 bg-amber-500/25 ring-2 ring-amber-300'
                        : 'border-white/15 bg-slate-900/50 hover:bg-slate-800'
                    }`}
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-sky-100 p-0.5">
                      <CharacterAvatar id={charId} alt={info.name} className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-black text-white">{info.name}</div>
                      <div className="truncate text-xs font-bold text-amber-200">{info.attackName}</div>
                    </div>
                    {isSelected && (
                      <span className="rounded-xl bg-amber-400 px-2.5 py-1 text-xs font-black text-amber-950">
                        Activo
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex justify-end gap-3 border-t border-white/15 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowQuickHeroModal(false);
                  onNavigate('shop');
                }}
                className="min-h-[48px] rounded-2xl bg-amber-400 px-5 py-2.5 font-black text-amber-950 hover:bg-amber-300"
              >
                Ir a la Tienda a reclutar más
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
