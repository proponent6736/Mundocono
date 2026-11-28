import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Gift,
  Heart,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  XCircle,
} from 'lucide-react';
import { CHARACTERS, DEVIL_FRUITS, UNIT_MAP } from '../data/catalog';
import type {
  BattleConfig,
  CharacterId,
  DevilFruitId,
  Question,
  SaveState,
} from '../types/game';
import { soundManager } from '../utils/soundManager';
import { formatBerries } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';

export interface BattleResultSummary {
  totalUnique: number;
  firstTryCorrect: number;
  answeredQuestionIds: string[];
  questionOutcomes: Array<{
    questionId: string;
    unitId: number;
    saberBasico: string;
    correctFirstTry: boolean;
  }>;
  mode: BattleConfig['mode'];
  unitId: number;
}

export interface BattleRewardOutcome {
  berriesEarned: number;
  bountyGained: number;
  doubleChestTriggered: boolean;
  newlyUnlockedGear: CharacterId | null;
  bossDefeatedNow: boolean;
  passedBoss: boolean;
}

interface BattleScreenProps {
  state: SaveState;
  config: BattleConfig;
  onConsumeFruit: (fruitId: DevilFruitId) => void;
  onCompleteBattle: (summary: BattleResultSummary) => BattleRewardOutcome;
  onExit: () => void;
}

interface QueueEntry {
  question: Question;
  isRetry: boolean;
}

const PAIR_BADGES = [
  { bg: 'bg-amber-400 text-amber-950 border-amber-200', label: '1' },
  { bg: 'bg-sky-400 text-sky-950 border-sky-200', label: '2' },
  { bg: 'bg-emerald-400 text-emerald-950 border-emerald-200', label: '3' },
];

function shuffleOrder(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  state,
  config,
  onConsumeFruit,
  onCompleteBattle,
  onExit,
}) => {
  const [queue, setQueue] = useState<QueueEntry[]>(() =>
    config.questions.map((q) => ({ question: q, isRetry: false }))
  );
  const [index, setIndex] = useState(0);
  const [heroHp, setHeroHp] = useState(100);
  const [solvedUniqueIds, setSolvedUniqueIds] = useState<string[]>([]);
  const [firstTryTracker, setFirstTryTracker] = useState<
    Record<string, { questionId: string; unitId: number; saberBasico: string; correctFirstTry: boolean }>
  >({});

  // Combat animations & feedback state
  const [phase, setPhase] = useState<'answering' | 'feedback_ok' | 'feedback_err' | 'victory'>(
    'answering'
  );
  const [heroAnimating, setHeroAnimating] = useState(false);
  const [villainShaking, setVillainShaking] = useState(false);
  const [chopperHealMessage, setChopperHealMessage] = useState('');
  const [shieldBlockedMessage, setShieldBlockedMessage] = useState('');

  // Devil Fruit states
  const [hakiShieldActive, setHakiShieldActive] = useState(false);
  const [robinHintOpen, setRobinHintOpen] = useState(false);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [usedFruitThisTurn, setUsedFruitThisTurn] = useState<Partial<Record<DevilFruitId, boolean>>>({});

  // Question interaction states
  const [selectedChoice, setSelectedChoice] = useState<number | boolean | null>(null);
  const [selectedLeftIdx, setSelectedLeftIdx] = useState<number | null>(null);
  const [pairMapping, setPairMapping] = useState<Record<number, number>>({}); // leftIdx -> rightShuffledIdx

  // Final rewards after victory
  const [rewardOutcome, setRewardOutcome] = useState<BattleRewardOutcome | null>(null);

  const activeHero = CHARACTERS[state.activeCharacter];
  const unit = UNIT_MAP[config.unitId];
  const currentEntry = queue[index];
  const currentQ = currentEntry?.question;

  // Random shuffle order for 'multiple' & 'intruso' per turn (re-shuffles on retry too!)
  const shuffledChoiceIndices = useMemo(() => {
    if (!currentQ || (currentQ.type !== 'multiple' && currentQ.type !== 'intruso')) {
      return [0, 1, 2, 3];
    }
    return shuffleOrder(4);
  }, [currentQ, index]);

  // Random shuffle order for both columns in 'relacionar' so pairs never align straight across
  const { shuffledLeftIndices, shuffledRightIndices } = useMemo(() => {
    if (!currentQ || currentQ.type !== 'relacionar') {
      return { shuffledLeftIndices: [0, 1, 2], shuffledRightIndices: [0, 1, 2] };
    }
    const left = shuffleOrder(3);
    const right = shuffleOrder(3);
    // Ensure at least two rows differ so pairs don't line up 1-to-1 straight across
    if (left.every((val, pos) => val === right[pos])) {
      [right[0], right[1]] = [right[1], right[0]];
    }
    return { shuffledLeftIndices: left, shuffledRightIndices: right };
  }, [currentQ, index]);

  // Reset per-question interaction state
  useEffect(() => {
    setSelectedChoice(null);
    setSelectedLeftIdx(null);
    setPairMapping({});
    setRobinHintOpen(false);
    setEliminatedIndices([]);
    setUsedFruitThisTurn({});
    setChopperHealMessage('');
    setShieldBlockedMessage('');
  }, [index]);

  const totalUnique = config.questions.length;
  const villainHp = Math.max(
    0,
    Math.round(((totalUnique - solvedUniqueIds.length) / Math.max(1, totalUnique)) * 100)
  );

  const recordAttemptAndProceed = (isCorrect: boolean) => {
    if (!currentQ) return;

    if (!currentEntry.isRetry && !firstTryTracker[currentQ.id]) {
      setFirstTryTracker((prev) => ({
        ...prev,
        [currentQ.id]: {
          questionId: currentQ.id,
          unitId: currentQ.unitId,
          saberBasico: currentQ.saberBasico,
          correctFirstTry: isCorrect,
        },
      }));
    }

    if (isCorrect) {
      if (
        activeHero.effectType === 'normal' ||
        activeHero.effectType === 'heavy'
      ) {
        soundManager.playAttack();
      } else {
        soundManager.playSpecialAttack();
      }
      setTimeout(() => soundManager.playBerry(), 220);

      setHeroAnimating(true);
      setVillainShaking(true);
      setTimeout(() => {
        setHeroAnimating(false);
        setVillainShaking(false);
      }, 600);

      setSolvedUniqueIds((prev) =>
        prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]
      );
      setPhase('feedback_ok');
    } else {
      if (hakiShieldActive) {
        soundManager.playShieldBlock();
        setHakiShieldActive(false);
        setShieldBlockedMessage('¡El Escudo de Haki absorbió todo el golpe del enemigo!');
      } else {
        soundManager.playError();
        setHeroHp((prev) => {
          const next = prev - 15;
          if (next <= 10) {
            setChopperHealMessage('¡Chopper usa Algodón de Azúcar curativo! (+40 HP) ¡Nunca te rindas!');
            return Math.min(100, next + 40);
          }
          return next;
        });
      }

      // Push failed question to the end of the queue for gentle retry
      setQueue((prev) => [...prev, { question: currentQ, isRetry: true }]);
      setPhase('feedback_err');
    }
  };

  const handleMultipleOrIntruso = (dispIdx: number) => {
    if (phase !== 'answering' || !currentQ) return;
    if (eliminatedIndices.includes(dispIdx)) return;
    setSelectedChoice(dispIdx);
    const origIdx = shuffledChoiceIndices[dispIdx];
    const correctOrigIdx =
      currentQ.type === 'multiple'
        ? currentQ.correctIndex
        : currentQ.type === 'intruso'
          ? currentQ.intruderIndex
          : -1;
    recordAttemptAndProceed(origIdx === correctOrigIdx);
  };

  const handleVerdaderoFalso = (choice: boolean) => {
    if (phase !== 'answering' || !currentQ || currentQ.type !== 'verdadero_falso') return;
    setSelectedChoice(choice);
    recordAttemptAndProceed(choice === currentQ.isTrue);
  };

  const handleTapLeft = (leftDispPos: number) => {
    if (phase !== 'answering') return;
    soundManager.playTap();
    if (pairMapping[leftDispPos] !== undefined) {
      // Unpair on tap
      const next = { ...pairMapping };
      delete next[leftDispPos];
      setPairMapping(next);
      setSelectedLeftIdx(leftDispPos);
      return;
    }
    setSelectedLeftIdx(leftDispPos);
  };

  const handleTapRight = (rightDispPos: number) => {
    if (phase !== 'answering') return;
    soundManager.playTap();
    // If right item is already paired and no left is selected, unpair it
    const existingLeft = Object.entries(pairMapping).find(
      ([, r]) => r === rightDispPos
    )?.[0];

    if (selectedLeftIdx === null) {
      if (existingLeft !== undefined) {
        const next = { ...pairMapping };
        delete next[Number(existingLeft)];
        setPairMapping(next);
      }
      return;
    }

    const next = { ...pairMapping };
    if (existingLeft !== undefined) {
      delete next[Number(existingLeft)];
    }
    next[selectedLeftIdx] = rightDispPos;
    setPairMapping(next);
    setSelectedLeftIdx(null);
  };

  const handleCheckRelations = () => {
    if (phase !== 'answering' || !currentQ || currentQ.type !== 'relacionar') return;
    if (Object.keys(pairMapping).length < 3) return;
    const allCorrect = [0, 1, 2].every((leftDispPos) => {
      const rightDispPos = pairMapping[leftDispPos];
      const origLeftIdx = shuffledLeftIndices[leftDispPos];
      const origRightIdx = shuffledRightIndices[rightDispPos];
      return origRightIdx === origLeftIdx;
    });
    recordAttemptAndProceed(allCorrect);
  };

  const handleUseFruit = (fruitId: DevilFruitId) => {
    if (phase !== 'answering' || !currentQ) return;
    if (state.inventory[fruitId] <= 0 || usedFruitThisTurn[fruitId]) return;

    if (fruitId === 'escudo_haki') {
      if (hakiShieldActive) return;
      soundManager.playShieldBlock();
      setHakiShieldActive(true);
      setUsedFruitThisTurn((p) => ({ ...p, escudo_haki: true }));
      onConsumeFruit('escudo_haki');
      return;
    }

    if (fruitId === 'pista_robin') {
      soundManager.playTap();
      setRobinHintOpen(true);
      setUsedFruitThisTurn((p) => ({ ...p, pista_robin: true }));
      onConsumeFruit('pista_robin');
      return;
    }

    if (fruitId === 'fruta_5050') {
      if (currentQ.type === 'verdadero_falso') return;
      soundManager.playSpecialAttack();

      if (currentQ.type === 'multiple' || currentQ.type === 'intruso') {
        const correctOrigIdx =
          currentQ.type === 'multiple' ? currentQ.correctIndex : currentQ.intruderIndex;
        const correctDispIdx = shuffledChoiceIndices.indexOf(correctOrigIdx);
        const wrongDispIndices = [0, 1, 2, 3].filter((dispIdx) => dispIdx !== correctDispIdx);
        // Remove 2 wrong options in displayed order
        const picked = wrongDispIndices.sort(() => Math.random() - 0.5).slice(0, 2);
        setEliminatedIndices(picked);
      } else if (currentQ.type === 'relacionar') {
        // Auto-pair the first unpaired left card correctly using shuffled indices
        const unpairedLeftDisp = [0, 1, 2].find((l) => pairMapping[l] === undefined) ?? 0;
        const origPairIdx = shuffledLeftIndices[unpairedLeftDisp];
        const targetRightDisp = shuffledRightIndices.indexOf(origPairIdx);
        const next = { ...pairMapping };
        // Remove any conflicting assignment to targetRightDisp
        for (const [k, v] of Object.entries(next)) {
          if (v === targetRightDisp) delete next[Number(k)];
        }
        next[unpairedLeftDisp] = targetRightDisp;
        setPairMapping(next);
        setSelectedLeftIdx(null);
      }

      setUsedFruitThisTurn((p) => ({ ...p, fruta_5050: true }));
      onConsumeFruit('fruta_5050');
    }
  };

  const handleNext = () => {
    soundManager.playTap();
    if (index + 1 < queue.length) {
      setIndex((i) => i + 1);
      setPhase('answering');
    } else {
      // Battle Complete!
      const outcomes = Object.values(firstTryTracker);
      const firstTryCorrect = outcomes.filter((o) => o.correctFirstTry).length;
      const summary: BattleResultSummary = {
        totalUnique,
        firstTryCorrect,
        answeredQuestionIds: config.questions.map((q) => q.id),
        questionOutcomes: outcomes,
        mode: config.mode,
        unitId: config.unitId,
      };
      const outcome = onCompleteBattle(summary);
      setRewardOutcome(outcome);
      if (outcome.doubleChestTriggered) {
        soundManager.playChestOpen();
      } else {
        soundManager.playBossVictory();
      }
      setPhase('victory');
    }
  };

  const getCorrectAnswerLabel = (q: Question): string => {
    if (q.type === 'multiple') return q.options[q.correctIndex];
    if (q.type === 'intruso') return q.items[q.intruderIndex];
    if (q.type === 'verdadero_falso') return q.isTrue ? 'Verdadero' : 'Falso';
    return q.pairs.map((p) => `${p.left} -> ${p.right}`).join(' · ');
  };

  // === VICTORY SCREEN ===
  if (phase === 'victory' && rewardOutcome) {
    const outcomes = Object.values(firstTryTracker);
    const correctCount = outcomes.filter((o) => o.correctFirstTry).length;
    const accuracyPct = Math.round((correctCount / Math.max(1, totalUnique)) * 100);

    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="animate-pop-in rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-[#103d70] to-[#0a213d] p-6 text-center text-white shadow-2xl sm:p-8">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 text-amber-950 shadow-xl ring-4 ring-amber-200">
            <Award className="h-14 w-14" />
          </div>

          <h1 className="mt-4 text-3xl font-black text-amber-300 sm:text-4xl">
            {rewardOutcome.bossDefeatedNow
              ? `¡Has derrotado a ${unit.villainName}!`
              : config.mode === 'boss'
                ? rewardOutcome.passedBoss
                  ? `¡Nueva victoria sobre ${unit.villainName}!`
                  : `¡Gran entrenamiento ante ${unit.villainName}!`
                : '¡Misión Completada!'}
          </h1>
          <p className="mt-1 text-base font-bold text-sky-100">
            {config.title} · Acierto a la primera: {accuracyPct}% ({correctCount}/{totalUnique})
          </p>
          {config.mode === 'boss' && !rewardOutcome.passedBoss && (
            <p className="mt-2 rounded-xl bg-amber-500/20 px-3 py-2 text-sm font-bold text-amber-200">
              Para derrotar al Jefe necesitas al menos un 60% de acierto a la primera. ¡Ya casi lo tienes!
            </p>
          )}

          {/* 5-day Double Chest Alert */}
          {rewardOutcome.doubleChestTriggered && (
            <div className="mt-5 rounded-3xl border-2 border-yellow-300 bg-gradient-to-r from-amber-500/30 to-orange-500/30 p-4 shadow-lg">
              <div className="flex items-center justify-center gap-2 text-xl font-black text-yellow-300">
                <Gift className="h-7 w-7 animate-bounce" />
                <span>¡COFRE DE RACHA DE 5 DÍAS! RECOMPENSA x2</span>
              </div>
              <p className="mt-1 text-sm font-bold text-amber-100">
                ¡Llevas {state.streakCount} días seguidos practicando! ¡Tus Berries de hoy se han duplicado!
              </p>
            </div>
          )}

          {/* New Luffy Gear Unlocked */}
          {rewardOutcome.newlyUnlockedGear && (
            <div className="mt-5 flex flex-col items-center gap-3 rounded-3xl border-2 border-rose-300 bg-gradient-to-r from-rose-600/35 to-amber-500/30 p-4 shadow-xl sm:flex-row sm:text-left">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-amber-300 bg-sky-100 p-1">
                <CharacterAvatar
                  id={rewardOutcome.newlyUnlockedGear}
                  alt={CHARACTERS[rewardOutcome.newlyUnlockedGear].name}
                  className="h-full w-full"
                />
              </div>
              <div>
                <div className="inline-flex items-center gap-1 rounded-full bg-rose-500 px-3 py-0.5 text-xs font-black uppercase">
                  <Sparkles className="h-3.5 w-3.5" /> ¡Nuevo Poder Desbloqueado!
                </div>
                <h2 className="mt-1 text-2xl font-black text-amber-200">
                  {CHARACTERS[rewardOutcome.newlyUnlockedGear].name}
                </h2>
                <p className="text-sm font-semibold text-white">
                  {CHARACTERS[rewardOutcome.newlyUnlockedGear].description} ¡Ya está equipado para tu próxima batalla!
                </p>
              </div>
            </div>
          )}

          {/* Rewards Grid */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-amber-300/40 bg-slate-900/60 p-4">
              <div className="text-xs font-extrabold tracking-wider text-amber-300 uppercase">
                Berries Ganados
              </div>
              <div className="mt-1 text-3xl font-black text-yellow-300">
                +{formatBerries(rewardOutcome.berriesEarned)} ฿
              </div>
            </div>
            <div className="rounded-2xl border border-sky-300/40 bg-slate-900/60 p-4">
              <div className="text-xs font-extrabold tracking-wider text-sky-300 uppercase">
                Subida de Recompensa SE BUSCA
              </div>
              <div className="mt-1 text-3xl font-black text-white">
                +{formatBerries(rewardOutcome.bountyGained)} ฿
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="mt-6 flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 px-6 py-3.5 text-xl font-black text-amber-950 shadow-xl transition hover:brightness-105 active:scale-95"
          >
            <span>Volver al Thousand Sunny</span>
            <ArrowRight className="h-6 w-6" />
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const isFruit5050Disabled =
    state.inventory.fruta_5050 <= 0 ||
    Boolean(usedFruitThisTurn.fruta_5050) ||
    currentQ.type === 'verdadero_falso' ||
    phase !== 'answering';

  const heroAuraClass =
    state.activeCharacter === 'luffy-gear2'
      ? 'aura-gear2 ring-2 ring-rose-400'
      : state.activeCharacter === 'luffy-gear5'
        ? 'aura-gear5 ring-2 ring-yellow-200'
        : state.activeCharacter === 'luffy-gear4'
          ? 'ring-4 ring-red-600'
          : '';

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-5">
      {/* === COMBAT ARENA === */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-300/60 bg-gradient-to-r from-[#0e3d73] via-[#12528f] to-[#3b1d5e] p-3.5 text-white shadow-2xl sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-black uppercase">
          <span className="rounded-full bg-black/30 px-3 py-1 text-amber-300">
            {config.title}
          </span>
          <div className="flex items-center gap-2">
            {currentQ.unitId !== config.unitId && (
              <span className="rounded-full bg-teal-500/80 px-3 py-1 text-white">
                Repaso U{currentQ.unitId}
              </span>
            )}
            {currentEntry.isRetry && (
              <span className="inline-flex items-center gap-1 rounded-full bg-pink-500 px-3 py-1 text-white">
                <RotateCcw className="h-3.5 w-3.5" /> Repaso de Chopper
              </span>
            )}
            <span className="rounded-full bg-white/15 px-3 py-1 text-white">
              Pregunta {index + 1} de {queue.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-11 items-center gap-2 sm:gap-4">
          {/* Hero Side */}
          <div className="col-span-5 flex flex-col items-center sm:flex-row sm:gap-3">
            <div
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-3xl border-2 border-amber-300 bg-sky-100 p-1 shadow-lg sm:h-24 sm:w-24 ${heroAuraClass} ${
                heroAnimating ? 'animate-lunge-right' : ''
              }`}
            >
              <CharacterAvatar
                id={state.activeCharacter}
                alt={activeHero.name}
                className="h-full w-full"
              />
              {hakiShieldActive && (
                <div
                  className="absolute inset-0 flex items-end justify-end rounded-3xl bg-slate-950/20 p-1 ring-4 ring-cyan-300"
                  title="Escudo de Haki activo"
                >
                  <Shield className="h-6 w-6 text-cyan-300 drop-shadow" />
                </div>
              )}
            </div>

            <div className="mt-2 w-full sm:mt-0">
              <div className="truncate text-center text-sm font-black text-amber-200 sm:text-left sm:text-base">
                {activeHero.name}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <Heart className="h-4 w-4 shrink-0 text-rose-400" />
                <div className="h-4 w-full overflow-hidden rounded-full bg-slate-900/80 ring-1 ring-white/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-400 transition-all duration-300"
                    style={{ width: `${heroHp}%` }}
                  />
                </div>
                <span className="text-xs font-black">{heroHp}</span>
              </div>
              {hakiShieldActive && (
                <div className="mt-1 text-center text-[11px] font-black text-cyan-300 sm:text-left">
                  Escudo Haki activo
                </div>
              )}
            </div>
          </div>

          {/* Center VS / Attack Burst */}
          <div className="col-span-1 flex flex-col items-center justify-center">
            <Swords className="h-7 w-7 text-amber-300 sm:h-9 sm:w-9" />
          </div>

          {/* Villain Side */}
          <div className="col-span-5 flex flex-col items-center sm:flex-row-reverse sm:gap-3">
            <div
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-3xl border-2 border-rose-400 bg-slate-800 p-1 shadow-lg sm:h-24 sm:w-24 ${
                villainShaking ? 'animate-shake-hit' : ''
              }`}
            >
              <CharacterAvatar
                id={unit.villainId}
                alt={unit.villainName}
                className="h-full w-full"
              />
            </div>

            <div className="mt-2 w-full sm:mt-0">
              <div className="truncate text-center text-sm font-black text-rose-200 sm:text-right sm:text-base">
                {unit.villainName}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-xs font-black">{villainHp}</span>
                <div className="h-4 w-full overflow-hidden rounded-full bg-slate-900/80 ring-1 ring-white/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-500 transition-all duration-300"
                    style={{ width: `${villainHp}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Attack Banner when Hit! */}
        {phase === 'feedback_ok' && (
          <div className="animate-pop-in mt-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 px-4 py-2 text-center text-base font-black text-amber-950 shadow-lg sm:text-lg">
            💥 {activeHero.attackName} ¡Golpe directo a {unit.villainName}!
          </div>
        )}
      </div>

      {/* === DEVIL FRUITS BAR === */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-purple-300/30 bg-slate-900/75 px-3 py-2 text-white">
        <span className="text-xs font-black tracking-wide text-purple-300 uppercase">
          Frutas del Diablo:
        </span>
        <div className="flex flex-wrap gap-2">
          {DEVIL_FRUITS.map((fruit) => {
            const count = state.inventory[fruit.id];
            const disabled =
              fruit.id === 'fruta_5050'
                ? isFruit5050Disabled
                : fruit.id === 'escudo_haki'
                  ? count <= 0 || hakiShieldActive || phase !== 'answering'
                  : count <= 0 || robinHintOpen || phase !== 'answering';

            return (
              <button
                key={fruit.id}
                type="button"
                onClick={() => handleUseFruit(fruit.id)}
                disabled={disabled}
                className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black transition active:scale-95 sm:text-sm ${
                  disabled
                    ? 'cursor-not-allowed bg-slate-800 text-slate-500'
                    : 'bg-purple-600 text-white shadow hover:bg-purple-500'
                }`}
              >
                <span
                  className="rounded-md px-1.5 py-0.5 text-[10px] font-black text-white"
                  style={{ backgroundColor: fruit.color }}
                >
                  {fruit.badgeText}
                </span>
                <span>{fruit.name}</span>
                <span className="rounded-full bg-black/30 px-2 py-0.5 text-amber-300">
                  x{count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* === NICO ROBIN HINT BANNER === */}
      {robinHintOpen && (
        <div className="animate-pop-in flex items-center gap-3 rounded-2xl border-2 border-indigo-400 bg-indigo-950/90 p-3.5 text-white shadow-lg">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-indigo-300 bg-purple-100 p-0.5">
            <CharacterAvatar id="robin" alt="Nico Robin" className="h-full w-full" />
          </div>
          <div>
            <div className="text-xs font-black text-indigo-300 uppercase">Pista de Nico Robin</div>
            <p className="text-sm font-bold text-white sm:text-base">{currentQ.hint}</p>
          </div>
        </div>
      )}

      {/* === QUESTION CARD === */}
      <div className="rounded-3xl border-4 border-amber-200/80 bg-[#fffaf0] p-4 text-slate-900 shadow-2xl sm:p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-xl bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-900">
            {currentQ.saberBasico}
          </span>
          <span className="rounded-xl bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900 uppercase">
            {currentQ.type === 'multiple' && 'Elige la correcta'}
            {currentQ.type === 'intruso' && 'Busca el intruso'}
            {currentQ.type === 'verdadero_falso' && 'Verdadero o Falso'}
            {currentQ.type === 'relacionar' && 'Toca para emparejar'}
          </span>
        </div>

        <h2 className="text-lg font-black leading-snug text-slate-900 sm:text-2xl">
          {currentQ.prompt}
        </h2>

        {/* MECHANIC 1 & 2: MULTIPLE CHOICE & INTRUSO */}
        {(currentQ.type === 'multiple' || currentQ.type === 'intruso') && (
          <div
            className={`mt-5 grid gap-3 ${
              currentQ.type === 'intruso' ? 'sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {shuffledChoiceIndices.map((origIdx, dispIdx) => {
              const sourceList = currentQ.type === 'multiple' ? currentQ.options : currentQ.items;
              const label = sourceList[origIdx];
              const isEliminated = eliminatedIndices.includes(dispIdx);
              const correctOrigIdx =
                currentQ.type === 'multiple' ? currentQ.correctIndex : currentQ.intruderIndex;
              const isThisSelected = selectedChoice === dispIdx;
              const isThisCorrect = origIdx === correctOrigIdx;

              let btnStyle =
                'border-slate-300 bg-white text-slate-900 hover:border-sky-500 hover:bg-sky-50';
              if (isEliminated) {
                btnStyle =
                  'border-slate-200 bg-slate-100 text-slate-400 opacity-40 cursor-not-allowed line-through';
              } else if (phase !== 'answering') {
                if (isThisCorrect) {
                  btnStyle =
                    'border-emerald-600 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-500';
                } else if (isThisSelected) {
                  btnStyle = 'border-rose-600 bg-rose-100 text-rose-950 ring-2 ring-rose-500';
                } else {
                  btnStyle = 'border-slate-200 bg-slate-50 text-slate-500 opacity-75';
                }
              }

              return (
                <button
                  key={`${index}-${dispIdx}`}
                  type="button"
                  disabled={phase !== 'answering' || isEliminated}
                  onClick={() => handleMultipleOrIntruso(dispIdx)}
                  className={`flex min-h-[64px] items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-extrabold shadow-sm transition active:scale-98 sm:text-lg ${btnStyle}`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-sm font-black text-amber-950">
                    {String.fromCharCode(65 + dispIdx)}
                  </span>
                  <span className="flex-1 leading-snug">{label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* MECHANIC 3: VERDADERO / FALSO */}
        {currentQ.type === 'verdadero_falso' && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-4 text-center text-lg font-black text-slate-900 shadow-inner sm:text-xl">
              “{currentQ.statement}”
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[true, false].map((val) => {
                const isThisSelected = selectedChoice === val;
                const isThisCorrect = currentQ.isTrue === val;
                let cls = val
                  ? 'border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600'
                  : 'border-rose-500 bg-rose-500 text-white hover:bg-rose-600';

                if (phase !== 'answering') {
                  if (isThisCorrect) {
                    cls = 'border-emerald-700 bg-emerald-600 text-white ring-4 ring-emerald-300';
                  } else if (isThisSelected) {
                    cls = 'border-rose-700 bg-rose-600 text-white ring-4 ring-rose-300 opacity-75';
                  } else {
                    cls = 'border-slate-300 bg-slate-200 text-slate-500 opacity-60';
                  }
                }

                return (
                  <button
                    key={String(val)}
                    type="button"
                    disabled={phase !== 'answering'}
                    onClick={() => handleVerdaderoFalso(val)}
                    className={`flex min-h-[76px] items-center justify-center gap-2 rounded-2xl border-2 px-4 py-4 text-xl font-black shadow-lg transition active:scale-95 ${cls}`}
                  >
                    {val ? <CheckCircle2 className="h-7 w-7" /> : <XCircle className="h-7 w-7" />}
                    <span>{val ? 'VERDADERO' : 'FALSO'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MECHANIC 4: RELACIONAR (TAP-TO-PAIR, TOUCH-FIRST) */}
        {currentQ.type === 'relacionar' && (
          <div className="mt-4 space-y-4">
            <p className="text-sm font-bold text-slate-600">
              Toca primero una tarjeta de la izquierda y luego su pareja de la derecha (toca una pareja hecha si quieres cambiarla).
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {/* Left Column (Shuffled) */}
              <div className="space-y-2.5">
                {shuffledLeftIndices.map((origLeftIdx, leftDispPos) => {
                  const pair = currentQ.pairs[origLeftIdx];
                  const isPaired = pairMapping[leftDispPos] !== undefined;
                  const isSelected = selectedLeftIdx === leftDispPos;
                  const badge = PAIR_BADGES[leftDispPos];

                  return (
                    <button
                      key={`${index}-l-${leftDispPos}`}
                      type="button"
                      disabled={phase !== 'answering'}
                      onClick={() => handleTapLeft(leftDispPos)}
                      className={`flex min-h-[62px] w-full items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition active:scale-98 sm:text-base ${
                        isSelected
                          ? 'border-amber-500 bg-amber-100 ring-4 ring-amber-300'
                          : isPaired
                            ? `${badge.bg}`
                            : 'border-slate-300 bg-white hover:border-sky-400'
                      }`}
                    >
                      <span>{pair.left}</span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black/15 text-sm font-black">
                        {badge.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Column (Shuffled) */}
              <div className="space-y-2.5">
                {shuffledRightIndices.map((origIdx, shuffledPos) => {
                  const pairedLeftEntry = Object.entries(pairMapping).find(
                    ([, rPos]) => rPos === shuffledPos
                  );
                  const pairedLeftIdx = pairedLeftEntry ? Number(pairedLeftEntry[0]) : null;
                  const badge = pairedLeftIdx !== null ? PAIR_BADGES[pairedLeftIdx] : null;

                  return (
                    <button
                      key={`${index}-r-${shuffledPos}`}
                      type="button"
                      disabled={phase !== 'answering'}
                      onClick={() => handleTapRight(shuffledPos)}
                      className={`flex min-h-[62px] w-full items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition active:scale-98 sm:text-base ${
                        badge
                          ? `${badge.bg}`
                          : selectedLeftIdx !== null
                            ? 'border-sky-400 bg-sky-50 hover:bg-sky-100'
                            : 'border-slate-300 bg-slate-50'
                      }`}
                    >
                      <span>{currentQ.pairs[origIdx].right}</span>
                      {badge ? (
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black/20 text-sm font-black">
                          {badge.label}
                        </span>
                      ) : (
                        <span className="h-8 w-8 shrink-0 rounded-xl border-2 border-dashed border-slate-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {phase === 'answering' && (
              <button
                type="button"
                disabled={Object.keys(pairMapping).length < 3}
                onClick={handleCheckRelations}
                className={`flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl text-lg font-black shadow-lg transition active:scale-95 ${
                  Object.keys(pairMapping).length === 3
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:brightness-105'
                    : 'cursor-not-allowed bg-slate-200 text-slate-400'
                }`}
              >
                <Swords className="h-6 w-6" />
                <span>
                  {Object.keys(pairMapping).length === 3
                    ? '¡Lanzar Ataque! (Comprobar parejas)'
                    : `Empareja las 3 tarjetas (${Object.keys(pairMapping).length}/3)`}
                </span>
              </button>
            )}
          </div>
        )}

        {/* === FEEDBACK & CHOPPER ERROR LEARNING === */}
        {phase === 'feedback_ok' && (
          <div className="animate-pop-in mt-5 flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50 p-4 sm:flex-row">
            <div>
              <div className="text-lg font-black text-emerald-800">
                ¡Respuesta correcta! +Berries ganados
              </div>
              <p className="text-sm font-bold text-emerald-900">{currentQ.explanation}</p>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="flex min-h-[56px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-lg font-black text-white shadow-lg hover:bg-emerald-500 active:scale-95 sm:w-auto"
            >
              <span>{index + 1 < queue.length ? 'Siguiente' : 'Ver Tesoro'}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {phase === 'feedback_err' && (
          <div className="animate-pop-in mt-5 space-y-3 rounded-2xl border-2 border-pink-400 bg-pink-50 p-4">
            {shieldBlockedMessage && (
              <div className="rounded-xl bg-cyan-600 px-3 py-2 text-sm font-black text-white">
                🛡️ {shieldBlockedMessage}
              </div>
            )}
            {chopperHealMessage && (
              <div className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-black text-white">
                🍭 {chopperHealMessage}
              </div>
            )}

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-pink-400 bg-pink-100 p-0.5 shadow">
                <CharacterAvatar id="chopper" alt="Chopper" className="h-full w-full" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="text-sm font-black text-pink-800 uppercase">
                  Chopper te ayuda (¡sin problema, volverá al final para practicarla!):
                </div>
                <div className="text-sm font-extrabold text-slate-900">
                  Respuesta correcta:{' '}
                  <span className="text-emerald-700">{getCorrectAnswerLabel(currentQ)}</span>
                </div>
                <p className="text-sm font-semibold text-slate-800 sm:text-base">
                  {currentQ.explanation}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="flex min-h-[56px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-pink-600 px-6 py-3 text-lg font-black text-white shadow-lg hover:bg-pink-500 active:scale-95 sm:w-auto"
              >
                <span>¡Entendido!</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
