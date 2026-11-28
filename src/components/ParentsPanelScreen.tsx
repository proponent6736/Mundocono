import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Copy,
  Download,
  Gift,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Unlock,
  Upload,
} from 'lucide-react';
import { UNITS } from '../data/catalog';
import type { SaveState } from '../types/game';
import { soundManager } from '../utils/soundManager';
import {
  countDefeatedIslands,
  decodeSaveBackup,
  encodeSaveBackup,
  formatBerries,
} from '../utils/storage';

interface ParentsPanelScreenProps {
  state: SaveState;
  onToggleUnitEnabled: (unitId: number) => void;
  onToggleFreeMode: (val: boolean) => void;
  onGrantBonusBerries: (amount: number) => void;
  onChangePin: (newPin: string) => void;
  onImportState: (restored: SaveState) => void;
  onFullReset: () => void;
}

export const ParentsPanelScreen: React.FC<ParentsPanelScreenProps> = ({
  state,
  onToggleUnitEnabled,
  onToggleFreeMode,
  onGrantBonusBerries,
  onChangePin,
  onImportState,
  onFullReset,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Inside panel states
  const [bonusToast, setBonusToast] = useState('');
  const [exportCode, setExportCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const [newPin, setNewPin] = useState('');
  const [pinChangedMsg, setPinChangedMsg] = useState('');

  // Double confirmation reset
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetConfirmWord, setResetConfirmWord] = useState('');

  const handleDigit = (d: string) => {
    soundManager.playTap();
    if (pinInput.length >= 4) return;
    const next = pinInput + d;
    setPinInput(next);
    setPinError('');
    if (next.length === 4) {
      if (next === state.parentPin) {
        soundManager.playChestOpen();
        setUnlocked(true);
      } else {
        soundManager.playError();
        setPinError('PIN incorrecto. Inténtalo de nuevo.');
        setTimeout(() => setPinInput(''), 400);
      }
    }
  };

  const handleBackspace = () => {
    soundManager.playTap();
    setPinInput((p) => p.slice(0, -1));
    setPinError('');
  };

  if (!unlocked) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-10">
        <div className="w-full rounded-3xl border-2 border-slate-500/60 bg-slate-900/90 p-6 text-center text-white shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 ring-2 ring-amber-300/40">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="mt-3 text-2xl font-black text-white">Panel de Padres</h1>
          <p className="mt-1 text-sm font-semibold text-slate-300">
            Introduce el PIN de 4 dígitos para acceder al control escolar y estadísticas.
          </p>

          {/* 4 PIN dots */}
          <div className="my-5 flex justify-center gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-2xl font-black ${
                  pinInput.length > i
                    ? 'border-amber-300 bg-amber-400 text-amber-950'
                    : 'border-slate-600 bg-slate-800 text-slate-500'
                }`}
              >
                {pinInput.length > i ? '●' : ''}
              </div>
            ))}
          </div>

          {pinError && (
            <p className="mb-3 rounded-xl bg-rose-500/25 px-3 py-2 text-sm font-bold text-rose-200">
              {pinError}
            </p>
          )}

          {/* Tablet-friendly Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="min-h-[58px] rounded-2xl bg-slate-800 text-2xl font-black text-white shadow transition hover:bg-slate-700 active:scale-95"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPinInput('')}
              className="min-h-[58px] rounded-2xl bg-slate-800/70 text-sm font-black text-slate-300 hover:bg-slate-700 active:scale-95"
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="min-h-[58px] rounded-2xl bg-slate-800 text-2xl font-black text-white shadow transition hover:bg-slate-700 active:scale-95"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="min-h-[58px] rounded-2xl bg-slate-800/70 text-sm font-black text-amber-300 hover:bg-slate-700 active:scale-95"
            >
              Borrar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Compute global & weakest saber stats
  const unitValues = Object.values(state.unitStats);
  const totalAttempts = unitValues.reduce((acc, u) => acc + u.attempts, 0);
  const totalCorrect = unitValues.reduce((acc, u) => acc + u.correct, 0);
  const globalAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const weakSaberes = Object.entries(state.saberStats)
    .map(([key, stat]) => {
      const [unitIdStr, saberName] = key.split('::');
      const unitId = Number(unitIdStr);
      const accuracy = stat.attempts > 0 ? Math.round(((stat.attempts - stat.mistakes) / stat.attempts) * 100) : 100;
      return {
        key,
        unitId,
        saberName,
        attempts: stat.attempts,
        mistakes: stat.mistakes,
        accuracy,
      };
    })
    .filter((s) => s.mistakes > 0)
    .sort((a, b) => b.mistakes - a.mistakes || a.accuracy - b.accuracy);

  const handleGiftBerries = (amount: number) => {
    soundManager.playChestOpen();
    onGrantBonusBerries(amount);
    setBonusToast(`¡Cofre entregado! +${amount} Berries añadidos para ${state.pirateName}.`);
    setTimeout(() => setBonusToast(''), 3500);
  };

  const handleExport = async () => {
    const code = encodeSaveBackup(state);
    setExportCode(code);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  const handleImport = () => {
    try {
      const restored = decodeSaveBackup(importText);
      onImportState(restored);
      soundManager.playChestOpen();
      setImportStatus({ ok: true, msg: '¡Partida restaurada correctamente!' });
      setImportText('');
    } catch {
      soundManager.playError();
      setImportStatus({
        ok: false,
        msg: 'El código pegado no es válido o está incompleto.',
      });
    }
  };

  const handlePinSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setPinChangedMsg('El PIN debe tener exactamente 4 números.');
      return;
    }
    onChangePin(newPin);
    setNewPin('');
    setPinChangedMsg('PIN actualizado correctamente.');
    setTimeout(() => setPinChangedMsg(''), 3000);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3 py-5 text-white sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-amber-300/50 bg-slate-900/90 p-5 shadow-xl">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-amber-300 sm:text-3xl">
            <ShieldCheck className="h-7 w-7" />
            Panel de Control de Padres
          </h1>
          <p className="text-sm font-semibold text-slate-300">
            Pirata: <span className="text-white">{state.pirateName}</span> · Recompensa:{' '}
            {formatBerries(state.bounty)} ฿ · Islas superadas: {countDefeatedIslands(state)}/11
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUnlocked(false)}
          className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-slate-800 px-4 py-2 text-sm font-black text-slate-200 hover:bg-slate-700"
        >
          <Lock className="h-4 w-4" /> Bloquear panel
        </button>
      </div>

      {/* 1. STATS SUMMARY & WEAK SABERES */}
      <section className="space-y-4 rounded-3xl border-2 border-sky-400/30 bg-slate-900/85 p-5 shadow-xl">
        <h2 className="flex items-center gap-2 text-xl font-black text-sky-300">
          <BarChart3 className="h-6 w-6" />
          Estadísticas de Progreso
        </h2>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-slate-800 p-4">
            <div className="text-xs font-bold text-slate-400 uppercase">Sesiones totales</div>
            <div className="mt-1 text-3xl font-black text-white">{state.totalSessions}</div>
          </div>
          <div className="rounded-2xl bg-slate-800 p-4">
            <div className="text-xs font-bold text-slate-400 uppercase">Racha actual / Mejor</div>
            <div className="mt-1 text-3xl font-black text-orange-300">
              {state.streakCount} <span className="text-base text-slate-400">/ {state.bestStreak} días</span>
            </div>
          </div>
          <div className="rounded-2xl bg-slate-800 p-4">
            <div className="text-xs font-bold text-slate-400 uppercase">Acierto global</div>
            <div className="mt-1 text-3xl font-black text-emerald-300">{globalAccuracy}%</div>
          </div>
          <div className="rounded-2xl bg-slate-800 p-4">
            <div className="text-xs font-bold text-slate-400 uppercase">Preguntas respondidas</div>
            <div className="mt-1 text-3xl font-black text-sky-300">{totalAttempts}</div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Weakest Saberes */}
          <div className="rounded-2xl border border-rose-400/30 bg-slate-950/60 p-4">
            <h3 className="text-base font-black text-rose-300">
              Saberes básicos donde más falla (para repasar)
            </h3>
            {weakSaberes.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">
                Todavía no hay errores registrados en ningún saber básico.
              </p>
            ) : (
              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
                {weakSaberes.map((s) => (
                  <div
                    key={s.key}
                    className="flex items-center justify-between rounded-xl bg-slate-800/80 px-3 py-2 text-sm"
                  >
                    <div>
                      <div className="font-bold text-white">
                        U{s.unitId}: {s.saberName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {s.mistakes} {s.mistakes === 1 ? 'fallo' : 'fallos'} de {s.attempts} intentos
                      </div>
                    </div>
                    <span className="rounded-lg bg-rose-500/25 px-2.5 py-1 text-xs font-black text-rose-200">
                      {s.accuracy}% acierto
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Per-Unit Accuracy */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="text-base font-black text-amber-300">Porcentaje de acierto por unidad</h3>
            <div className="mt-3 space-y-2 max-h-64 overflow-y-auto pr-1">
              {UNITS.map((u) => {
                const st = state.unitStats[u.id];
                const pct =
                  st && st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : null;
                return (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-xl bg-slate-800/70 px-3 py-2 text-sm"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-bold text-white">
                        U{u.id}. {u.title}
                      </div>
                      <div className="text-xs text-slate-400">
                        {st.attempts} intentos · {st.bossDefeated ? 'Jefe derrotado ✓' : 'Jefe pendiente'}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-black ${
                        pct === null
                          ? 'bg-slate-700 text-slate-300'
                          : pct >= 75
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'bg-amber-500/25 text-amber-200'
                      }`}
                    >
                      {pct === null ? 'Sin datos' : `${pct}%`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. SCHOOL PACE CONTROL (11 UNITS) */}
      <section className="space-y-4 rounded-3xl border-2 border-teal-400/35 bg-slate-900/85 p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-teal-300">
              <Unlock className="h-6 w-6" />
              Control del Ritmo del Colegio (11 Unidades)
            </h2>
            <p className="text-sm text-slate-300">
              Activa o bloquea cada unidad según lo que vaya dando en clase, o activa el Modo Libre.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playTap();
              onToggleFreeMode(!state.freeMode);
            }}
            className={`flex min-h-[52px] items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-black transition active:scale-95 ${
              state.freeMode
                ? 'bg-emerald-500 text-white shadow-lg ring-2 ring-emerald-200'
                : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
            }`}
          >
            <span>Modo Libre (11 islas): {state.freeMode ? 'ACTIVADO' : 'DESACTIVADO'}</span>
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {UNITS.map((u) => {
            const enabled = state.enabledUnits.includes(u.id);
            const effectiveOpen = state.freeMode || enabled;
            return (
              <button
                key={u.id}
                type="button"
                disabled={state.freeMode}
                onClick={() => {
                  soundManager.playTap();
                  onToggleUnitEnabled(u.id);
                }}
                className={`flex min-h-[64px] items-center justify-between gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-98 ${
                  effectiveOpen
                    ? 'border-emerald-400/60 bg-emerald-950/40'
                    : 'border-slate-700 bg-slate-800/60 opacity-80'
                } ${state.freeMode ? 'cursor-default' : ''}`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-black text-amber-300">
                    Trimestre {u.trimester} · Unidad {u.id}
                  </div>
                  <div className="truncate text-sm font-bold text-white">{u.title}</div>
                </div>
                <span
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-black ${
                    effectiveOpen ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {state.freeMode ? 'Libre' : enabled ? 'Activa' : 'Bloqueada'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. COFRE BONUS MANUAL + BACKUP + PIN + RESET */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Manual Bonus Chest */}
        <section className="space-y-4 rounded-3xl border-2 border-amber-400/40 bg-slate-900/85 p-5 shadow-xl">
          <h2 className="flex items-center gap-2 text-xl font-black text-amber-300">
            <Gift className="h-6 w-6" />
            Cofre Bonus Manual
          </h2>
          <p className="text-sm text-slate-300">
            Premia al peque con Berries extra cuando saque una buena nota en clase o haga sus deberes con ganas.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleGiftBerries(500)}
              className="flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-3 text-lg font-black text-amber-950 shadow-lg hover:brightness-105 active:scale-95"
            >
              <Gift className="h-5 w-5" />
              Regalar +500 Berries
            </button>
            <button
              type="button"
              onClick={() => handleGiftBerries(200)}
              className="min-h-[56px] rounded-2xl bg-amber-500/25 px-4 py-3 font-black text-amber-200 ring-1 ring-amber-400/40 hover:bg-amber-500/35 active:scale-95"
            >
              +200 ฿
            </button>
            <button
              type="button"
              onClick={() => handleGiftBerries(100)}
              className="min-h-[56px] rounded-2xl bg-amber-500/25 px-4 py-3 font-black text-amber-200 ring-1 ring-amber-400/40 hover:bg-amber-500/35 active:scale-95"
            >
              +100 ฿
            </button>
          </div>

          {bonusToast && (
            <div className="rounded-xl bg-emerald-500/25 px-3 py-2 text-sm font-bold text-emerald-200">
              {bonusToast}
            </div>
          )}

          {/* Change PIN */}
          <form onSubmit={handlePinSave} className="border-t border-white/10 pt-4">
            <label className="flex items-center gap-2 text-sm font-black text-slate-200">
              <KeyRound className="h-4 w-4 text-amber-300" />
              Cambiar PIN de Padres (4 dígitos)
            </label>
            <div className="mt-2 flex gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Nuevo PIN (ej. 4321)"
                className="min-h-[48px] flex-1 rounded-xl border border-slate-600 bg-slate-800 px-3 text-white focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[48px] rounded-xl bg-sky-600 px-4 font-black text-white hover:bg-sky-500 active:scale-95"
              >
                Guardar PIN
              </button>
            </div>
            {pinChangedMsg && (
              <p className="mt-2 text-xs font-bold text-emerald-300">{pinChangedMsg}</p>
            )}
          </form>
        </section>

        {/* Backup Export/Import */}
        <section className="space-y-4 rounded-3xl border-2 border-indigo-400/35 bg-slate-900/85 p-5 shadow-xl">
          <h2 className="flex items-center gap-2 text-xl font-black text-indigo-300">
            <Download className="h-6 w-6" />
            Copia de Seguridad Local
          </h2>
          <p className="text-sm text-slate-300">
            Exporta el progreso para pasarlo a otra tablet o guardarlo por seguridad.
          </p>

          <button
            type="button"
            onClick={handleExport}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 font-black text-white hover:bg-indigo-500 active:scale-95"
          >
            {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
            <span>{copied ? '¡Código copiado al portapapeles!' : 'Exportar código de partida'}</span>
          </button>

          {exportCode && (
            <textarea
              readOnly
              value={exportCode}
              rows={3}
              onClick={(e) => (e.target as HTMLTextAreaElement).select()}
              className="w-full rounded-xl border border-indigo-400/40 bg-slate-950 p-2.5 font-mono text-xs text-indigo-200"
            />
          )}

          <div className="space-y-2 border-t border-white/10 pt-3">
            <label className="block text-sm font-black text-slate-200">
              Restaurar desde código de partida:
            </label>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={2}
              placeholder="Pega aquí el código MUNDOCONO1:..."
              className="w-full rounded-xl border border-slate-600 bg-slate-800 p-2.5 font-mono text-xs text-white focus:border-indigo-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleImport}
              disabled={!importText.trim()}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 font-black text-white hover:bg-emerald-500 disabled:opacity-40"
            >
              <Upload className="h-4 w-4" />
              Importar código de partida
            </button>
            {importStatus && (
              <p
                className={`text-xs font-bold ${
                  importStatus.ok ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {importStatus.msg}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* 4. FULL RESET WITH DOUBLE CONFIRMATION */}
      <section className="rounded-3xl border-2 border-rose-500/40 bg-rose-950/30 p-5 shadow-xl">
        <h2 className="flex items-center gap-2 text-lg font-black text-rose-300">
          <AlertTriangle className="h-5 w-5" />
          Zona de Peligro: Reinicio Completo
        </h2>
        <p className="mt-1 text-sm text-rose-100/80">
          Borra todo el progreso, recompensas, tripulación y estadísticas para empezar desde cero.
        </p>

        {resetStep === 0 && (
          <button
            type="button"
            onClick={() => setResetStep(1)}
            className="mt-3 flex min-h-[48px] items-center gap-2 rounded-2xl bg-rose-700 px-5 py-2.5 font-black text-white hover:bg-rose-600 active:scale-95"
          >
            <RotateCcw className="h-5 w-5" />
            Reiniciar toda la partida
          </button>
        )}

        {resetStep === 1 && (
          <div className="mt-3 space-y-3 rounded-2xl border border-rose-400 bg-rose-950/70 p-4">
            <p className="font-black text-rose-200">
              Confirmación 1 de 2: ¿Estás seguro de que quieres borrar TODO el progreso de{' '}
              {state.pirateName}?
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setResetStep(2)}
                className="min-h-[48px] rounded-xl bg-rose-600 px-4 py-2 font-black text-white hover:bg-rose-500"
              >
                Sí, continuar al último paso
              </button>
              <button
                type="button"
                onClick={() => setResetStep(0)}
                className="min-h-[48px] rounded-xl bg-slate-700 px-4 py-2 font-black text-white hover:bg-slate-600"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {resetStep === 2 && (
          <div className="mt-3 space-y-3 rounded-2xl border-2 border-rose-500 bg-slate-950 p-4">
            <p className="font-black text-rose-300">
              Confirmación final (2 de 2): Escribe la palabra BORRAR y pulsa el botón rojo.
            </p>
            <input
              type="text"
              value={resetConfirmWord}
              onChange={(e) => setResetConfirmWord(e.target.value)}
              placeholder="Escribe BORRAR"
              className="min-h-[48px] w-full max-w-xs rounded-xl border border-rose-400 bg-slate-900 px-3 font-black text-white uppercase"
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={resetConfirmWord.trim().toUpperCase() !== 'BORRAR'}
                onClick={() => {
                  onFullReset();
                  setResetStep(0);
                  setResetConfirmWord('');
                }}
                className="min-h-[48px] rounded-xl bg-rose-600 px-5 py-2 font-black text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirmar Reinicio Definitivo
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetStep(0);
                  setResetConfirmWord('');
                }}
                className="min-h-[48px] rounded-xl bg-slate-700 px-4 py-2 font-black text-white hover:bg-slate-600"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
