import { UNIT_MAP } from '../data/catalog';
import type { BattleConfig, Question, SaveState } from '../types/game';
import { getEffectiveActiveUnitId } from './storage';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function selectSmartQuestions(
  pool: Question[],
  count: number,
  state: SaveState
): Question[] {
  if (pool.length <= count) return shuffleArray(pool);

  const scored = pool.map((q) => {
    const unitStat = state.unitStats[q.unitId];
    const answeredAlready = unitStat?.answeredQuestionIds.includes(q.id) ? 1 : 0;
    const saberKey = `${q.unitId}::${q.saberBasico}`;
    const mistakes = state.saberStats[saberKey]?.mistakes ?? 0;
    // Lower score = higher priority: unseen questions first, then weak saberes, plus random jitter
    const priorityScore = answeredAlready * 10 - Math.min(mistakes, 5) + Math.random() * 4;
    return { q, priorityScore };
  });

  scored.sort((a, b) => a.priorityScore - b.priorityScore);
  return shuffleArray(scored.slice(0, count).map((s) => s.q));
}

/**
 * Generates a Smartick-style 10-question Daily Mission:
 * 80% (8 questions) from the active island + 20% (2 questions) review from defeated islands.
 */
export function buildDailyMission(
  state: SaveState,
  questionsByUnit: Record<number, Question[]>
): BattleConfig {
  const activeUnitId = getEffectiveActiveUnitId(state);
  const unit = UNIT_MAP[activeUnitId];
  const activePool = questionsByUnit[activeUnitId] ?? [];

  const defeatedOtherUnits = Object.keys(state.unitStats)
    .map(Number)
    .filter((id) => id !== activeUnitId && state.unitStats[id]?.bossDefeated);

  const reviewPool = defeatedOtherUnits.flatMap((id) => questionsByUnit[id] ?? []);

  let selected: Question[];
  if (reviewPool.length >= 2) {
    const mainQuestions = selectSmartQuestions(activePool, 8, state);
    const reviewQuestions = selectSmartQuestions(reviewPool, 2, state);
    selected = shuffleArray([...mainQuestions, ...reviewQuestions]);
  } else {
    selected = selectSmartQuestions(activePool, 10, state);
  }

  return {
    mode: 'daily',
    unitId: activeUnitId,
    title: `Misión Diaria · ${unit.islandName}`,
    questions: selected,
  };
}

export function buildPhaseTraining(
  state: SaveState,
  questionsByUnit: Record<number, Question[]>,
  unitId: number,
  saberBasico: string
): BattleConfig {
  const unit = UNIT_MAP[unitId];
  const pool = (questionsByUnit[unitId] ?? []).filter((q) => q.saberBasico === saberBasico);
  const selected = selectSmartQuestions(pool, Math.min(6, pool.length), state);

  return {
    mode: 'training',
    unitId,
    saberFilter: saberBasico,
    title: `${unit.islandName} · ${saberBasico}`,
    questions: selected,
  };
}

export function buildBossBattle(
  state: SaveState,
  questionsByUnit: Record<number, Question[]>,
  unitId: number
): BattleConfig {
  const unit = UNIT_MAP[unitId];
  const pool = questionsByUnit[unitId] ?? [];
  const selected = selectSmartQuestions(pool, 10, state);

  return {
    mode: 'boss',
    unitId,
    title: `Combate de Jefe · ${unit.villainName}`,
    questions: selected,
  };
}
