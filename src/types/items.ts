import { ElementType, HeroId, Stats, StatusEffectId } from './core';

export type ItemCategory = 'weapon' | 'armor' | 'helm' | 'relic' | 'consumable' | 'material' | 'key';

export type EquipmentSlot = 'weapon' | 'armor' | 'helm' | 'relic';

export type RelicPassiveId =
  | 'sun_ember_aura'
  | 'wayfinder_sense'
  | 'chrono_surge'
  | 'vanguard_ward'
  | 'alchemist_pouch'
  | 'shadow_step'
  | 'harmonic_resonance'
  | 'sovereign_echo'
  | 'void_heart'
  | 'breaker_sigil';

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  tier: 1 | 2 | 3 | 4;
  description: string;
  price: number;
  sellPrice: number;
  slot?: EquipmentSlot;
  equippableBy?: HeroId[];
  weaponElement?: ElementType;
  stats?: Partial<Stats>;
  passive?: RelicPassiveId;
  consumableEffect?: {
    target: 'single_ally' | 'all_allies' | 'single_enemy' | 'all_enemies';
    hpRestore?: number;
    hpPercent?: number;
    mpRestore?: number;
    revive?: boolean;
    cleanse?: boolean;
    damage?: number;
    element?: ElementType;
    shieldBreak?: number;
    applyStatus?: StatusEffectId;
    statusTurns?: number;
    permanentStatBoost?: Partial<Stats>;
  };
  iconColor?: string;
}

export interface RecipeIngredient {
  itemId: string;
  qty: number;
}

export interface RecipeDef {
  id: string;
  name: string;
  station: 'blacksmith' | 'alchemy';
  resultItemId: string;
  resultQty: number;
  goldCost: number;
  ingredients: RecipeIngredient[];
  unlockFlag?: string;
  description: string;
}

export interface ShopDef {
  id: string;
  name: string;
  keeperName: string;
  greeting: string;
  itemIds: string[];
  conditionalItems?: Array<{
    itemId: string;
    requireFlag: string;
  }>;
}
