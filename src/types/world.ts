import { BiomeType, Direction, MusicTrackId } from './core';

export type TileType =
  | 'grass'
  | 'tall_grass'
  | 'dirt'
  | 'cobble'
  | 'stone_floor'
  | 'wood_floor'
  | 'sand'
  | 'ash'
  | 'snow'
  | 'ice'
  | 'swamp'
  | 'water'
  | 'lava'
  | 'void'
  | 'wall'
  | 'cliff'
  | 'tree'
  | 'pine'
  | 'dead_tree'
  | 'roof_red'
  | 'roof_blue'
  | 'roof_slate'
  | 'building_wall'
  | 'bridge'
  | 'locked_door'
  | 'open_door'
  | 'crystal_floor';

export interface PortalDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targetMapId: string;
  targetX: number;
  targetY: number;
  targetDir?: Direction;
  label: string;
  requireFlag?: string;
  lockedMessage?: string;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  x: number;
  y: number;
  dir: Direction;
  spriteColor: string;
  cloakColor: string;
  hairColor: string;
  dialogueId: string;
  appearFlag?: string;
  hideFlag?: string;
  questMarker?: boolean;
}

export interface ChestDef {
  id: string;
  x: number;
  y: number;
  itemIds: Array<{ itemId: string; qty: number }>;
  gold?: number;
  requireFlag?: string;
  isRare?: boolean;
  label?: string;
}

export interface GatherNodeDef {
  id: string;
  x: number;
  y: number;
  kind: 'herb' | 'ore' | 'crystal' | 'spore';
  itemId: string;
  qty: number;
  requireQuestFlag?: string;
  label: string;
}

export interface PuzzleNodeDef {
  id: string;
  x: number;
  y: number;
  kind: 'mirror' | 'valve' | 'bell' | 'prism' | 'lantern' | 'sluice' | 'tablet' | 'anchor' | 'chime' | 'sundial_riddle' | 'vista';
  label: string;
  flagToSet: string;
  requireFlag?: string;
  dialogueId?: string;
  unlockMessage: string;
  /** Tiles that transform into walkable floor/bridge/open_door when this flag (or group of flags) is set */
  unlocksTiles?: Array<{
    x: number;
    y: number;
    newTile: TileType;
    requireAllFlags: string[];
  }>;
}

export interface CampfireDef {
  id: string;
  x: number;
  y: number;
  label: string;
  banterDialogueId?: string;
}

export interface WaystoneDef {
  id: string;
  x: number;
  y: number;
  name: string;
  regionLabel: string;
}

export interface RoamingEnemyDef {
  id: string;
  x: number;
  y: number;
  patrolRadius: number;
  encounterId: string;
  spriteArchetype: string;
  primaryColor: string;
  name: string;
  isElite?: boolean;
  isBoss?: boolean;
  appearFlag?: string;
  hideFlag?: string;
  triggerDialogueId?: string;
}

export interface PropDef {
  x: number;
  y: number;
  kind: 'lamp' | 'sign' | 'barrel' | 'crate' | 'statue' | 'banner' | 'anvil' | 'cauldron' | 'bookshelf' | 'sundial_monument' | 'flower' | 'crystal_pillar';
  label?: string;
}

export interface MapDef {
  id: string;
  name: string;
  subtitle: string;
  act: 1 | 2 | 3 | 4;
  biome: BiomeType;
  musicTrack: MusicTrackId;
  width: number;
  height: number;
  tiles: TileType[][];
  worldMapPos: { x: number; y: number }; // 0..100 percentage on World Map UI
  connectedMapIds: string[];
  recommendedLevel: number;
  portals: PortalDef[];
  npcs: NpcDef[];
  chests: ChestDef[];
  gatherNodes: GatherNodeDef[];
  puzzleNodes: PuzzleNodeDef[];
  campfires: CampfireDef[];
  waystones: WaystoneDef[];
  roamingEnemies: RoamingEnemyDef[];
  props: PropDef[];
  ambientParticles: 'none' | 'fireflies' | 'embers' | 'snow' | 'spores' | 'ash' | 'astral';
  isSafeZone?: boolean;
}
