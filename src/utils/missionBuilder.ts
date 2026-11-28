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

/**
 * Smartick-style question rotation:
 * 1) Never-seen questions first (balanced across weak saberes + light randomness).
 * 2) Previously missed questions next (spaced out using recency order).
 * 3) Previously mastered questions last, strictly preferring least-recently-seen IDs
 *    so recent sessions do not repeat until the full pool has rotated through.
 */
function selectSmartQuestions(
  pool: Question[],
  count: number,
  state: SaveState
): Question[] {
  if (pool.length <= count) return shuffleArray(pool);

  const recentIds = state.recentQuestionIds ?? [];
  const recentIndexMap = new Map<string, number>();
  recentIds.forEach((id, idx) => recentIndexMap.set(id, idx));

  const missedSet = new Set(state.missedQuestionIds ?? []);
  const latestBatchStart = Math.max(0, recentIds.length - 10);

  const scored = pool.map((q) => {
    const unitStat = state.unitStats[q.unitId];
    const hasBeenSeen =
      Boolean(unitStat?.answeredQuestionIds.includes(q.id)) ||
      recentIndexMap.has(q.id);
    const wasMissed = missedSet.has(q.id);
    const saberKey = `${q.unitId}::${q.saberBasico}`;
    const saberMistakes = state.saberStats[saberKey]?.mistakes ?? 0;
    const recentPos = recentIndexMap.get(q.id) ?? -1;
    const seenVeryRecently = recentPos >= latestBatchStart;

    let priorityScore: number;

    if (!hasBeenSeen) {
      // Tier 1: Unseen questions always go first; softly prioritize weak saberes + jitter
      priorityScore = -10000 - Math.min(saberMistakes, 6) * 2 + Math.random() * 6;
    } else if (wasMissed) {
      // Tier 2: Previously failed questions (prefer ones not seen in the very last 10)
      const recencyPenalty = seenVeryRecently ? 1200 + recentPos : Math.max(0, recentPos) * 4;
      priorityScore = -5000 + recencyPenalty + Math.random() * 6;
    } else {
      // Tier 3: Mastered questions rotated strictly from oldest-seen to newest-seen
      const recencyScore = recentPos === -1 ? -200 : recentPos * 10;
      priorityScore = recencyScore - Math.min(saberMistakes, 4) * 2 + Math.random() * 14;
    }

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
