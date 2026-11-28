import { useEffect, useState } from 'react';
import {
  BattleScreen,
  type BattleResultSummary,
  type BattleRewardOutcome,
} from './components/BattleScreen';
import { DeckScreen } from './components/DeckScreen';
import { GrandLineMapScreen } from './components/GrandLineMapScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ParentsPanelScreen } from './components/ParentsPanelScreen';
import { ShopScreen } from './components/ShopScreen';
import { TopBar } from './components/TopBar';
import {
  CHARACTERS,
  DEVIL_FRUITS,
  FLAG_STYLES,
  POSTER_FRAMES,
  SAIL_STYLES,
  SHIP_ACCESSORIES,
} from './data/catalog';
import { QUESTIONS_BY_UNIT } from './data/unidades';
import type {
  AppScreen,
  BattleConfig,
  CharacterId,
  DevilFruitId,
  FlagStyleId,
  PosterFrameId,
  SailStyleId,
  SaveState,
  ShipAccessoryId,
} from './types/game';
import {
  buildBossBattle,
  buildDailyMission,
  buildPhaseTraining,
} from './utils/missionBuilder';
import { soundManager } from './utils/soundManager';
import {
  computeUnlockedGears,
  countDefeatedIslands,
  createInitialSaveState,
  daysBetweenISO,
  getLocalTodayISO,
  isUnitAccessible,
  loadSaveState,
  persistSaveState,
} from './utils/storage';

export function App() {
  const [state, setState] = useState<SaveState>(() => loadSaveState());
  const [screen, setScreen] = useState<AppScreen>(() =>
    loadSaveState().onboarded ? 'deck' : 'onboarding'
  );
  const [battleConfig, setBattleConfig] = useState<BattleConfig | null>(null);

  useEffect(() => {
    soundManager.setEnabled(state.soundEnabled);
    persistSaveState(state);
  }, [state]);

  const updateState = (updater: (prev: SaveState) => SaveState) => {
    setState((prev) => {
      const next = updater(prev);
      persistSaveState(next);
      return next;
    });
  };

  const handleToggleSound = () => {
    updateState((prev) => {
      const nextSound = !prev.soundEnabled;
      soundManager.setEnabled(nextSound);
      if (nextSound) soundManager.playTap();
      return { ...prev, soundEnabled: nextSound };
    });
  };

  const handleNavigate = (target: AppScreen) => {
    soundManager.playTap();
    setScreen(target);
  };

  const handleOnboardingComplete = (pirateName: string) => {
    soundManager.playChestOpen();
    updateState((prev) => ({
      ...prev,
      onboarded: true,
      pirateName,
    }));
    setScreen('deck');
  };

  const handleStartDailyMission = () => {
    soundManager.playTap();
    const cfg = buildDailyMission(state, QUESTIONS_BY_UNIT);
    setBattleConfig(cfg);
    setScreen('battle');
  };

  const handleStartPhaseTraining = (unitId: number, saberBasico: string) => {
    soundManager.playTap();
    const cfg = buildPhaseTraining(state, QUESTIONS_BY_UNIT, unitId, saberBasico);
    setBattleConfig(cfg);
    setScreen('battle');
  };

  const handleStartBossBattle = (unitId: number) => {
    soundManager.playTap();
    const cfg = buildBossBattle(state, QUESTIONS_BY_UNIT, unitId);
    setBattleConfig(cfg);
    setScreen('battle');
  };

  const handleConsumeFruit = (fruitId: DevilFruitId) => {
    updateState((prev) => ({
      ...prev,
      inventory: {
        ...prev.inventory,
        [fruitId]: Math.max(0, prev.inventory[fruitId] - 1),
      },
    }));
  };

  const handleCompleteBattle = (summary: BattleResultSummary): BattleRewardOutcome => {
    const today = getLocalTodayISO();

    // Compute streak update
    let nextStreak = state.streakCount;
    if (state.lastPlayedDate !== today) {
      if (state.lastPlayedDate && daysBetweenISO(state.lastPlayedDate, today) === 1) {
        nextStreak = state.streakCount + 1;
      } else {
        nextStreak = 1;
      }
    }
    const nextBestStreak = Math.max(state.bestStreak, nextStreak);
    const doubleChestTriggered =
      nextStreak > 0 &&
      nextStreak % 5 === 0 &&
      state.lastChestClaimedDate !== today;

    // Boss defeat check (requires at least 60% accuracy on first try during boss mode)
    const passedBoss =
      summary.mode === 'boss' &&
      summary.firstTryCorrect >= Math.ceil(summary.totalUnique * 0.6);

    const prevBossDefeated = state.unitStats[summary.unitId]?.bossDefeated ?? false;
    const bossDefeatedNow = passedBoss && !prevBossDefeated;

    const baseBerries =
      summary.firstTryCorrect * 15 +
      summary.totalUnique * 5 +
      (bossDefeatedNow ? 150 : summary.mode === 'boss' && passedBoss ? 60 : 0);

    const berriesEarned = doubleChestTriggered ? baseBerries * 2 : baseBerries;
    const bountyGained = berriesEarned * 120 + (bossDefeatedNow ? 15000 : 1500);

    // Clone unitStats, saberStats & Smartick question rotation history
    const nextUnitStats = { ...state.unitStats };
    const nextSaberStats = { ...state.saberStats };
    const nextMissedSet = new Set<string>(state.missedQuestionIds ?? []);

    for (const outcome of summary.questionOutcomes) {
      const uStat = nextUnitStats[outcome.unitId] ?? {
        attempts: 0,
        correct: 0,
        sessionsCompleted: 0,
        trainingProgress: 0,
        bossDefeated: false,
        answeredQuestionIds: [],
      };
      const updatedUnitAnswered = uStat.answeredQuestionIds.includes(outcome.questionId)
        ? uStat.answeredQuestionIds
        : [...uStat.answeredQuestionIds, outcome.questionId];

      nextUnitStats[outcome.unitId] = {
        ...uStat,
        attempts: uStat.attempts + 1,
        correct: uStat.correct + (outcome.correctFirstTry ? 1 : 0),
        answeredQuestionIds: updatedUnitAnswered,
      };

      const sKey = `${outcome.unitId}::${outcome.saberBasico}`;
      const prevSaber = nextSaberStats[sKey] ?? { attempts: 0, mistakes: 0 };
      nextSaberStats[sKey] = {
        attempts: prevSaber.attempts + 1,
        mistakes: prevSaber.mistakes + (outcome.correctFirstTry ? 0 : 1),
      };

      if (outcome.correctFirstTry) {
        nextMissedSet.delete(outcome.questionId);
      } else {
        nextMissedSet.add(outcome.questionId);
      }
    }

    // Update FIFO recent history (oldest -> newest, max 160 entries)
    const sessionIdSet = new Set(summary.answeredQuestionIds);
    const nextRecentQuestionIds = [
      ...(state.recentQuestionIds ?? []).filter((id) => !sessionIdSet.has(id)),
      ...summary.answeredQuestionIds,
    ].slice(-160);

    // Track session progress on primary unit
    const primaryStat = nextUnitStats[summary.unitId];
    const mergedAnswered = Array.from(
      new Set([
        ...primaryStat.answeredQuestionIds,
        ...summary.questionOutcomes
          .filter((o) => o.unitId === summary.unitId)
          .map((o) => o.questionId),
      ])
    );

    nextUnitStats[summary.unitId] = {
      ...primaryStat,
      sessionsCompleted: primaryStat.sessionsCompleted + 1,
      trainingProgress: primaryStat.trainingProgress + 1,
      bossDefeated: primaryStat.bossDefeated || passedBoss,
      answeredQuestionIds: mergedAnswered,
    };

    const tempStateForCounts: SaveState = {
      ...state,
      unitStats: nextUnitStats,
    };
    const defeatedCount = countDefeatedIslands(tempStateForCounts);
    const nextGears = computeUnlockedGears(defeatedCount);

    // Detect if a new Gear unlocked right now
    const newlyUnlockedGear =
      nextGears.find((g) => !state.unlockedGears.includes(g)) ?? null;

    const nextUnlockedCharacters = Array.from(
      new Set([...state.unlockedCharacters, ...nextGears])
    );

    // Advance activeUnitId if current boss defeated and next unit is accessible
    let nextActiveUnitId = state.activeUnitId;
    if (passedBoss && summary.unitId < 11 && isUnitAccessible(state, summary.unitId + 1)) {
      nextActiveUnitId = summary.unitId + 1;
    }

    updateState((prev) => ({
      ...prev,
      berries: prev.berries + berriesEarned,
      bounty: prev.bounty + bountyGained,
      streakCount: nextStreak,
      bestStreak: nextBestStreak,
      lastPlayedDate: today,
      lastChestClaimedDate: doubleChestTriggered ? today : prev.lastChestClaimedDate,
      totalSessions: prev.totalSessions + 1,
      unitStats: nextUnitStats,
      saberStats: nextSaberStats,
      recentQuestionIds: nextRecentQuestionIds,
      missedQuestionIds: Array.from(nextMissedSet),
      unlockedGears: nextGears,
      unlockedCharacters: nextUnlockedCharacters,
      activeCharacter: newlyUnlockedGear ?? prev.activeCharacter,
      activeUnitId: nextActiveUnitId,
    }));

    return {
      berriesEarned,
      bountyGained,
      doubleChestTriggered,
      newlyUnlockedGear,
      bossDefeatedNow,
      passedBoss,
    };
  };

  // === SHOP HANDLERS ===
  const handleSelectCharacter = (id: CharacterId) => {
    soundManager.playTap();
    updateState((prev) => ({ ...prev, activeCharacter: id }));
  };

  const handleBuyOrEquipCharacter = (id: CharacterId) => {
    const info = CHARACTERS[id];
    if (state.unlockedCharacters.includes(id) || state.unlockedGears.includes(id)) {
      soundManager.playTap();
      updateState((prev) => ({ ...prev, activeCharacter: id }));
      return;
    }
    if (state.berries < info.price) return;
    soundManager.playChestOpen();
    updateState((prev) => ({
      ...prev,
      berries: prev.berries - info.price,
      unlockedCharacters: [...prev.unlockedCharacters, id],
      activeCharacter: id,
    }));
  };

  const handleBuyOrEquipSail = (id: SailStyleId) => {
    const item = SAIL_STYLES.find((s) => s.id === id);
    if (!item) return;
    if (state.unlockedSails.includes(id)) {
      soundManager.playTap();
      updateState((prev) => ({ ...prev, sailStyle: id }));
      return;
    }
    if (state.berries < item.price) return;
    soundManager.playBerry();
    updateState((prev) => ({
      ...prev,
      berries: prev.berries - item.price,
      unlockedSails: [...prev.unlockedSails, id],
      sailStyle: id,
    }));
  };

  const handleBuyOrEquipFlag = (id: FlagStyleId) => {
    const item = FLAG_STYLES.find((f) => f.id === id);
    if (!item) return;
    if (state.unlockedFlags.includes(id)) {
      soundManager.playTap();
      updateState((prev) => ({ ...prev, flagStyle: id }));
      return;
    }
    if (state.berries < item.price) return;
    soundManager.playBerry();
    updateState((prev) => ({
      ...prev,
      berries: prev.berries - item.price,
      unlockedFlags: [...prev.unlockedFlags, id],
      flagStyle: id,
    }));
  };

  const handleBuyOrEquipAccessory = (id: ShipAccessoryId) => {
    const item = SHIP_ACCESSORIES.find((a) => a.id === id);
    if (!item) return;
    if (state.unlockedAccessories.includes(id)) {
      soundManager.playTap();
      updateState((prev) => ({ ...prev, shipAccessory: id }));
      return;
    }
    if (state.berries < item.price) return;
    soundManager.playBerry();
    updateState((prev) => ({
      ...prev,
      berries: prev.berries - item.price,
      unlockedAccessories: [...prev.unlockedAccessories, id],
      shipAccessory: id,
    }));
  };

  const handleBuyOrEquipFrame = (id: PosterFrameId) => {
    const item = POSTER_FRAMES.find((f) => f.id === id);
    if (!item) return;
    if (state.unlockedFrames.includes(id)) {
      soundManager.playTap();
      updateState((prev) => ({ ...prev, posterFrame: id }));
      return;
    }
    if (state.berries < item.price) return;
    soundManager.playBerry();
    updateState((prev) => ({
      ...prev,
      berries: prev.berries - item.price,
      unlockedFrames: [...prev.unlockedFrames, id],
      posterFrame: id,
    }));
  };

  const handleBuyFruit = (id: DevilFruitId) => {
    const fruit = DEVIL_FRUITS.find((f) => f.id === id);
    if (!fruit || state.berries < fruit.price) return;
    soundManager.playBerry();
    updateState((prev) => ({
      ...prev,
      berries: prev.berries - fruit.price,
      inventory: {
        ...prev.inventory,
        [id]: prev.inventory[id] + 1,
      },
    }));
  };

  // === PARENTS PANEL HANDLERS ===
  const handleToggleUnitEnabled = (unitId: number) => {
    updateState((prev) => {
      const exists = prev.enabledUnits.includes(unitId);
      let nextEnabled = exists
        ? prev.enabledUnits.filter((id) => id !== unitId)
        : [...prev.enabledUnits, unitId].sort((a, b) => a - b);
      // Keep at least 1 unit enabled
      if (nextEnabled.length === 0) nextEnabled = [1];
      return { ...prev, enabledUnits: nextEnabled };
    });
  };

  const handleToggleFreeMode = (val: boolean) => {
    updateState((prev) => ({ ...prev, freeMode: val }));
  };

  const handleGrantBonusBerries = (amount: number) => {
    updateState((prev) => ({
      ...prev,
      berries: prev.berries + amount,
      bounty: prev.bounty + amount * 50,
    }));
  };

  const handleChangePin = (newPin: string) => {
    updateState((prev) => ({ ...prev, parentPin: newPin }));
  };

  const handleImportState = (restored: SaveState) => {
    persistSaveState(restored);
    setState(restored);
  };

  const handleFullReset = () => {
    const fresh = createInitialSaveState();
    persistSaveState(fresh);
    setState(fresh);
    setBattleConfig(null);
    setScreen('onboarding');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b2545] via-[#0d3b66] to-[#081d38] pb-8">
      <TopBar
        screen={screen}
        berries={state.berries}
        streakCount={state.streakCount}
        soundEnabled={state.soundEnabled}
        onToggleSound={handleToggleSound}
        onNavigate={handleNavigate}
      />

      <main>
        {screen === 'onboarding' && (
          <OnboardingScreen onComplete={handleOnboardingComplete} />
        )}

        {screen === 'deck' && (
          <DeckScreen
            state={state}
            onStartDailyMission={handleStartDailyMission}
            onNavigate={handleNavigate}
            onSelectCharacter={handleSelectCharacter}
          />
        )}

        {screen === 'map' && (
          <GrandLineMapScreen
            state={state}
            onSetActiveUnit={(unitId) => {
              soundManager.playTap();
              updateState((prev) => ({ ...prev, activeUnitId: unitId }));
            }}
            onStartPhaseTraining={handleStartPhaseTraining}
            onStartBossBattle={handleStartBossBattle}
          />
        )}

        {screen === 'shop' && (
          <ShopScreen
            state={state}
            onBuyOrEquipCharacter={handleBuyOrEquipCharacter}
            onBuyOrEquipSail={handleBuyOrEquipSail}
            onBuyOrEquipFlag={handleBuyOrEquipFlag}
            onBuyOrEquipAccessory={handleBuyOrEquipAccessory}
            onBuyOrEquipFrame={handleBuyOrEquipFrame}
            onBuyFruit={handleBuyFruit}
          />
        )}

        {screen === 'battle' && battleConfig && (
          <BattleScreen
            state={state}
            config={battleConfig}
            onConsumeFruit={handleConsumeFruit}
            onCompleteBattle={handleCompleteBattle}
            onExit={() => {
              setBattleConfig(null);
              setScreen('deck');
            }}
          />
        )}

        {screen === 'parents' && (
          <ParentsPanelScreen
            state={state}
            onToggleUnitEnabled={handleToggleUnitEnabled}
            onToggleFreeMode={handleToggleFreeMode}
            onGrantBonusBerries={handleGrantBonusBerries}
            onChangePin={handleChangePin}
            onImportState={handleImportState}
            onFullReset={handleFullReset}
          />
        )}
      </main>
    </div>
  );
}

export default App;
