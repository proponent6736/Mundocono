import React, { useState } from 'react';
import { Check, Lock, Ship, Sparkles, Users, Zap } from 'lucide-react';
import {
  CHARACTERS,
  CREW_SHOP_ORDER,
  DEVIL_FRUITS,
  FLAG_STYLES,
  LUFFY_GEARS_ORDER,
  POSTER_FRAMES,
  SAIL_STYLES,
  SHIP_ACCESSORIES,
} from '../data/catalog';
import type {
  CharacterId,
  DevilFruitId,
  FlagStyleId,
  PosterFrameId,
  SailStyleId,
  SaveState,
  ShipAccessoryId,
} from '../types/game';
import { countDefeatedIslands, formatBerries } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { ThousandSunnyShip } from './ThousandSunnyShip';
import { WantedPoster } from './WantedPoster';

interface ShopScreenProps {
  state: SaveState;
  onBuyOrEquipCharacter: (id: CharacterId) => void;
  onBuyOrEquipSail: (id: SailStyleId) => void;
  onBuyOrEquipFlag: (id: FlagStyleId) => void;
  onBuyOrEquipAccessory: (id: ShipAccessoryId) => void;
  onBuyOrEquipFrame: (id: PosterFrameId) => void;
  onBuyFruit: (id: DevilFruitId) => void;
}

type ShopTab = 'crew' | 'ship' | 'fruits';

export const ShopScreen: React.FC<ShopScreenProps> = ({
  state,
  onBuyOrEquipCharacter,
  onBuyOrEquipSail,
  onBuyOrEquipFlag,
  onBuyOrEquipAccessory,
  onBuyOrEquipFrame,
  onBuyFruit,
}) => {
  const [tab, setTab] = useState<ShopTab>('crew');
  const defeatedCount = countDefeatedIslands(state);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-5 sm:px-5">
      {/* Header + Tabs */}
      <div className="rounded-3xl border-2 border-amber-300/50 bg-[#0d335d]/95 p-4 text-white shadow-xl sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-amber-300 sm:text-3xl">
              Tienda del Thousand Sunny
            </h1>
            <p className="text-sm font-semibold text-sky-100">
              Canjea tus Berries ganados para reclutar tripulación, mejorar el barco o comprar Frutas del Diablo.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-amber-400/20 px-4 py-2 ring-2 ring-amber-300/60">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-sm font-black text-amber-950">
              ฿
            </span>
            <span className="text-xl font-black text-amber-200">{formatBerries(state.berries)} Berries</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setTab('crew')}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-black transition active:scale-95 sm:text-base ${
              tab === 'crew'
                ? 'bg-amber-400 text-amber-950 shadow-lg'
                : 'bg-slate-800/80 text-sky-100 hover:bg-slate-700'
            }`}
          >
            <Users className="h-5 w-5 shrink-0" />
            <span>Tripulación y Gears</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('ship')}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-black transition active:scale-95 sm:text-base ${
              tab === 'ship'
                ? 'bg-amber-400 text-amber-950 shadow-lg'
                : 'bg-slate-800/80 text-sky-100 hover:bg-slate-700'
            }`}
          >
            <Ship className="h-5 w-5 shrink-0" />
            <span>Barco y Cartel</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('fruits')}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-black transition active:scale-95 sm:text-base ${
              tab === 'fruits'
                ? 'bg-amber-400 text-amber-950 shadow-lg'
                : 'bg-slate-800/80 text-sky-100 hover:bg-slate-700'
            }`}
          >
            <Zap className="h-5 w-5 shrink-0" />
            <span>Frutas del Diablo</span>
          </button>
        </div>
      </div>

      {/* TAB 1: CREW & LUFFY GEARS */}
      {tab === 'crew' && (
        <div className="space-y-6">
          {/* Luffy Gears Section */}
          <section className="rounded-3xl border-2 border-rose-400/40 bg-slate-900/70 p-4 text-white sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-rose-300">
              <Sparkles className="h-5 w-5" />
              Transformaciones de Luffy (Se desbloquean derrotando islas)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {LUFFY_GEARS_ORDER.map((id) => {
                const info = CHARACTERS[id];
                const unlocked = state.unlockedGears.includes(id);
                const equipped = state.activeCharacter === id;
                const req = info.gearRequirement ?? 0;

                return (
                  <div
                    key={id}
                    className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 ${
                      equipped
                        ? 'border-amber-300 bg-rose-950/60 ring-2 ring-amber-300'
                        : unlocked
                          ? 'border-white/20 bg-slate-800/80'
                          : 'border-slate-700 bg-slate-950/60 opacity-80'
                    }`}
                  >
                    <div>
                      <div className="mx-auto mb-2 h-24 w-24 overflow-hidden rounded-2xl bg-sky-100 p-1">
                        <CharacterAvatar
                          id={id}
                          alt={info.name}
                          className={`h-full w-full ${!unlocked ? 'grayscale opacity-50' : ''}`}
                        />
                      </div>
                      <h3 className="text-center text-base font-black text-white">{info.name}</h3>
                      <p className="text-center text-xs font-bold text-amber-300">{info.attackName}</p>
                      <p className="mt-1.5 text-center text-xs text-slate-200">{info.description}</p>
                    </div>

                    <div className="mt-3">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onBuyOrEquipCharacter(id)}
                          disabled={equipped}
                          className={`flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-xl font-black transition active:scale-95 ${
                            equipped
                              ? 'bg-emerald-500 text-white'
                              : 'bg-amber-400 text-amber-950 hover:bg-amber-300'
                          }`}
                        >
                          {equipped ? (
                            <>
                              <Check className="h-4 w-4" /> Equipado
                            </>
                          ) : (
                            'Equipar Gear'
                          )}
                        </button>
                      ) : (
                        <div className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-2 text-center text-xs font-extrabold text-slate-300">
                          <Lock className="h-4 w-4 shrink-0" />
                          <span>{defeatedCount}/{req} islas vencidas</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Crew Shop Section */}
          <section className="rounded-3xl border-2 border-sky-400/35 bg-slate-900/70 p-4 text-white sm:p-5">
            <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-sky-300">
              <Users className="h-5 w-5" />
              Reclutar Tripulación Sombrero de Paja
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CREW_SHOP_ORDER.map((id) => {
                const info = CHARACTERS[id];
                const unlocked = state.unlockedCharacters.includes(id);
                const equipped = state.activeCharacter === id;
                const canAfford = state.berries >= info.price;

                return (
                  <div
                    key={id}
                    className={`flex flex-col justify-between rounded-2xl border-2 p-4 ${
                      equipped
                        ? 'border-amber-300 bg-sky-900/60 ring-2 ring-amber-300'
                        : 'border-white/15 bg-slate-800/75'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-sky-100 p-1">
                        <CharacterAvatar id={id} alt={info.name} className="h-full w-full" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg font-black text-white">{info.name}</h3>
                        <div className="text-xs font-bold text-sky-300">{info.title}</div>
                        <div className="mt-1 text-xs font-extrabold text-amber-300">
                          {info.attackName}
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs font-medium text-slate-200">{info.description}</p>

                    <div className="mt-3">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => onBuyOrEquipCharacter(id)}
                          disabled={equipped}
                          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl font-black transition active:scale-95 ${
                            equipped
                              ? 'bg-emerald-500 text-white'
                              : 'bg-sky-500 text-white hover:bg-sky-400'
                          }`}
                        >
                          {equipped ? (
                            <>
                              <Check className="h-4 w-4" /> Combatiendo contigo
                            </>
                          ) : (
                            'Elegir para jugar'
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBuyOrEquipCharacter(id)}
                          disabled={!canAfford}
                          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl font-black transition active:scale-95 ${
                            canAfford
                              ? 'bg-amber-400 text-amber-950 hover:bg-amber-300'
                              : 'cursor-not-allowed bg-slate-700 text-slate-400'
                          }`}
                        >
                          <span>Reclutar · {formatBerries(info.price)} ฿</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: SHIP & WANTED POSTER CUSTOMIZATION */}
      {tab === 'ship' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Live Previews */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border-2 border-sky-300/40 bg-gradient-to-b from-sky-700/60 to-blue-950/80 p-4 text-center text-white shadow-xl">
              <div className="text-xs font-black tracking-wider text-amber-300 uppercase">
                Vista previa en vivo del barco
              </div>
              <div className="mx-auto mt-2 max-w-[290px] animate-float-slow">
                <ThousandSunnyShip
                  sailStyle={state.sailStyle}
                  flagStyle={state.flagStyle}
                  accessory={state.shipAccessory}
                />
              </div>
            </div>

            <div className="flex flex-col items-center rounded-3xl border-2 border-amber-300/40 bg-slate-900/75 p-4">
              <div className="mb-2 text-xs font-black tracking-wider text-amber-300 uppercase">
                Vista previa de tu cartel SE BUSCA
              </div>
              <WantedPoster
                pirateName={state.pirateName}
                characterId={state.activeCharacter}
                bounty={state.bounty}
                frameId={state.posterFrame}
                compact
              />
            </div>
          </div>

          {/* Customization Lists */}
          <div className="space-y-4 lg:col-span-7">
            <CosmeticSection
              title="Velas del Thousand Sunny"
              items={SAIL_STYLES}
              unlockedIds={state.unlockedSails}
              equippedId={state.sailStyle}
              berries={state.berries}
              onAction={onBuyOrEquipSail}
            />
            <CosmeticSection
              title="Bandera Pirata"
              items={FLAG_STYLES}
              unlockedIds={state.unlockedFlags}
              equippedId={state.flagStyle}
              berries={state.berries}
              onAction={onBuyOrEquipFlag}
            />
            <CosmeticSection
              title="Accesorios del Barco"
              items={SHIP_ACCESSORIES}
              unlockedIds={state.unlockedAccessories}
              equippedId={state.shipAccessory}
              berries={state.berries}
              onAction={onBuyOrEquipAccessory}
            />
            <CosmeticSection
              title="Marcos y Fondos del Cartel SE BUSCA"
              items={POSTER_FRAMES}
              unlockedIds={state.unlockedFrames}
              equippedId={state.posterFrame}
              berries={state.berries}
              onAction={onBuyOrEquipFrame}
            />
          </div>
        </div>
      )}

      {/* TAB 3: DEVIL FRUITS (CONSUMABLES) */}
      {tab === 'fruits' && (
        <div className="grid gap-4 md:grid-cols-3">
          {DEVIL_FRUITS.map((fruit) => {
            const owned = state.inventory[fruit.id];
            const canAfford = state.berries >= fruit.price;
            return (
              <div
                key={fruit.id}
                className="flex flex-col justify-between rounded-3xl border-2 border-purple-400/40 bg-slate-900/80 p-5 text-white shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-14 w-14 items-center justify-center rounded-2xl text-sm font-black text-white shadow-lg ring-2 ring-white/30"
                      style={{ backgroundColor: fruit.color }}
                    >
                      {fruit.badgeText}
                    </span>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-sm font-black text-amber-300">
                      En mochila: {owned}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-black text-white">{fruit.name}</h3>
                  <div className="text-xs font-bold text-purple-300">{fruit.subtitle}</div>
                  <p className="mt-2 text-sm font-medium text-slate-200">{fruit.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onBuyFruit(fruit.id)}
                  disabled={!canAfford}
                  className={`mt-5 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-base font-black transition active:scale-95 ${
                    canAfford
                      ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950 shadow-lg hover:brightness-105'
                      : 'cursor-not-allowed bg-slate-700 text-slate-400'
                  }`}
                >
                  Comprar 1 unidad · {fruit.price} ฿
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface CosmeticSectionProps<T extends string> {
  title: string;
  items: Array<{ id: T; name: string; price: number; description: string; previewColor: string }>;
  unlockedIds: T[];
  equippedId: T;
  berries: number;
  onAction: (id: T) => void;
}

function CosmeticSection<T extends string>({
  title,
  items,
  unlockedIds,
  equippedId,
  berries,
  onAction,
}: CosmeticSectionProps<T>) {
  return (
    <div className="rounded-3xl border-2 border-white/15 bg-slate-900/75 p-4 text-white shadow-lg">
      <h3 className="mb-3 text-lg font-black text-amber-300">{title}</h3>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {items.map((item) => {
          const unlocked = unlockedIds.includes(item.id);
          const equipped = equippedId === item.id;
          const canAfford = berries >= item.price;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onAction(item.id)}
              disabled={!unlocked && !canAfford}
              className={`flex min-h-[68px] items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-95 ${
                equipped
                  ? 'border-amber-300 bg-sky-800/70 ring-2 ring-amber-300'
                  : unlocked
                    ? 'border-white/20 bg-slate-800/80 hover:bg-slate-700'
                    : canAfford
                      ? 'border-amber-400/40 bg-slate-800/60 hover:bg-slate-700'
                      : 'cursor-not-allowed border-slate-700 bg-slate-950/60 opacity-60'
              }`}
            >
              <span
                className="h-9 w-9 shrink-0 rounded-xl border-2 border-white/40 shadow"
                style={{ backgroundColor: item.previewColor }}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-black text-white">{item.name}</div>
                <div className="text-xs font-bold text-sky-200">
                  {equipped
                    ? 'Equipado ✓'
                    : unlocked
                      ? 'Tocar para equipar'
                      : `Comprar: ${item.price} ฿`}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
