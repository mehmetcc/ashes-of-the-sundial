export type ElementType = 'blade' | 'pierce' | 'flame' | 'frost' | 'volt' | 'astral';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type StatusEffectId =
  | 'burn'
  | 'frostbite'
  | 'shock'
  | 'bleed'
  | 'regen'
  | 'barrier'
  | 'haste'
  | 'taunt'
  | 'atk_up'
  | 'def_up'
  | 'def_down';

export interface ActiveStatus {
  id: StatusEffectId;
  turns: number;
  power?: number;
  sourceId?: string;
}

export interface Stats {
  maxHp: number;
  maxMp: number;
  atk: number;
  mag: number;
  def: number;
  res: number;
  spd: number;
  crit: number; // percentage 0..100
}

export type HeroId = 'kaelen' | 'lyra' | 'bram' | 'sera';

export type ChapterNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type BiomeType =
  | 'town'
  | 'meadow'
  | 'ruins'
  | 'quarry'
  | 'crucible'
  | 'alpine'
  | 'glacier'
  | 'mire'
  | 'catacombs'
  | 'wastes'
  | 'obsidian'
  | 'spire'
  | 'crown';

export type MusicTrackId =
  | 'title'
  | 'town'
  | 'overworld'
  | 'dungeon'
  | 'battle'
  | 'boss'
  | 'final_boss'
  | 'campfire';
