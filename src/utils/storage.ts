import { UNITS } from '../data/catalog';
import type { CharacterId, SaveState, UnitStats } from '../types/game';

export const SAVE_KEY = 'mundocono_save_v1';

export function getLocalTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysBetweenISO(prevISO: string, currISO: string): number {
  const [py, pm, pd] = prevISO.split('-').map(Number);
  const [cy, cm, cd] = currISO.split('-').map(Number);
  if (!py || !pm || !pd || !cy || !cm || !cd) return 999;
  const t1 = Date.UTC(py, pm - 1, pd);
  const t2 = Date.UTC(cy, cm - 1, cd);
  return Math.round((t2 - t1) / 86400000);
}

export function createEmptyUnitStats(): Record<number, UnitStats> {
  const stats: Record<number, UnitStats> = {};
  for (const unit of UNITS) {
    stats[unit.id] = {
      attempts: 0,
      correct: 0,
      sessionsCompleted: 0,
      trainingProgress: 0,
      bossDefeated: false,
      answeredQuestionIds: [],
    };
  }
  return stats;
}

export function createInitialSaveState(): SaveState {
  return {
    version: 1,
    onboarded: false,
    pirateName: '',
    berries: 120,
    bounty: 1000,
    activeCharacter: 'luffy',
    unlockedCharacters: ['luffy'],
    unlockedGears: ['luffy'],
    sailStyle: 'classic',
    unlockedSails: ['classic'],
    flagStyle: 'strawhat',
    unlockedFlags: ['strawhat'],
    shipAccessory: 'none',
    unlockedAccessories: ['none'],
    posterFrame: 'classic',
    unlockedFrames: ['classic'],
    inventory: {
      fruta_5050: 1,
      escudo_haki: 1,
      pista_robin: 1,
    },
    streakCount: 0,
    bestStreak: 0,
    lastPlayedDate: null,
    lastChestClaimedDate: null,
    totalSessions: 0,
    activeUnitId: 1,
    enabledUnits: [1],
    freeMode: false,
    parentPin: '1234',
    soundEnabled: true,
    unitStats: createEmptyUnitStats(),
    saberStats: {},
    recentQuestionIds: [],
    missedQuestionIds: [],
  };
}

export function sanitizeSaveState(raw: unknown): SaveState {
  const base = createInitialSaveState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<SaveState>;

  const mergedUnitStats = createEmptyUnitStats();
  if (obj.unitStats && typeof obj.unitStats === 'object') {
    for (const unit of UNITS) {
      const existing = obj.unitStats[unit.id];
      if (existing && typeof existing === 'object') {
        mergedUnitStats[unit.id] = {
          attempts: Number(existing.attempts) || 0,
          correct: Number(existing.correct) || 0,
          sessionsCompleted: Number(existing.sessionsCompleted) || 0,
          trainingProgress: Number(existing.trainingProgress) || 0,
          bossDefeated: Boolean(existing.bossDefeated),
          answeredQuestionIds: Array.isArray(existing.answeredQuestionIds)
            ? existing.answeredQuestionIds.filter((x): x is string => typeof x === 'string')
            : [],
        };
      }
    }
  }

  return {
    ...base,
    ...obj,
    version: 1,
    pirateName: typeof obj.pirateName === 'string' ? obj.pirateName : '',
    berries: Math.max(0, Number(obj.berries) || 0),
    bounty: Math.max(1000, Number(obj.bounty) || 1000),
    unlockedCharacters: Array.isArray(obj.unlockedCharacters) && obj.unlockedCharacters.length > 0
      ? obj.unlockedCharacters
      : ['luffy'],
    unlockedGears: Array.isArray(obj.unlockedGears) && obj.unlockedGears.length > 0
      ? obj.unlockedGears
      : ['luffy'],
    unlockedSails: Array.isArray(obj.unlockedSails) && obj.unlockedSails.length > 0
      ? obj.unlockedSails
      : ['classic'],
    unlockedFlags: Array.isArray(obj.unlockedFlags) && obj.unlockedFlags.length > 0
      ? obj.unlockedFlags
      : ['strawhat'],
    unlockedAccessories: Array.isArray(obj.unlockedAccessories) && obj.unlockedAccessories.length > 0
      ? obj.unlockedAccessories
      : ['none'],
    unlockedFrames: Array.isArray(obj.unlockedFrames) && obj.unlockedFrames.length > 0
      ? obj.unlockedFrames
      : ['classic'],
    inventory: {
      fruta_5050: Math.max(0, Number(obj.inventory?.fruta_5050) || 0),
      escudo_haki: Math.max(0, Number(obj.inventory?.escudo_haki) || 0),
      pista_robin: Math.max(0, Number(obj.inventory?.pista_robin) || 0),
    },
    enabledUnits: Array.isArray(obj.enabledUnits) && obj.enabledUnits.length > 0
      ? Array.from(new Set(obj.enabledUnits.filter((n) => n >= 1 && n <= 11))).sort((a, b) => a - b)
      : [1],
    parentPin: typeof obj.parentPin === 'string' && /^\d{4}$/.test(obj.parentPin) ? obj.parentPin : '1234',
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true,
    unitStats: mergedUnitStats,
    saberStats: obj.saberStats && typeof obj.saberStats === 'object' ? obj.saberStats : {},
    recentQuestionIds: Array.isArray(obj.recentQuestionIds)
      ? obj.recentQuestionIds.filter((x): x is string => typeof x === 'string')
      : [],
    missedQuestionIds: Array.isArray(obj.missedQuestionIds)
      ? obj.missedQuestionIds.filter((x): x is string => typeof x === 'string')
      : [],
  };
}

export function loadSaveState(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialSaveState();
    return sanitizeSaveState(JSON.parse(raw));
  } catch {
    return createInitialSaveState();
  }
}

export function persistSaveState(state: SaveState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function countDefeatedIslands(state: SaveState): number {
  return Object.values(state.unitStats).filter((u) => u.bossDefeated).length;
}

export function computeUnlockedGears(defeatedCount: number): CharacterId[] {
  const gears: CharacterId[] = ['luffy'];
  if (defeatedCount >= 3) gears.push('luffy-gear2');
  if (defeatedCount >= 7) gears.push('luffy-gear4');
  if (defeatedCount >= 11) gears.push('luffy-gear5');
  return gears;
}

export function isUnitAccessible(state: SaveState, unitId: number): boolean {
  return state.freeMode || state.enabledUnits.includes(unitId);
}

export function getEffectiveActiveUnitId(state: SaveState): number {
  if (isUnitAccessible(state, state.activeUnitId)) {
    return state.activeUnitId;
  }
  const available = UNITS.map((u) => u.id).filter((id) => isUnitAccessible(state, id));
  const undefeated = available.find((id) => !state.unitStats[id]?.bossDefeated);
  return undefeated ?? available[0] ?? 1;
}

export function encodeSaveBackup(state: SaveState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return 'MUNDOCONO1:' + btoa(binary);
}

export function decodeSaveBackup(code: string): SaveState {
  const trimmed = code.trim();
  const payload = trimmed.startsWith('MUNDOCONO1:') ? trimmed.slice('MUNDOCONO1:'.length) : trimmed;
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
    throw new Error('Código de partida no válido');
  }
  return sanitizeSaveState(parsed);
}

export function formatBerries(value: number): string {
  return new Intl.NumberFormat('es-ES').format(Math.max(0, Math.round(value)));
}
