import { Direction, HeroId } from './core';
import { HeroRuntimeState } from './skills';
import { QuestProgress } from './quest';

export interface InventoryEntry {
  itemId: string;
  qty: number;
}

export interface SettingsState {
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  autoTimingAssist: boolean;
  battleSpeed: 1 | 2;
  textSpeed: 'normal' | 'fast' | 'instant';
  showMinimap: boolean;
}

export interface GameState {
  version: number;
  playTimeSeconds: number;
  chapter: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  mapId: string;
  playerX: number;
  playerY: number;
  playerDir: Direction;
  gold: number;
  partyOrder: HeroId[];
  heroes: Record<HeroId, HeroRuntimeState>;
  inventory: InventoryEntry[];
  unlockedDualTechs: string[];
  quests: Record<string, QuestProgress>;
  activeTrackedQuestId: string | null;
  flags: Record<string, boolean>;
  openedChests: string[];
  unlockedWaystones: string[];
  visitedMaps: string[];
  bestiaryDiscovered: Record<string, ElementTypeList>;
  bestiaryKills: Record<string, number>;
  unlockedCodex: string[];
  defeatedRoamingCooldowns: Record<string, number>; // enemyId -> gameTimeUntilRespawn
  gatheredCooldowns: Record<string, number>;
  endingReached?: 'dawn_restored' | 'unbound_horizon' | null;
  settings: SettingsState;
}

export type ElementTypeList = Array<'blade' | 'pierce' | 'flame' | 'frost' | 'volt' | 'astral'>;

export interface SaveSlotMeta {
  slotId: string; // 'autosave' | 'slot_1' | 'slot_2' | 'slot_3'
  savedAt: string;
  chapter: number;
  mapName: string;
  playTimeSeconds: number;
  partyLevelAvg: number;
  partyIds: HeroId[];
}

export interface SaveFilePayload {
  meta: SaveSlotMeta;
  state: GameState;
}
