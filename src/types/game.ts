export type QuestionType = 'multiple' | 'intruso' | 'verdadero_falso' | 'relacionar';

export interface RelationPair {
  left: string;
  right: string;
}

export interface QuestionBase {
  id: string;
  unitId: number;
  saberBasico: string;
  type: QuestionType;
  prompt: string;
  hint: string;
  explanation: string;
}

export interface MultipleQuestion extends QuestionBase {
  type: 'multiple';
  options: [string, string, string, string];
  correctIndex: number;
}

export interface IntrusoQuestion extends QuestionBase {
  type: 'intruso';
  items: [string, string, string, string];
  intruderIndex: number;
}

export interface VerdaderoFalsoQuestion extends QuestionBase {
  type: 'verdadero_falso';
  statement: string;
  isTrue: boolean;
}

export interface RelacionarQuestion extends QuestionBase {
  type: 'relacionar';
  pairs: [RelationPair, RelationPair, RelationPair];
}

export type Question =
  | MultipleQuestion
  | IntrusoQuestion
  | VerdaderoFalsoQuestion
  | RelacionarQuestion;

export type CharacterId =
  | 'luffy'
  | 'luffy-gear2'
  | 'luffy-gear4'
  | 'luffy-gear5'
  | 'zoro'
  | 'nami'
  | 'chopper'
  | 'sanji'
  | 'usopp'
  | 'robin'
  | 'franky';

export type VillainId =
  | 'wapol'
  | 'arlong'
  | 'caesar'
  | 'enel'
  | 'crocodile'
  | 'doflamingo'
  | 'buggy'
  | 'akainu'
  | 'lucci'
  | 'barbanegra'
  | 'kaido';

export type AvatarId = CharacterId | VillainId;

export interface UnitDefinition {
  id: number;
  trimester: 1 | 2 | 3;
  title: string;
  islandName: string;
  villainId: VillainId;
  villainName: string;
  villainTitle: string;
  saberes: string[];
  themeColor: string;
  description: string;
}

export type SailStyleId = 'classic' | 'ocean' | 'strawhat' | 'gold' | 'tangerine';
export type FlagStyleId = 'strawhat' | 'andalucia' | 'nika' | 'santoryu';
export type ShipAccessoryId = 'none' | 'gaon' | 'aquarium' | 'tangerines' | 'lion_glow';
export type PosterFrameId = 'classic' | 'gold_king' | 'nika_rays' | 'marine_blue' | 'magma';

export type DevilFruitId = 'fruta_5050' | 'escudo_haki' | 'pista_robin';

export interface UnitStats {
  attempts: number;
  correct: number;
  sessionsCompleted: number;
  trainingProgress: number; // 0..2 daily missions or phases done before boss recommendation
  bossDefeated: boolean;
  answeredQuestionIds: string[];
}

export interface SaberStats {
  attempts: number;
  mistakes: number;
}

export interface SaveState {
  version: 1;
  onboarded: boolean;
  pirateName: string;
  berries: number;
  bounty: number;
  activeCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  unlockedGears: CharacterId[];
  // Ship & Wanted Poster customization
  sailStyle: SailStyleId;
  unlockedSails: SailStyleId[];
  flagStyle: FlagStyleId;
  unlockedFlags: FlagStyleId[];
  shipAccessory: ShipAccessoryId;
  unlockedAccessories: ShipAccessoryId[];
  posterFrame: PosterFrameId;
  unlockedFrames: PosterFrameId[];
  // Consumable Devil Fruits
  inventory: Record<DevilFruitId, number>;
  // Streak & Calendar
  streakCount: number;
  bestStreak: number;
  lastPlayedDate: string | null; // YYYY-MM-DD
  lastChestClaimedDate: string | null;
  totalSessions: number;
  // Pedagogical progress & Parent controls
  activeUnitId: number;
  enabledUnits: number[]; // Manually controlled by parent (default [1])
  freeMode: boolean; // Parent toggle to open all 11 islands
  parentPin: string; // Default '1234'
  soundEnabled: boolean;
  unitStats: Record<number, UnitStats>;
  saberStats: Record<string, SaberStats>; // key: `${unitId}::${saberBasico}`
  recentQuestionIds: string[]; // FIFO history (oldest -> newest) for Smartick rotation
  missedQuestionIds: string[]; // First-try missed question IDs for spaced reinforcement
}

export type AppScreen =
  | 'onboarding'
  | 'deck'
  | 'map'
  | 'shop'
  | 'battle'
  | 'parents';

export interface BattleConfig {
  mode: 'daily' | 'training' | 'boss';
  unitId: number;
  saberFilter?: string;
  title: string;
  questions: Question[];
}
