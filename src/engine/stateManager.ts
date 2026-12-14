import { CODEX_ENTRIES } from '../data/codex';
import { HERO_TEMPLATES, SKILL_TREE_NODES, SKILLS } from '../data/heroes';
import { ITEMS } from '../data/items';
import { RECIPES } from '../data/recipes';
import { QUESTS } from '../data/quests';
import { ElementType, HeroId, Stats } from '../types/core';
import { EquipmentSlot } from '../types/items';
import { GameState } from '../types/save';
import { HeroRuntimeState, SkillDef } from '../types/skills';

export const SAVE_VERSION = 1;

export function xpToNextLevel(level: number): number {
  return Math.floor(65 * Math.pow(level, 1.55));
}

export function createHeroRuntime(heroId: HeroId, overrideLevel?: number): HeroRuntimeState {
  const tpl = HERO_TEMPLATES[heroId];
  const level = overrideLevel ?? tpl.startLevel;
  const runtime: HeroRuntimeState = {
    id: heroId,
    level,
    xp: 0,
    sp: Math.max(1, level),
    hp: 9999,
    mp: 9999,
    unlockedNodes: [],
    bonusStats: {},
    equipment: {
      weapon: tpl.startingEquipment.weapon ?? null,
      armor: tpl.startingEquipment.armor ?? null,
      helm: tpl.startingEquipment.helm ?? null,
      relic: tpl.startingEquipment.relic ?? null,
    },
  };
  const derived = getHeroDerivedStats(runtime);
  runtime.hp = derived.maxHp;
  runtime.mp = derived.maxMp;
  return runtime;
}

export function getHeroDerivedStats(hero: HeroRuntimeState): Stats {
  const tpl = HERO_TEMPLATES[hero.id];
  const lvlBonus = Math.max(0, hero.level - 1);
  const s: Stats = {
    maxHp: Math.round(tpl.baseStats.maxHp + tpl.growthPerLevel.maxHp * lvlBonus),
    maxMp: Math.round(tpl.baseStats.maxMp + tpl.growthPerLevel.maxMp * lvlBonus),
    atk: Math.round(tpl.baseStats.atk + tpl.growthPerLevel.atk * lvlBonus),
    mag: Math.round(tpl.baseStats.mag + tpl.growthPerLevel.mag * lvlBonus),
    def: Math.round(tpl.baseStats.def + tpl.growthPerLevel.def * lvlBonus),
    res: Math.round(tpl.baseStats.res + tpl.growthPerLevel.res * lvlBonus),
    spd: Math.round(tpl.baseStats.spd + tpl.growthPerLevel.spd * lvlBonus),
    crit: Math.round(tpl.baseStats.crit + tpl.growthPerLevel.crit * lvlBonus),
  };

  // Add unlocked skill tree stat bonuses
  for (const nodeId of hero.unlockedNodes) {
    const node = SKILL_TREE_NODES.find((n) => n.id === nodeId);
    if (node?.statBonus) {
      applyStatDelta(s, node.statBonus);
    }
  }

  // Add equipment stats
  const slots: EquipmentSlot[] = ['weapon', 'armor', 'helm', 'relic'];
  for (const slot of slots) {
    const itemId = hero.equipment[slot];
    if (itemId && ITEMS[itemId]?.stats) {
      applyStatDelta(s, ITEMS[itemId].stats!);
    }
  }

  // Add permanent elixir bonuses
  applyStatDelta(s, hero.bonusStats);
  return s;
}

function applyStatDelta(target: Stats, delta: Partial<Stats>): void {
  if (delta.maxHp) target.maxHp += delta.maxHp;
  if (delta.maxMp) target.maxMp += delta.maxMp;
  if (delta.atk) target.atk += delta.atk;
  if (delta.mag) target.mag += delta.mag;
  if (delta.def) target.def += delta.def;
  if (delta.res) target.res += delta.res;
  if (delta.spd) target.spd += delta.spd;
  if (delta.crit) target.crit += delta.crit;
}

export function getHeroWeaponElement(hero: HeroRuntimeState): ElementType {
  if (hero.equipment.weapon && ITEMS[hero.equipment.weapon]?.weaponElement) {
    return ITEMS[hero.equipment.weapon].weaponElement!;
  }
  return HERO_TEMPLATES[hero.id].baseWeaponElement;
}

export function getHeroSkills(hero: HeroRuntimeState): SkillDef[] {
  const tpl = HERO_TEMPLATES[hero.id];
  const ids = new Set<string>(tpl.startingSkillIds);
  for (const nodeId of hero.unlockedNodes) {
    const node = SKILL_TREE_NODES.find((n) => n.id === nodeId);
    if (node?.unlockSkillId) {
      ids.add(node.unlockSkillId);
    }
  }
  return Array.from(ids)
    .map((id) => SKILLS[id])
    .filter((sk): sk is SkillDef => Boolean(sk));
}

export function createNewGameState(): GameState {
  const kaelen = createHeroRuntime('kaelen');
  const lyra = createHeroRuntime('lyra');
  const bram = createHeroRuntime('bram');
  const sera = createHeroRuntime('sera');

  const quests: GameState['quests'] = {};
  for (const q of Object.values(QUESTS)) {
    quests[q.id] = {
      questId: q.id,
      status: q.id === 'mq_ch1_stopped_shadow' ? 'active' : 'locked',
      stageIndex: 0,
      objectiveCounts: {},
    };
  }

  return {
    version: SAVE_VERSION,
    playTimeSeconds: 0,
    chapter: 1,
    mapId: 'oakhaven',
    playerX: 20,
    playerY: 12,
    playerDir: 'down',
    gold: 160,
    partyOrder: ['kaelen'],
    heroes: { kaelen, lyra, bram, sera },
    inventory: [
      { itemId: 'con_herb_salve', qty: 4 },
      { itemId: 'con_mana_vial', qty: 2 },
      { itemId: 'con_phoenix_feather', qty: 1 },
    ],
    unlockedDualTechs: ['solar_flare', 'chrono_aegis', 'tempest_halberd'],
    quests,
    activeTrackedQuestId: 'mq_ch1_stopped_shadow',
    flags: {},
    openedChests: [],
    unlockedWaystones: ['ws_oakhaven'],
    visitedMaps: ['oakhaven'],
    bestiaryDiscovered: {},
    bestiaryKills: {},
    unlockedCodex: CODEX_ENTRIES.filter((c) => c.unlockedByDefault).map((c) => c.id),
    defeatedRoamingCooldowns: {},
    gatheredCooldowns: {},
    endingReached: null,
    settings: {
      musicVolume: 0.45,
      sfxVolume: 0.65,
      autoTimingAssist: false,
      battleSpeed: 1,
      textSpeed: 'fast',
      showMinimap: true,
    },
  };
}

export function getItemCount(state: GameState, itemId: string): number {
  return state.inventory.find((e) => e.itemId === itemId)?.qty ?? 0;
}

export function addItem(state: GameState, itemId: string, qty: number): GameState {
  if (!ITEMS[itemId] || qty <= 0) return state;
  const inv = state.inventory.map((e) => ({ ...e }));
  const existing = inv.find((e) => e.itemId === itemId);
  if (existing) existing.qty += qty;
  else inv.push({ itemId, qty });
  return { ...state, inventory: inv };
}

export function removeItem(state: GameState, itemId: string, qty: number): GameState {
  if (qty <= 0) return state;
  const inv = state.inventory
    .map((e) => (e.itemId === itemId ? { ...e, qty: e.qty - qty } : { ...e }))
    .filter((e) => e.qty > 0);
  return { ...state, inventory: inv };
}

export function equipItemToHero(state: GameState, heroId: HeroId, itemId: string): GameState {
  const item = ITEMS[itemId];
  if (!item || !item.slot) return state;
  if (item.equippableBy && !item.equippableBy.includes(heroId)) return state;
  if (getItemCount(state, itemId) <= 0) return state;

  const hero = { ...state.heroes[heroId], equipment: { ...state.heroes[heroId].equipment } };
  const prevItemId = hero.equipment[item.slot];
  let nextState = removeItem(state, itemId, 1);
  if (prevItemId) {
    nextState = addItem(nextState, prevItemId, 1);
  }
  hero.equipment[item.slot] = itemId;
  const derived = getHeroDerivedStats(hero);
  hero.hp = Math.min(hero.hp, derived.maxHp);
  hero.mp = Math.min(hero.mp, derived.maxMp);

  return {
    ...nextState,
    heroes: { ...nextState.heroes, [heroId]: hero },
  };
}

export function unequipSlotFromHero(state: GameState, heroId: HeroId, slot: EquipmentSlot): GameState {
  const hero = { ...state.heroes[heroId], equipment: { ...state.heroes[heroId].equipment } };
  const prevItemId = hero.equipment[slot];
  if (!prevItemId) return state;
  hero.equipment[slot] = null;
  const derived = getHeroDerivedStats(hero);
  hero.hp = Math.min(hero.hp, derived.maxHp);
  hero.mp = Math.min(hero.mp, derived.maxMp);
  const nextState = addItem(state, prevItemId, 1);
  return {
    ...nextState,
    heroes: { ...nextState.heroes, [heroId]: hero },
  };
}

export function unlockSkillNode(state: GameState, heroId: HeroId, nodeId: string): GameState {
  const node = SKILL_TREE_NODES.find((n) => n.id === nodeId && n.heroId === heroId);
  const hero = state.heroes[heroId];
  if (!node || !hero) return state;
  if (hero.unlockedNodes.includes(nodeId)) return state;
  if (node.requires && !hero.unlockedNodes.includes(node.requires)) return state;
  if (hero.sp < node.cost) return state;

  const updatedHero: HeroRuntimeState = {
    ...hero,
    sp: hero.sp - node.cost,
    unlockedNodes: [...hero.unlockedNodes, nodeId],
  };
  const derived = getHeroDerivedStats(updatedHero);
  updatedHero.hp = Math.min(derived.maxHp, updatedHero.hp + (node.statBonus?.maxHp ?? 0));
  updatedHero.mp = Math.min(derived.maxMp, updatedHero.mp + (node.statBonus?.maxMp ?? 0));

  return {
    ...state,
    heroes: { ...state.heroes, [heroId]: updatedHero },
  };
}

export function grantXpToParty(
  state: GameState,
  xpAmount: number
): { state: GameState; levelUps: Array<{ heroId: HeroId; newLevel: number; spGained: number }> } {
  if (xpAmount <= 0) return { state, levelUps: [] };
  const levelUps: Array<{ heroId: HeroId; newLevel: number; spGained: number }> = [];
  const nextHeroes = { ...state.heroes };

  for (const heroId of state.partyOrder) {
    const hero = { ...nextHeroes[heroId] };
    hero.xp += xpAmount;
    while (hero.xp >= xpToNextLevel(hero.level) && hero.level < 30) {
      hero.xp -= xpToNextLevel(hero.level);
      hero.level += 1;
      const spGain = hero.level % 5 === 0 ? 2 : 1;
      hero.sp += spGain;
      const derived = getHeroDerivedStats(hero);
      hero.hp = derived.maxHp;
      hero.mp = derived.maxMp;
      levelUps.push({ heroId, newLevel: hero.level, spGained: spGain });
    }
    nextHeroes[heroId] = hero;
  }

  return {
    state: { ...state, heroes: nextHeroes },
    levelUps,
  };
}

export function addHeroToParty(state: GameState, heroId: HeroId): GameState {
  if (state.partyOrder.includes(heroId)) return state;
  // Scale joining hero to at least average party level - 1 (or template startLevel)
  const avgLevel = Math.round(
    state.partyOrder.reduce((sum, id) => sum + state.heroes[id].level, 0) / state.partyOrder.length
  );
  const targetLevel = Math.max(HERO_TEMPLATES[heroId].startLevel, avgLevel);
  const existing = state.heroes[heroId];
  const upgraded =
    existing.level < targetLevel ? createHeroRuntime(heroId, targetLevel) : { ...existing };

  return {
    ...state,
    partyOrder: [...state.partyOrder, heroId],
    heroes: { ...state.heroes, [heroId]: upgraded },
  };
}

export function healPartyFull(state: GameState): GameState {
  const nextHeroes = { ...state.heroes };
  for (const heroId of Object.keys(nextHeroes) as HeroId[]) {
    const h = { ...nextHeroes[heroId] };
    const derived = getHeroDerivedStats(h);
    h.hp = derived.maxHp;
    h.mp = derived.maxMp;
    nextHeroes[heroId] = h;
  }
  return { ...state, heroes: nextHeroes };
}

export function useConsumableOutOfBattle(
  state: GameState,
  itemId: string,
  targetHeroId?: HeroId
): GameState {
  const item = ITEMS[itemId];
  if (!item || item.category !== 'consumable' || !item.consumableEffect) return state;
  if (getItemCount(state, itemId) <= 0) return state;

  const eff = item.consumableEffect;
  if (eff.damage) return state; // battle-only bombs

  const nextHeroes = { ...state.heroes };
  const targets: HeroId[] =
    eff.target === 'all_allies'
      ? state.partyOrder
      : targetHeroId && state.partyOrder.includes(targetHeroId)
        ? [targetHeroId]
        : [state.partyOrder[0]];

  let applied = false;
  for (const id of targets) {
    const h = { ...nextHeroes[id], bonusStats: { ...nextHeroes[id].bonusStats } };
    const derived = getHeroDerivedStats(h);

    if (eff.permanentStatBoost) {
      for (const [k, v] of Object.entries(eff.permanentStatBoost)) {
        const key = k as keyof Stats;
        h.bonusStats[key] = (h.bonusStats[key] ?? 0) + (v ?? 0);
      }
      const after = getHeroDerivedStats(h);
      h.hp = Math.min(after.maxHp, h.hp + (eff.permanentStatBoost.maxHp ?? 0));
      h.mp = Math.min(after.maxMp, h.mp + (eff.permanentStatBoost.maxMp ?? 0));
      applied = true;
    }

    if (eff.hpRestore && h.hp < derived.maxHp && (h.hp > 0 || eff.revive)) {
      h.hp = Math.min(derived.maxHp, h.hp + eff.hpRestore);
      applied = true;
    }
    if (eff.hpPercent && (h.hp < derived.maxHp || (h.hp === 0 && eff.revive))) {
      h.hp = Math.min(derived.maxHp, h.hp + Math.round((derived.maxHp * eff.hpPercent) / 100));
      applied = true;
    }
    if (eff.mpRestore && h.mp < derived.maxMp) {
      h.mp = Math.min(derived.maxMp, h.mp + eff.mpRestore);
      applied = true;
    }
    nextHeroes[id] = h;
  }

  if (!applied) return state;
  return removeItem({ ...state, heroes: nextHeroes }, itemId, 1);
}

export function canCraftRecipe(state: GameState, recipeId: string): boolean {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return false;
  if (recipe.unlockFlag && !state.flags[recipe.unlockFlag]) return false;
  if (state.gold < recipe.goldCost) return false;
  return recipe.ingredients.every((ing) => getItemCount(state, ing.itemId) >= ing.qty);
}

export function craftRecipe(state: GameState, recipeId: string): GameState {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe || !canCraftRecipe(state, recipeId)) return state;
  let next = { ...state, gold: state.gold - recipe.goldCost };
  for (const ing of recipe.ingredients) {
    next = removeItem(next, ing.itemId, ing.qty);
  }
  next = addItem(next, recipe.resultItemId, recipe.resultQty);
  return next;
}
