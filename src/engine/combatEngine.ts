import { ENCOUNTERS, ENEMIES } from '../data/enemies';
import { DUAL_TECHS, HERO_TEMPLATES, SKILLS } from '../data/heroes';
import { ITEMS } from '../data/items';
import {
  BattleState,
  BattleUnit,
  CombatAction,
  EnemySkillDef,
} from '../types/combat';
import { ActiveStatus, ElementType } from '../types/core';
import { GameState } from '../types/save';
import {
  addItem,
  getHeroDerivedStats,
  getHeroWeaponElement,
  grantXpToParty,
  removeItem,
} from './stateManager';
import { syncAllQuests } from './questEngine';

function nextRng(state: { rngState: number }): number {
  let x = state.rngState || 1337;
  x = (x * 1664525 + 1013904223) >>> 0;
  state.rngState = x;
  return x / 4294967296;
}

function addLog(
  battle: BattleState,
  text: string,
  tone: BattleState['logs'][number]['tone'] = 'info',
  extra?: Partial<BattleState['logs'][number]>
): void {
  battle.logs.push({
    id: battle.nextLogId++,
    text,
    tone,
    ...extra,
  });
  if (battle.logs.length > 40) {
    battle.logs = battle.logs.slice(-40);
  }
}

export function createBattleState(
  gameState: GameState,
  encounterId: string,
  options?: {
    preemptiveBonus?: boolean;
    seed?: number;
    onVictoryDialogueId?: string;
    victoryFlag?: string;
    sourceRoamingEnemyId?: string;
  }
): BattleState {
  const encounter = ENCOUNTERS[encounterId];
  if (!encounter) {
    throw new Error(`Unknown encounter: ${encounterId}`);
  }

  const units: BattleUnit[] = [];

  for (const heroId of gameState.partyOrder) {
    const runtime = gameState.heroes[heroId];
    const tpl = HERO_TEMPLATES[heroId];
    const derived = getHeroDerivedStats(runtime);
    const hasWayfinder = runtime.equipment.relic === 'rel_wayfinder_compass';

    units.push({
      uid: `hero_${heroId}`,
      isHero: true,
      templateId: heroId,
      heroId,
      name: tpl.name,
      level: runtime.level,
      stats: {
        ...derived,
        spd: derived.spd + (hasWayfinder ? 4 : 0),
      },
      hp: Math.max(1, runtime.hp),
      mp: runtime.mp,
      maxShields: 0,
      shields: 0,
      isBroken: false,
      brokenTurnsRemaining: 0,
      weaknesses: [],
      resistances: [],
      statuses: [],
      isGuarding: false,
      phase: 1,
    });
  }

  encounter.enemyIds.forEach((enemyId, idx) => {
    const tpl = ENEMIES[enemyId];
    if (!tpl) {
      throw new Error(`Unknown enemy template: ${enemyId}`);
    }
    let maxHp = tpl.stats.maxHp;
    let maxShields = tpl.maxShields;

    // Quest reward payoff: Krell's Dampening Key weakens Final Boss Phase 1
    if (enemyId === 'boss_sovereign_p1' && gameState.flags.sq_voices_static_done) {
      maxHp = Math.round(maxHp * 0.85);
      maxShields = Math.max(4, maxShields - 2);
    }

    const enemyUnit: BattleUnit = {
      uid: `enemy_${idx}_${enemyId}`,
      isHero: false,
      templateId: enemyId,
      name:
        encounter.enemyIds.filter((e) => e === enemyId).length > 1
          ? `${tpl.name} ${String.fromCharCode(65 + idx)}`
          : tpl.name,
      level: tpl.level,
      stats: { ...tpl.stats, maxHp },
      hp: maxHp,
      mp: tpl.stats.maxMp,
      maxShields,
      shields: maxShields,
      isBroken: false,
      brokenTurnsRemaining: 0,
      weaknesses: [...tpl.weaknesses],
      resistances: [...(tpl.resistances ?? [])],
      statuses: [],
      isGuarding: false,
      phase: 1,
      rank: tpl.rank,
      archetype: tpl.archetype,
      primaryColor: tpl.primaryColor,
      accentColor: tpl.accentColor,
      xpReward: tpl.xpReward,
      goldReward: tpl.goldReward,
      drops: tpl.drops,
      phase2TemplateId: tpl.phase2TemplateId,
    };
    assignNextEnemyIntent(enemyUnit, 0);
    units.push(enemyUnit);
  });

  const battle: BattleState = {
    encounterId,
    biome: encounter.biome,
    isBoss: Boolean(encounter.isBoss),
    isFinalBoss: Boolean(encounter.isFinalBoss),
    fleeAllowed: encounter.fleeAllowed ?? !encounter.isBoss,
    musicTrack: encounter.musicTrack ?? (encounter.isBoss ? 'boss' : 'battle'),
    turnNumber: 1,
    momentum: options?.preemptiveBonus ? 30 : 15,
    units,
    activeUnitUid: null,
    turnQueue: [],
    phase: 'player_input',
    logs: [],
    nextLogId: 1,
    preemptiveBonus: Boolean(options?.preemptiveBonus),
    victoryFlag: options?.victoryFlag ?? encounter.victoryFlag,
    onVictoryDialogueId: options?.onVictoryDialogueId,
    rngState: options?.seed ?? (Date.now() & 0xffffff) + 17,
    sourceRoamingEnemyId: options?.sourceRoamingEnemyId,
  };

  if (options?.preemptiveBonus) {
    for (const u of battle.units) {
      if (!u.isHero && u.shields > 1) {
        u.shields -= 1;
      }
    }
    addLog(battle, 'Preemptive Strike! Enemies start staggered (-1 Shield) & +30% Momentum!', 'weak');
  } else {
    addLog(battle, `${encounter.name} engages!`, 'info');
  }

  battle.turnQueue = buildTurnOrder(battle.units, options?.preemptiveBonus);
  advanceToNextReadyTurn(battle);
  return battle;
}

function getEffectiveSpd(unit: BattleUnit): number {
  let spd = unit.stats.spd;
  if (unit.statuses.some((s) => s.id === 'haste')) spd *= 1.35;
  if (unit.statuses.some((s) => s.id === 'frostbite')) spd *= 0.8;
  return spd;
}

export function buildTurnOrder(units: BattleUnit[], heroesFirstBonus = false): string[] {
  const living = units.filter((u) => u.hp > 0);
  living.sort((a, b) => {
    const bonusA = heroesFirstBonus && a.isHero ? 25 : 0;
    const bonusB = heroesFirstBonus && b.isHero ? 25 : 0;
    return getEffectiveSpd(b) + bonusB - (getEffectiveSpd(a) + bonusA);
  });
  return living.map((u) => u.uid);
}

function assignNextEnemyIntent(unit: BattleUnit, rngVal: number): void {
  if (unit.isHero || unit.hp <= 0) return;
  const tpl = ENEMIES[unit.templateId];
  if (!tpl || tpl.skills.length === 0) {
    unit.nextIntentLabel = 'Strike';
    unit.nextIntentIsHeavy = false;
    return;
  }
  if (unit.chargedSkillId) {
    const sk = tpl.skills.find((s) => s.id === unit.chargedSkillId);
    unit.nextIntentLabel = sk ? `UNLEASH: ${sk.name}` : 'Heavy Attack';
    unit.nextIntentIsHeavy = true;
    return;
  }
  const idx = Math.floor(rngVal * tpl.skills.length) % tpl.skills.length;
  const chosen = tpl.skills[idx];
  unit.nextIntentLabel = chosen.isChargeMove ? `CHARGING: ${chosen.name}` : chosen.name;
  unit.nextIntentIsHeavy = Boolean(chosen.isChargeMove);
}

function advanceToNextReadyTurn(battle: BattleState): void {
  while (true) {
    const heroesAlive = battle.units.some((u) => u.isHero && u.hp > 0);
    const enemiesAlive = battle.units.some((u) => !u.isHero && u.hp > 0);
    if (!enemiesAlive) {
      battle.phase = 'victory';
      battle.activeUnitUid = null;
      return;
    }
    if (!heroesAlive) {
      battle.phase = 'defeat';
      battle.activeUnitUid = null;
      return;
    }

    if (battle.turnQueue.length === 0) {
      battle.turnNumber += 1;
      battle.turnQueue = buildTurnOrder(battle.units);
    }

    const nextUid = battle.turnQueue.shift()!;
    const actor = battle.units.find((u) => u.uid === nextUid);
    if (!actor || actor.hp <= 0) continue;

    actor.isGuarding = false;

    // Tick statuses at turn start
    const expired = tickStatuses(battle, actor);
    if (expired || actor.hp <= 0) {
      checkBossPhaseTransitions(battle);
      continue;
    }

    // Handle Broken recovery
    if (actor.isBroken) {
      actor.brokenTurnsRemaining -= 1;
      if (actor.brokenTurnsRemaining <= 0) {
        actor.isBroken = false;
        actor.shields = actor.maxShields;
        addLog(battle, `${actor.name} recovers from Break (${actor.shields} Shields)!`, 'info');
        assignNextEnemyIntent(actor, nextRng(battle));
      } else {
        addLog(battle, `${actor.name} is Staggered and loses their turn!`, 'break');
        continue;
      }
    }

    if (actor.isHero) {
      battle.activeUnitUid = actor.uid;
      battle.phase = 'player_input';
      return;
    } else {
      battle.activeUnitUid = actor.uid;
      executeEnemyTurn(battle, actor);
      checkBossPhaseTransitions(battle);
    }
  }
}

function tickStatuses(battle: BattleState, unit: BattleUnit): boolean {
  const nextStatuses: ActiveStatus[] = [];
  for (const st of unit.statuses) {
    if (st.id === 'burn' || st.id === 'bleed' || st.id === 'shock' || st.id === 'frostbite') {
      const dot = Math.max(8, Math.round(st.power ?? unit.stats.maxHp * 0.05));
      unit.hp = Math.max(0, unit.hp - dot);
      addLog(battle, `${unit.name} takes ${dot} ${st.id.toUpperCase()} damage.`, 'status', {
        targetUid: unit.uid,
        value: dot,
      });
      if (unit.hp <= 0) {
        addLog(battle, `${unit.name} succumbs to ${st.id}!`, 'status');
      }
    } else if (st.id === 'regen' && unit.hp > 0) {
      const heal = Math.max(12, Math.round(st.power ?? unit.stats.maxHp * 0.08));
      unit.hp = Math.min(unit.stats.maxHp, unit.hp + heal);
      addLog(battle, `${unit.name} regenerates ${heal} HP.`, 'heal', {
        targetUid: unit.uid,
        value: heal,
      });
    }
    if (st.turns - 1 > 0) {
      nextStatuses.push({ ...st, turns: st.turns - 1 });
    }
  }
  unit.statuses = nextStatuses;
  return unit.hp <= 0;
}

function applyStatus(unit: BattleUnit, status: ActiveStatus): void {
  const existing = unit.statuses.find((s) => s.id === status.id);
  if (existing) {
    existing.turns = Math.max(existing.turns, status.turns);
    if (status.power) existing.power = status.power;
  } else {
    unit.statuses.push({ ...status });
  }
}

function computeDamage(
  battle: BattleState,
  attacker: BattleUnit,
  defender: BattleUnit,
  opts: {
    power: number;
    element: ElementType | 'support';
    scaling: 'atk' | 'mag' | 'hybrid' | 'heal' | 'shield';
    timingMultiplier?: number;
    bonusVsBroken?: number;
  }
): { amount: number; isWeak: boolean; isResist: boolean; isCrit: boolean } {
  const baseStat =
    opts.scaling === 'mag'
      ? attacker.stats.mag
      : opts.scaling === 'hybrid'
        ? (attacker.stats.atk + attacker.stats.mag) * 0.56
        : attacker.stats.atk;

  const defStat =
    opts.scaling === 'mag' ? defender.stats.res : opts.scaling === 'hybrid' ? (defender.stats.def + defender.stats.res) * 0.5 : defender.stats.def;

  let atkMult = 1.0;
  if (attacker.statuses.some((s) => s.id === 'atk_up')) atkMult *= 1.28;

  let defMult = 1.0;
  if (defender.statuses.some((s) => s.id === 'def_up')) defMult *= 1.25;
  if (defender.statuses.some((s) => s.id === 'def_down')) defMult *= 0.72;
  if (defender.statuses.some((s) => s.id === 'taunt')) defMult *= 1.2;

  const raw = Math.max(8, baseStat * atkMult * 1.18 - defStat * defMult * 0.65) * opts.power;

  const isWeak = opts.element !== 'support' && defender.weaknesses.includes(opts.element);
  const isResist = opts.element !== 'support' && defender.resistances.includes(opts.element);

  let mult = 1.0;
  if (isWeak) mult *= 1.5;
  else if (isResist) mult *= 0.65;

  if (defender.isBroken) {
    mult *= 1.5 * (opts.bonusVsBroken ?? 1.0);
  }
  if (defender.isGuarding) mult *= 0.5;
  if (defender.statuses.some((s) => s.id === 'barrier')) mult *= 0.65;

  const critChance = Math.min(80, attacker.stats.crit + (defender.isBroken ? 15 : 0)) / 100;
  const isCrit = nextRng(battle) < critChance;
  if (isCrit) mult *= 1.4;

  const variance = 0.94 + nextRng(battle) * 0.12;
  const timing = opts.timingMultiplier ?? 1.0;

  return {
    amount: Math.max(4, Math.round(raw * mult * variance * timing)),
    isWeak,
    isResist,
    isCrit,
  };
}

function dealHitToTarget(
  battle: BattleState,
  attacker: BattleUnit,
  defender: BattleUnit,
  opts: {
    power: number;
    element: ElementType | 'support';
    scaling: 'atk' | 'mag' | 'hybrid' | 'heal' | 'shield';
    shieldDamage: number;
    ignoreWeaknessForBreak?: boolean;
    timingMultiplier?: number;
    bonusVsBroken?: number;
    lifesteal?: number;
  },
  discoveredWeaknesses?: Record<string, ElementType[]>
): void {
  if (defender.hp <= 0) return;

  const res = computeDamage(battle, attacker, defender, opts);
  defender.hp = Math.max(0, defender.hp - res.amount);

  if (opts.lifesteal && res.amount > 0) {
    const leech = Math.max(5, Math.round(res.amount * opts.lifesteal));
    attacker.hp = Math.min(attacker.stats.maxHp, attacker.hp + leech);
  }

  // Record weakness discovery
  if (res.isWeak && opts.element !== 'support' && discoveredWeaknesses) {
    const arr = discoveredWeaknesses[defender.templateId] ?? [];
    if (!arr.includes(opts.element)) {
      discoveredWeaknesses[defender.templateId] = [...arr, opts.element];
    }
  }

  // Shield break logic
  let triggeredBreak = false;
  if (!defender.isHero && !defender.isBroken && defender.shields > 0) {
    if (res.isWeak || opts.ignoreWeaknessForBreak) {
      defender.shields = Math.max(0, defender.shields - Math.max(1, opts.shieldDamage));
      if (defender.shields === 0) {
        defender.isBroken = true;
        defender.brokenTurnsRemaining = 1;
        triggeredBreak = true;
        if (defender.chargedSkillId) {
          defender.chargedSkillId = undefined;
          defender.nextIntentLabel = 'BROKEN!';
          defender.nextIntentIsHeavy = false;
        } else {
          defender.nextIntentLabel = 'BROKEN!';
          defender.nextIntentIsHeavy = false;
        }
        battle.momentum = Math.min(100, battle.momentum + 16);
      }
    }
  }

  const tag = `${res.isWeak ? ' WEAK!' : ''}${res.isCrit ? ' CRIT!' : ''}`;
  addLog(
    battle,
    `${attacker.name} hits ${defender.name} for ${res.amount}!${tag}`,
    res.isWeak ? 'weak' : 'damage',
    {
      targetUid: defender.uid,
      value: res.amount,
      element: opts.element,
      isCrit: res.isCrit,
      isWeak: res.isWeak,
    }
  );

  if (triggeredBreak) {
    addLog(battle, `BREAK! ${defender.name}'s shields shattered & charge cancelled!`, 'break', {
      targetUid: defender.uid,
    });
  }
}

function checkBossPhaseTransitions(battle: BattleState): void {
  for (const u of battle.units) {
    if (!u.isHero && u.hp <= 0 && u.phase === 1 && u.phase2TemplateId) {
      const p2 = ENEMIES[u.phase2TemplateId];
      if (!p2) continue;
      u.templateId = p2.id;
      u.name = p2.name;
      u.level = p2.level;
      u.stats = { ...p2.stats };
      u.hp = p2.stats.maxHp;
      u.mp = p2.stats.maxMp;
      u.maxShields = p2.maxShields;
      u.shields = p2.maxShields;
      u.isBroken = false;
      u.brokenTurnsRemaining = 0;
      u.chargedSkillId = undefined;
      u.weaknesses = [...p2.weaknesses];
      u.resistances = [...(p2.resistances ?? [])];
      u.statuses = [];
      u.phase = 2;
      u.primaryColor = p2.primaryColor;
      u.accentColor = p2.accentColor;
      u.xpReward = (u.xpReward ?? 0) + p2.xpReward;
      u.goldReward = (u.goldReward ?? 0) + p2.goldReward;
      u.drops = [...(u.drops ?? []), ...p2.drops];
      u.phase2TemplateId = undefined;
      assignNextEnemyIntent(u, nextRng(battle));
      addLog(
        battle,
        `PHASE II AWAKENS! ${p2.name} shatters the sky with ${p2.maxShields} fresh Shields!`,
        'boss',
        { targetUid: u.uid }
      );
    }
  }
}

export function executeCombatAction(
  battle: BattleState,
  action: CombatAction,
  gameState: GameState
): { battle: BattleState; gameState: GameState } {
  // Clone shallowly for React/test safety
  const b: BattleState = {
    ...battle,
    units: battle.units.map((u) => ({ ...u, stats: { ...u.stats }, statuses: u.statuses.map((s) => ({ ...s })) })),
    turnQueue: [...battle.turnQueue],
    logs: [...battle.logs],
  };
  let nextState = gameState;
  const discovered: Record<string, ElementType[]> = { ...nextState.bestiaryDiscovered };

  const actor = b.units.find((u) => u.uid === action.actorUid);
  if (!actor || actor.hp <= 0 || b.phase !== 'player_input') {
    return { battle: b, gameState: nextState };
  }

  const livingEnemies = b.units.filter((u) => !u.isHero && u.hp > 0);
  const livingHeroes = b.units.filter((u) => u.isHero && u.hp > 0);
  const allHeroes = b.units.filter((u) => u.isHero);

  if (action.type === 'flee') {
    if (!b.fleeAllowed) {
      addLog(b, 'Cannot flee from this encounter!', 'info');
      return { battle: b, gameState: nextState };
    }
    const chance = 0.72;
    if (nextRng(b) < chance) {
      b.phase = 'fled';
      addLog(b, 'The party escaped safely!', 'info');
      nextState = syncRuntimeHpMp(nextState, b);
      return { battle: b, gameState: nextState };
    } else {
      addLog(b, 'Escape failed!', 'info');
      advanceToNextReadyTurn(b);
      nextState = syncRuntimeHpMp(nextState, b);
      return { battle: b, gameState: nextState };
    }
  }

  if (action.type === 'guard') {
    actor.isGuarding = true;
    const mpGain = Math.min(actor.stats.maxMp - actor.mp, 6);
    actor.mp += mpGain;
    b.momentum = Math.min(100, b.momentum + 10);
    addLog(b, `${actor.name} guards (-50% DMG taken, +${mpGain} MP, +10% Momentum).`, 'info');
  } else if (action.type === 'attack') {
    const target =
      b.units.find((u) => u.uid === action.targetUid && !u.isHero && u.hp > 0) ?? livingEnemies[0];
    if (target) {
      const elem = actor.heroId ? getHeroWeaponElement(nextState.heroes[actor.heroId]) : 'blade';
      dealHitToTarget(
        b,
        actor,
        target,
        {
          power: 1.0,
          element: elem,
          scaling: elem === 'flame' || elem === 'frost' || elem === 'astral' ? 'hybrid' : 'atk',
          shieldDamage: 1,
          timingMultiplier: action.timingMultiplier ?? 1.0,
        },
        discovered
      );
      b.momentum = Math.min(100, b.momentum + 10);
    }
  } else if (action.type === 'skill' && action.skillId) {
    const sk = SKILLS[action.skillId];
    if (sk && actor.mp >= sk.mpCost) {
      actor.mp -= sk.mpCost;
      b.momentum = Math.min(100, b.momentum + (sk.momentumGain ?? 14));
      const hits = sk.hits ?? 1;

      if (sk.target === 'self') {
        if (sk.applyStatus) applyStatus(actor, { ...sk.applyStatus });
        addLog(b, `${actor.name} activates ${sk.name}!`, 'status', { targetUid: actor.uid });
      } else if (sk.target === 'single_ally' || sk.target === 'all_allies') {
        const targets =
          sk.target === 'all_allies'
            ? allHeroes.filter((h) => h.hp > 0 || sk.revive)
            : [b.units.find((u) => u.uid === action.targetUid && u.isHero) ?? actor];

        for (const t of targets) {
          if (t.hp === 0 && !sk.revive) continue;
          if (sk.revive && t.hp === 0) {
            t.hp = Math.max(1, Math.round(t.stats.maxHp * 0.45));
            addLog(b, `${actor.name} revives ${t.name} with ${sk.name}!`, 'heal', { targetUid: t.uid });
          } else if (sk.scaling === 'heal') {
            const healAmt = Math.round((actor.stats.mag * 1.45 + 32) * sk.power);
            t.hp = Math.min(t.stats.maxHp, t.hp + healAmt);
            addLog(b, `${actor.name}'s ${sk.name} heals ${t.name} for ${healAmt} HP!`, 'heal', {
              targetUid: t.uid,
              value: healAmt,
            });
          } else {
            addLog(b, `${actor.name} casts ${sk.name} on ${t.name}!`, 'status', { targetUid: t.uid });
          }
          if (sk.cleanse) {
            t.statuses = t.statuses.filter(
              (s) => !['burn', 'frostbite', 'shock', 'bleed', 'def_down'].includes(s.id)
            );
          }
          if (sk.applyStatus) {
            applyStatus(t, { ...sk.applyStatus });
          }
        }
      } else {
        const targets =
          sk.target === 'all_enemies'
            ? livingEnemies
            : [b.units.find((u) => u.uid === action.targetUid && !u.isHero && u.hp > 0) ?? livingEnemies[0]].filter(Boolean);

        for (const t of targets) {
          for (let h = 0; h < hits; h++) {
            if (t.hp <= 0) break;
            dealHitToTarget(
              b,
              actor,
              t,
              {
                power: sk.power,
                element: sk.element,
                scaling: sk.scaling,
                shieldDamage: sk.shieldDamage ?? 1,
                ignoreWeaknessForBreak: sk.ignoreWeaknessForBreak,
                timingMultiplier: action.timingMultiplier ?? 1.0,
                bonusVsBroken: sk.bonusVsBroken,
                lifesteal: sk.lifesteal,
              },
              discovered
            );
          }
          if (t.hp > 0 && sk.applyStatus && nextRng(b) <= (sk.applyStatus.chance ?? 1)) {
            applyStatus(t, { ...sk.applyStatus });
            addLog(b, `${t.name} afflicted with ${sk.applyStatus.id.toUpperCase()}!`, 'status', {
              targetUid: t.uid,
            });
          }
        }
      }
    }
  } else if (action.type === 'dual_tech' && action.dualTechId) {
    const dt = DUAL_TECHS[action.dualTechId];
    if (dt && b.momentum >= dt.momentumCost) {
      b.momentum -= dt.momentumCost;
      const targets =
        dt.target === 'all_enemies'
          ? livingEnemies
          : [b.units.find((u) => u.uid === action.targetUid && !u.isHero && u.hp > 0) ?? livingEnemies[0]].filter(Boolean);

      addLog(b, `DUAL TECH UNLEASHED: ${dt.name.toUpperCase()}!`, 'boss');
      for (const t of targets) {
        dealHitToTarget(
          b,
          actor,
          t,
          {
            power: dt.power,
            element: dt.element,
            scaling: 'hybrid',
            shieldDamage: dt.shieldDamage,
            ignoreWeaknessForBreak: true,
            timingMultiplier: action.timingMultiplier ?? 1.15,
          },
          discovered
        );
        if (t.hp > 0 && dt.applyStatus) {
          applyStatus(t, { ...dt.applyStatus });
        }
      }
      if (dt.healPartyPercent) {
        for (const h of livingHeroes) {
          const heal = Math.round((h.stats.maxHp * dt.healPartyPercent) / 100);
          h.hp = Math.min(h.stats.maxHp, h.hp + heal);
        }
      }
      if (dt.applyBarrierTurns) {
        for (const h of livingHeroes) {
          applyStatus(h, { id: 'barrier', turns: dt.applyBarrierTurns });
        }
      }
    }
  } else if (action.type === 'item' && action.itemId) {
    const item = ITEMS[action.itemId];
    if (item?.consumableEffect) {
      const eff = item.consumableEffect;
      nextState = removeItem(nextState, item.id, 1);

      if (eff.target === 'single_ally' || eff.target === 'all_allies') {
        const targets =
          eff.target === 'all_allies'
            ? allHeroes.filter((h) => h.hp > 0 || eff.revive)
            : [b.units.find((u) => u.uid === action.targetUid && u.isHero) ?? actor];

        for (const t of targets) {
          if (eff.revive && t.hp === 0) {
            t.hp = Math.max(1, Math.round((t.stats.maxHp * (eff.hpPercent ?? 50)) / 100));
            addLog(b, `${item.name} revives ${t.name}!`, 'heal', { targetUid: t.uid });
          } else {
            if (eff.hpRestore && t.hp > 0) {
              t.hp = Math.min(t.stats.maxHp, t.hp + eff.hpRestore);
            }
            if (eff.hpPercent && t.hp > 0) {
              t.hp = Math.min(t.stats.maxHp, t.hp + Math.round((t.stats.maxHp * eff.hpPercent) / 100));
            }
            if (eff.mpRestore) {
              t.mp = Math.min(t.stats.maxMp, t.mp + eff.mpRestore);
            }
            if (eff.cleanse) {
              t.statuses = t.statuses.filter(
                (s) => !['burn', 'frostbite', 'shock', 'bleed', 'def_down'].includes(s.id)
              );
            }
            addLog(b, `${actor.name} uses ${item.name} on ${t.name}!`, 'heal', { targetUid: t.uid });
          }
        }
      } else {
        const targets =
          eff.target === 'all_enemies'
            ? livingEnemies
            : [b.units.find((u) => u.uid === action.targetUid && !u.isHero && u.hp > 0) ?? livingEnemies[0]].filter(Boolean);

        for (const t of targets) {
          const elem = eff.element ?? 'flame';
          const isWeak = t.weaknesses.includes(elem);
          const dmg = Math.round((eff.damage ?? 80) * (isWeak ? 1.45 : 1.0) * (t.isBroken ? 1.5 : 1.0));
          t.hp = Math.max(0, t.hp - dmg);
          if (isWeak && !t.isBroken && t.shields > 0) {
            t.shields = Math.max(0, t.shields - (eff.shieldBreak ?? 1));
            if (t.shields === 0) {
              t.isBroken = true;
              t.brokenTurnsRemaining = 1;
              t.chargedSkillId = undefined;
              addLog(b, `BREAK! ${t.name} staggered by ${item.name}!`, 'break', { targetUid: t.uid });
            }
          }
          addLog(b, `${item.name} deals ${dmg} ${elem.toUpperCase()} damage to ${t.name}!`, isWeak ? 'weak' : 'damage', {
            targetUid: t.uid,
            value: dmg,
          });
        }
      }
    }
  }

  checkBossPhaseTransitions(b);
  advanceToNextReadyTurn(b);
  nextState = {
    ...syncRuntimeHpMp(nextState, b),
    bestiaryDiscovered: discovered,
  };

  if ((b.phase as BattleState['phase']) === 'victory') {
    const settled = settleBattleVictory(b, nextState);
    return { battle: settled.battle, gameState: settled.gameState };
  }

  return { battle: b, gameState: nextState };
}

function executeEnemyTurn(battle: BattleState, actor: BattleUnit): void {
  const tpl = ENEMIES[actor.templateId];
  const livingHeroes = battle.units.filter((u) => u.isHero && u.hp > 0);
  if (livingHeroes.length === 0) return;

  let chosenSkill: EnemySkillDef | undefined;
  if (actor.chargedSkillId && tpl) {
    chosenSkill = tpl.skills.find((s) => s.id === actor.chargedSkillId);
    actor.chargedSkillId = undefined;
  } else if (tpl && tpl.skills.length > 0) {
    // Prefer a skill matching intent if possible
    const nonCharged = tpl.skills;
    const pick = nonCharged[Math.floor(nextRng(battle) * nonCharged.length) % nonCharged.length];
    if (pick.isChargeMove) {
      actor.chargedSkillId = pick.id;
      actor.nextIntentLabel = `UNLEASH: ${pick.name}`;
      actor.nextIntentIsHeavy = true;
      addLog(battle, `${actor.name} ${pick.chargeMessage ?? 'prepares a massive attack!'}`, 'boss', {
        targetUid: actor.uid,
      });
      return;
    }
    chosenSkill = pick;
  }

  if (!chosenSkill) {
    const target = pickHeroTarget(battle, livingHeroes);
    dealHitToTarget(battle, actor, target, {
      power: 1.0,
      element: 'blade',
      scaling: 'atk',
      shieldDamage: 0,
    });
    assignNextEnemyIntent(actor, nextRng(battle));
    return;
  }

  const hits = chosenSkill.hits ?? 1;
  if (chosenSkill.target === 'all_enemies_team') {
    for (const allyEnemy of battle.units.filter((u) => !u.isHero && u.hp > 0)) {
      if (chosenSkill.applyStatus) applyStatus(allyEnemy, { ...chosenSkill.applyStatus });
    }
    addLog(battle, `${actor.name} casts ${chosenSkill.name} on allies!`, 'status');
  } else if (chosenSkill.target === 'all_allies') {
    addLog(battle, `${actor.name} unleashes ${chosenSkill.name}!`, chosenSkill.isChargeMove ? 'boss' : 'info');
    for (const h of livingHeroes) {
      for (let i = 0; i < hits; i++) {
        if (h.hp <= 0) break;
        dealHitToTarget(battle, actor, h, {
          power: chosenSkill.power,
          element: chosenSkill.element,
          scaling: chosenSkill.element === 'flame' || chosenSkill.element === 'frost' || chosenSkill.element === 'astral' ? 'mag' : 'atk',
          shieldDamage: 0,
        });
      }
      if (h.hp > 0 && chosenSkill.applyStatus && nextRng(battle) <= (chosenSkill.applyStatus.chance ?? 1)) {
        applyStatus(h, { ...chosenSkill.applyStatus });
      }
    }
  } else {
    const target = pickHeroTarget(battle, livingHeroes);
    for (let i = 0; i < hits; i++) {
      if (target.hp <= 0) break;
      dealHitToTarget(battle, actor, target, {
        power: chosenSkill.power,
        element: chosenSkill.element,
        scaling: chosenSkill.element === 'flame' || chosenSkill.element === 'frost' || chosenSkill.element === 'astral' ? 'mag' : 'atk',
        shieldDamage: 0,
      });
    }
    if (target.hp > 0 && chosenSkill.applyStatus && nextRng(battle) <= (chosenSkill.applyStatus.chance ?? 1)) {
      applyStatus(target, { ...chosenSkill.applyStatus });
    }
  }

  assignNextEnemyIntent(actor, nextRng(battle));
}

function pickHeroTarget(battle: BattleState, livingHeroes: BattleUnit[]): BattleUnit {
  const taunters = livingHeroes.filter((h) => h.statuses.some((s) => s.id === 'taunt'));
  if (taunters.length > 0 && nextRng(battle) < 0.78) {
    return taunters[0];
  }
  const idx = Math.floor(nextRng(battle) * livingHeroes.length) % livingHeroes.length;
  return livingHeroes[idx];
}

function syncRuntimeHpMp(gameState: GameState, battle: BattleState): GameState {
  const nextHeroes = { ...gameState.heroes };
  for (const u of battle.units) {
    if (u.isHero && u.heroId) {
      const prev = nextHeroes[u.heroId];
      if (prev) {
        nextHeroes[u.heroId] = {
          ...prev,
          hp: Math.max(1, u.hp), // Keep at least 1 HP after victory/flee unless defeated
          mp: u.mp,
        };
      }
    }
  }
  return { ...gameState, heroes: nextHeroes };
}

function settleBattleVictory(
  battle: BattleState,
  gameState: GameState
): { battle: BattleState; gameState: GameState } {
  let next = gameState;
  let xpTotal = 0;
  let goldTotal = 0;
  const droppedMap: Record<string, number> = {};
  const newlyDiscoveredEnemies: string[] = [];
  const nextKills = { ...next.bestiaryKills };

  for (const u of battle.units) {
    if (u.isHero) continue;
    xpTotal += u.xpReward ?? 0;
    goldTotal += u.goldReward ?? 0;
    nextKills[u.templateId] = (nextKills[u.templateId] ?? 0) + 1;
    if (!next.bestiaryDiscovered[u.templateId]) {
      newlyDiscoveredEnemies.push(u.templateId);
      next = {
        ...next,
        bestiaryDiscovered: {
          ...next.bestiaryDiscovered,
          [u.templateId]: [],
        },
      };
    }
    for (const drop of u.drops ?? []) {
      if (nextRng(battle) <= drop.chance) {
        droppedMap[drop.itemId] = (droppedMap[drop.itemId] ?? 0) + 1;
      }
    }
  }

  next = {
    ...next,
    gold: next.gold + goldTotal,
    bestiaryKills: nextKills,
  };

  const itemsDropped = Object.entries(droppedMap).map(([itemId, qty]) => ({ itemId, qty }));
  for (const d of itemsDropped) {
    next = addItem(next, d.itemId, d.qty);
    const colSync = syncAllQuests(next, { kind: 'collect_item', targetId: d.itemId });
    next = colSync.state;
  }

  const xpRes = grantXpToParty(next, xpTotal);
  next = xpRes.state;

  // Quest sync for enemy kills & boss victory flag
  for (const u of battle.units) {
    if (!u.isHero) {
      const kSync = syncAllQuests(next, { kind: 'kill_enemy', targetId: u.templateId, count: 1 });
      next = kSync.state;
    }
  }

  if (battle.victoryFlag) {
    next = {
      ...next,
      flags: { ...next.flags, [battle.victoryFlag]: true },
    };
    const fSync = syncAllQuests(next, { kind: 'set_flag', targetId: battle.victoryFlag });
    next = fSync.state;
  }

  const bSync = syncAllQuests(next, { kind: 'defeat_boss', targetId: battle.encounterId });
  next = bSync.state;

  if (battle.sourceRoamingEnemyId) {
    next = {
      ...next,
      defeatedRoamingCooldowns: {
        ...next.defeatedRoamingCooldowns,
        [battle.sourceRoamingEnemyId]: next.playTimeSeconds + 90,
      },
    };
  }

  battle.rewards = {
    xpTotal,
    goldTotal,
    itemsDropped,
    levelUps: xpRes.levelUps,
    newlyDiscoveredEnemies,
  };
  addLog(battle, `Victory! Gained ${xpTotal} XP and ${goldTotal} Gold!`, 'victory');

  return { battle, gameState: next };
}
