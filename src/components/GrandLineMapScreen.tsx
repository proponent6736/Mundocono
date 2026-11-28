import React, { useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Lock,
  Play,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';
import { UNITS, UNIT_MAP } from '../data/catalog';
import { QUESTIONS_BY_UNIT } from '../data/unidades';
import type { SaveState } from '../types/game';
import { getEffectiveActiveUnitId, isUnitAccessible } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';

interface GrandLineMapScreenProps {
  state: SaveState;
  onSetActiveUnit: (unitId: number) => void;
  onStartPhaseTraining: (unitId: number, saberBasico: string) => void;
  onStartBossBattle: (unitId: number) => void;
}

export const GrandLineMapScreen: React.FC<GrandLineMapScreenProps> = ({
  state,
  onSetActiveUnit,
  onStartPhaseTraining,
  onStartBossBattle,
}) => {
  const effectiveActive = getEffectiveActiveUnitId(state);
  const [selectedUnitId, setSelectedUnitId] = useState<number>(effectiveActive);

  const selectedUnit = UNIT_MAP[selectedUnitId];
  const selectedAccessible = isUnitAccessible(state, selectedUnitId);
  const selectedStats = state.unitStats[selectedUnitId];
  const unitQuestions = QUESTIONS_BY_UNIT[selectedUnitId] ?? [];

  const trimesters: Array<{ num: 1 | 2 | 3; label: string; rewardHint: string }> = [
    { num: 1, label: 'Trimestre 1 · Mar del Oeste', rewardHint: '3 islas vencidas = Luffy Gear 2' },
    { num: 2, label: 'Trimestre 2 · Paraíso Grand Line', rewardHint: '7 islas vencidas = Luffy Gear 4' },
    { num: 3, label: 'Trimestre 3 · Nuevo Mundo', rewardHint: '11 islas vencidas = Luffy Gear 5 Nika' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-5 sm:px-5">
      <div className="rounded-3xl border-2 border-teal-300/40 bg-[#0d335d]/90 p-4 text-white shadow-xl sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-black text-amber-300 sm:text-3xl">
              <Compass className="h-7 w-7" />
              Mapa de la Grand Line
            </h1>
            <p className="text-sm font-semibold text-sky-100">
              Explora las 11 islas de 4º de Primaria. Entrena sus saberes básicos y vence al Jefe de cada isla.
            </p>
          </div>
          {!state.freeMode && (
            <div className="rounded-2xl bg-slate-900/65 px-3.5 py-2 text-xs font-bold text-sky-200 ring-1 ring-white/15">
              Las islas cerradas las activan papá/mamá en el Panel de Padres según avancéis en el cole.
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Route of 11 Islands grouped by Trimester */}
        <div className="space-y-5 lg:col-span-7">
          {trimesters.map((trim) => {
            const unitsInTrim = UNITS.filter((u) => u.trimester === trim.num);
            return (
              <div
                key={trim.num}
                className="rounded-3xl border-2 border-white/15 bg-slate-900/60 p-4 text-white shadow-lg"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-black text-amber-300">{trim.label}</h2>
                  <span className="rounded-full bg-rose-500/20 px-3 py-0.5 text-xs font-extrabold text-rose-200 ring-1 ring-rose-400/30">
                    {trim.rewardHint}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {unitsInTrim.map((unit) => {
                    const accessible = isUnitAccessible(state, unit.id);
                    const stats = state.unitStats[unit.id];
                    const isSelected = selectedUnitId === unit.id;
                    const isActive = effectiveActive === unit.id;
                    const accuracy =
                      stats && stats.attempts > 0
                        ? Math.round((stats.correct / stats.attempts) * 100)
                        : null;

                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => setSelectedUnitId(unit.id)}
                        className={`flex min-h-[88px] items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-95 ${
                          isSelected
                            ? 'border-amber-300 bg-sky-700/80 ring-2 ring-amber-300'
                            : accessible
                              ? 'border-sky-400/40 bg-[#103c6e] hover:bg-[#144882]'
                              : 'border-slate-700 bg-slate-900/70 opacity-75'
                        }`}
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-white/25 bg-slate-800 p-0.5">
                          <CharacterAvatar
                            id={unit.villainId}
                            alt={unit.villainName}
                            className={`h-full w-full ${!accessible ? 'grayscale opacity-60' : ''}`}
                          />
                          {!accessible && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55">
                              <Lock className="h-5 w-5 text-slate-200" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-amber-300 uppercase">
                              U{unit.id} · {unit.islandName}
                            </span>
                            {isActive && (
                              <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-amber-950">
                                ACTIVA
                              </span>
                            )}
                          </div>
                          <div className="truncate text-sm font-black text-white">
                            {unit.title}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs font-bold">
                            {stats?.bossDefeated ? (
                              <span className="inline-flex items-center gap-1 text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Jefe vencido
                              </span>
                            ) : accessible ? (
                              <span className="text-sky-200">Jefe: {unit.villainName}</span>
                            ) : (
                              <span className="text-slate-400">Bloqueada</span>
                            )}
                            {accuracy !== null && (
                              <span className="rounded bg-black/25 px-1.5 py-0.5 text-[11px] text-amber-200">
                                {accuracy}%
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Island Briefing & Phases */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 rounded-3xl border-4 border-amber-300/70 bg-gradient-to-b from-[#103f75] to-[#0a2444] p-5 text-white shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-3xl border-2 border-amber-300 bg-slate-800 p-1 shadow-lg">
                <CharacterAvatar
                  id={selectedUnit.villainId}
                  alt={selectedUnit.villainName}
                  className="h-full w-full"
                />
              </div>
              <div>
                <div className="text-xs font-black tracking-wider text-amber-300 uppercase">
                  Unidad {selectedUnit.id} · {selectedUnit.islandName}
                </div>
                <h2 className="text-xl font-black text-white sm:text-2xl">
                  {selectedUnit.title}
                </h2>
                <div className="text-xs font-bold text-rose-200">
                  Jefe de la Isla: {selectedUnit.villainName} ({selectedUnit.villainTitle})
                </div>
              </div>
            </div>

            <p className="mt-3 rounded-2xl bg-slate-950/35 p-3 text-sm font-semibold text-sky-100">
              {selectedUnit.description}
            </p>

            {!selectedAccessible ? (
              <div className="mt-5 rounded-2xl border-2 border-slate-600 bg-slate-900/80 p-4 text-center">
                <ShieldAlert className="mx-auto h-10 w-10 text-amber-300" />
                <p className="mt-2 text-base font-black text-white">
                  Isla esperando luz verde del cole
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-300">
                  Cuando empecéis la Unidad {selectedUnit.id} en clase, papá o mamá pueden activarla en el Panel de Padres (o activar el Modo Libre).
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {effectiveActive !== selectedUnit.id && (
                  <button
                    type="button"
                    onClick={() => onSetActiveUnit(selectedUnit.id)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-300/60 bg-amber-400/20 px-4 py-2 text-sm font-black text-amber-200 transition hover:bg-amber-400/30 active:scale-95"
                  >
                    <Sparkles className="h-4 w-4" />
                    Fijar como Isla Activa para la Misión Diaria
                  </button>
                )}

                <div>
                  <h3 className="mb-2 text-xs font-black tracking-wider text-sky-200 uppercase">
                    Fases de entrenamiento (Saberes básicos)
                  </h3>
                  <div className="space-y-2">
                    {selectedUnit.saberes.map((saber, idx) => {
                      const saberQuestions = unitQuestions.filter((q) => q.saberBasico === saber);
                      const masteredCount = saberQuestions.filter((q) =>
                        selectedStats?.answeredQuestionIds.includes(q.id)
                      ).length;

                      return (
                        <button
                          key={saber}
                          type="button"
                          onClick={() => onStartPhaseTraining(selectedUnit.id, saber)}
                          className="flex min-h-[56px] w-full items-center justify-between gap-2 rounded-2xl border border-sky-300/30 bg-sky-900/55 px-3.5 py-2.5 text-left transition hover:bg-sky-800 active:scale-98"
                        >
                          <div>
                            <div className="text-sm font-black text-white">
                              Fase {idx + 1}: {saber}
                            </div>
                            <div className="text-xs font-bold text-sky-200">
                              Dominadas: {masteredCount} / {saberQuestions.length} preguntas
                            </div>
                          </div>
                          <span className="flex shrink-0 items-center gap-1 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-black text-white shadow">
                            <Play className="h-3.5 w-3.5" />
                            Entrenar
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Boss Battle Button */}
                <div className="border-t border-white/15 pt-3">
                  <button
                    type="button"
                    onClick={() => onStartBossBattle(selectedUnit.id)}
                    className={`flex min-h-[64px] w-full items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-lg font-black shadow-xl transition active:scale-95 ${
                      selectedStats?.bossDefeated
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:brightness-110'
                        : 'bg-gradient-to-r from-rose-500 via-red-500 to-amber-500 text-white ring-2 ring-amber-300 hover:brightness-110'
                    }`}
                  >
                    <Swords className="h-6 w-6" />
                    <span>
                      {selectedStats?.bossDefeated
                        ? `Volver a combatir vs ${selectedUnit.villainName}`
                        : `¡Combate de Jefe vs ${selectedUnit.villainName}!`}
                    </span>
                  </button>
                  <p className="mt-1.5 text-center text-xs font-semibold text-sky-200">
                    10 preguntas de toda la unidad. ¡Vencer desbloquea progreso hacia los Gears de Luffy!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
