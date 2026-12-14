import { ActiveStatus, BiomeType, ElementType, HeroId, Stats } from './core';

export interface EnemySkillDef {
  id: string;
  name: string;
  element: ElementType | 'support';
  power: number;
  hits?: number;
  target: 'single_ally' | 'all_allies' | 'self' | 'all_enemies_team';
  isChargeMove?: boolean; // telegraphed 1 turn in advance
  chargeMessage?: string;
  applyStatus?: {
    id: ActiveStatus['id'];
    turns: number;
    chance?: number;
    power?: number;
  };
  healPercent?: number;
}

export type EnemySpriteArchetype =
  | 'slime'
  | 'wolf'
  | 'bandit'
  | 'construct'
  | 'elemental'
  | 'cultist'
  | 'golem'
  | 'wraith'
  | 'hydra'
  | 'knight'
  | 'archon'
  | 'sovereign'
  | 'chronophage';

export interface EnemyTemplate {
  id: string;
  name: string;
  rank: 'normal' | 'elite' | 'boss' | 'superboss';
  region: string;
  archetype: EnemySpriteArchetype;
  primaryColor: string;
  accentColor: string;
  level: number;
  stats: Stats;
  maxShields: number;
  weaknesses: ElementType[];
  resistances?: ElementType[];
  xpReward: number;
  goldReward: number;
  drops: Array<{ itemId: string; chance: number }>;
  skills: EnemySkillDef[];
  phase2TemplateId?: string;
  bestiaryLore: string;
}

export interface EncounterGroup {
  id: string;
  name: string;
  biome: BiomeType;
  enemyIds: string[];
  isBoss?: boolean;
  isFinalBoss?: boolean;
  fleeAllowed?: boolean;
  musicTrack?: 'battle' | 'boss' | 'final_boss';
  victoryFlag?: string;
}

export interface BattleUnit {
  uid: string;
  isHero: boolean;
  templateId: string;
  heroId?: HeroId;
  name: string;
  level: number;
  stats: Stats;
  hp: number;
  mp: number;
  maxShields: number;
  shields: number;
  isBroken: boolean;
  brokenTurnsRemaining: number;
  weaknesses: ElementType[];
  resistances: ElementType[];
  statuses: ActiveStatus[];
  isGuarding: boolean;
  chargedSkillId?: string;
  nextIntentLabel?: string;
  nextIntentIsHeavy?: boolean;
  phase: 1 | 2;
  rank?: EnemyTemplate['rank'];
  archetype?: EnemySpriteArchetype;
  primaryColor?: string;
  accentColor?: string;
  xpReward?: number;
  goldReward?: number;
  drops?: Array<{ itemId: string; chance: number }>;
  phase2TemplateId?: string;
}

export type CombatActionType = 'attack' | 'skill' | 'dual_tech' | 'item' | 'guard' | 'flee';

export interface CombatAction {
  type: CombatActionType;
  actorUid: string;
  targetUid?: string;
  skillId?: string;
  dualTechId?: string;
  itemId?: string;
  timingMultiplier?: number; // 1.0 normal, 1.1 auto-assist, 1.2 perfect timed hit
}

export interface CombatEventLog {
  id: number;
  text: string;
  tone: 'info' | 'damage' | 'weak' | 'break' | 'heal' | 'status' | 'boss' | 'victory';
  targetUid?: string;
  value?: number;
  element?: ElementType | 'support';
  isCrit?: boolean;
  isWeak?: boolean;
}

export interface BattleRewardSummary {
  xpTotal: number;
  goldTotal: number;
  itemsDropped: Array<{ itemId: string; qty: number }>;
  levelUps: Array<{ heroId: HeroId; newLevel: number; spGained: number }>;
  newlyDiscoveredEnemies: string[];
}

export interface BattleState {
  encounterId: string;
  biome: BiomeType;
  isBoss: boolean;
  isFinalBoss: boolean;
  fleeAllowed: boolean;
  musicTrack: 'battle' | 'boss' | 'final_boss';
  turnNumber: number;
  momentum: number; // 0..100
  units: BattleUnit[];
  activeUnitUid: string | null;
  turnQueue: string[]; // upcoming unit UIDs
  phase: 'player_input' | 'animating' | 'victory' | 'defeat' | 'fled';
  logs: CombatEventLog[];
  nextLogId: number;
  preemptiveBonus: boolean;
  rewards?: BattleRewardSummary;
  victoryFlag?: string;
  onVictoryDialogueId?: string;
  rngState: number;
  sourceRoamingEnemyId?: string;
}
