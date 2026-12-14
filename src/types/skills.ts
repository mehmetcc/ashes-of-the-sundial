import { ElementType, HeroId, Stats, StatusEffectId } from './core';

export type TargetScope =
  | 'single_enemy'
  | 'all_enemies'
  | 'single_ally'
  | 'all_allies'
  | 'self';

export interface SkillDef {
  id: string;
  name: string;
  mpCost: number;
  element: ElementType | 'support';
  power: number; // multiplier e.g. 1.35 or heal power
  hits?: number; // multi-hit breaks multiple shields or hits per hit
  shieldDamage?: number; // extra shield damage on weakness or universal break
  ignoreWeaknessForBreak?: boolean;
  target: TargetScope;
  scaling: 'atk' | 'mag' | 'hybrid' | 'heal' | 'shield';
  applyStatus?: {
    id: StatusEffectId;
    turns: number;
    chance?: number; // 0..1 default 1
    power?: number;
  };
  cleanse?: boolean;
  revive?: boolean;
  lifesteal?: number; // 0..1
  bonusVsBroken?: number; // multiplier e.g. 1.35
  momentumGain?: number;
  description: string;
}

export type SkillBranch = 'valor' | 'arcana' | 'chrono';

export interface SkillTreeNode {
  id: string;
  heroId: HeroId;
  branch: SkillBranch;
  branchName: string;
  tier: 1 | 2 | 3 | 4;
  name: string;
  cost: number; // SP cost
  requires?: string; // parent node id
  unlockSkillId?: string;
  statBonus?: Partial<Stats>;
  passiveTag?: string;
  description: string;
}

export interface DualTechDef {
  id: string;
  name: string;
  heroes: [HeroId, HeroId];
  momentumCost: number; // e.g., 100
  element: ElementType;
  power: number;
  shieldDamage: number;
  target: 'all_enemies' | 'single_enemy';
  healPartyPercent?: number;
  applyBarrierTurns?: number;
  applyStatus?: { id: StatusEffectId; turns: number };
  unlockFlag?: string; // if undefined, unlocked as soon as both heroes are in party
  description: string;
}

export interface HeroTemplate {
  id: HeroId;
  name: string;
  title: string;
  role: string;
  bio: string;
  baseWeaponElement: ElementType;
  startLevel: number;
  baseStats: Stats;
  growthPerLevel: Stats;
  startingSkillIds: string[];
  startingEquipment: {
    weapon?: string;
    armor?: string;
    helm?: string;
    relic?: string;
  };
  accentColor: string;
}

export interface HeroRuntimeState {
  id: HeroId;
  level: number;
  xp: number;
  sp: number;
  hp: number;
  mp: number;
  unlockedNodes: string[];
  bonusStats: Partial<Stats>; // from elixirs & special quests
  equipment: {
    weapon: string | null;
    armor: string | null;
    helm: string | null;
    relic: string | null;
  };
}
