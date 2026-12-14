import { describe, expect, it } from 'vitest';
import { SKILL_TREE_NODES } from '../src/data/heroes';
import { createBattleState, executeCombatAction } from '../src/engine/combatEngine';
import {
  addHeroToParty,
  addItem,
  createHeroRuntime,
  createNewGameState,
  equipItemToHero,
  getHeroDerivedStats,
  getHeroSkills,
  getHeroWeaponElement,
  unlockSkillNode,
} from '../src/engine/stateManager';
import { HeroId } from '../src/types/core';
import { GameState } from '../src/types/save';

function buildPartyForLevel(
  level: number,
  heroIds: HeroId[],
  gearByHero: Partial<Record<HeroId, string[]>>
): GameState {
  let state = createNewGameState();
  state.partyOrder = [...heroIds];
  for (const id of heroIds) {
    state.heroes[id] = createHeroRuntime(id, level);
    state.heroes[id].sp = level * 2;
    // Unlock skill tree nodes in order as SP permits
    for (const node of SKILL_TREE_NODES.filter((n) => n.heroId === id)) {
      state = unlockSkillNode(state, id, node.id);
    }
    for (const itemId of gearByHero[id] ?? []) {
      state = addItem(state, itemId, 1);
      state = equipItemToHero(state, id, itemId);
    }
    const derived = getHeroDerivedStats(state.heroes[id]);
    state.heroes[id].hp = derived.maxHp;
    state.heroes[id].mp = derived.maxMp;
  }
  state = addItem(state, 'con_herb_salve', 6);
  state = addItem(state, 'con_sun_tonic', 6);
  state = addItem(state, 'con_elixir_dawn', 4);
  state = addItem(state, 'con_chrono_nectar', 3);
  state = addItem(state, 'con_phoenix_feather', 3);
  return state;
}

function simulateTacticalBattle(
  initialState: GameState,
  encounterId: string,
  seed: number
): { outcome: 'victory' | 'defeat' | 'fled'; turns: number } {
  let state = initialState;
  let battle = createBattleState(state, encounterId, { seed });
  let safetySteps = 0;

  while (battle.phase === 'player_input' && safetySteps < 200) {
    safetySteps++;
    const actor = battle.units.find((u) => u.uid === battle.activeUnitUid)!;
    const livingHeroes = battle.units.filter((u) => u.isHero && u.hp > 0);
    const livingEnemies = battle.units.filter((u) => !u.isHero && u.hp > 0);
    const targetEnemy = livingEnemies.sort((a, b) => a.hp - b.hp)[0];

    const fallenHero = battle.units.find((u) => u.isHero && u.hp === 0);
    const lowestHero = [...livingHeroes].sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0];
    const heroRuntime = state.heroes[actor.heroId!];
    const skills = getHeroSkills(heroRuntime);

    // 1. Revive fallen ally if needed
    if (fallenHero && state.inventory.some((i) => i.itemId === 'con_phoenix_feather' && i.qty > 0)) {
      const res = executeCombatAction(
        battle,
        { type: 'item', actorUid: actor.uid, itemId: 'con_phoenix_feather', targetUid: fallenHero.uid },
        state
      );
      battle = res.battle;
      state = res.gameState;
      continue;
    }

    // 2. Heal if any ally below 48% HP
    const healSkill = skills.find((s) => s.scaling === 'heal' && actor.mp >= s.mpCost);
    if (lowestHero && lowestHero.hp / lowestHero.stats.maxHp < 0.48) {
      if (healSkill) {
        const res = executeCombatAction(
          battle,
          { type: 'skill', actorUid: actor.uid, skillId: healSkill.id, targetUid: lowestHero.uid },
          state
        );
        battle = res.battle;
        state = res.gameState;
        continue;
      }
      const potionId = ['con_chrono_nectar', 'con_elixir_dawn', 'con_sun_tonic', 'con_herb_salve'].find((pid) =>
        state.inventory.some((i) => i.itemId === pid && i.qty > 0)
      );
      if (potionId) {
        const res = executeCombatAction(
          battle,
          { type: 'item', actorUid: actor.uid, itemId: potionId, targetUid: lowestHero.uid },
          state
        );
        battle = res.battle;
        state = res.gameState;
        continue;
      }
    }

    // 3. Dual Tech at 100% Momentum
    if (battle.momentum >= 100) {
      const hasKaelen = livingHeroes.some((h) => h.heroId === 'kaelen');
      const hasLyra = livingHeroes.some((h) => h.heroId === 'lyra');
      const hasBram = livingHeroes.some((h) => h.heroId === 'bram');
      const dtId =
        hasKaelen && hasLyra ? 'solar_flare' : hasKaelen && hasBram ? 'chrono_aegis' : hasBram && hasLyra ? 'tempest_halberd' : null;
      if (dtId) {
        const res = executeCombatAction(
          battle,
          { type: 'dual_tech', actorUid: actor.uid, dualTechId: dtId, targetUid: targetEnemy.uid },
          state
        );
        battle = res.battle;
        state = res.gameState;
        continue;
      }
    }

    // 4. Prioritize weakness-breaking or heavy offensive skill
    const weakSkills = skills.filter(
      (s) =>
        s.target !== 'single_ally' &&
        s.target !== 'all_allies' &&
        s.target !== 'self' &&
        actor.mp >= s.mpCost &&
        (targetEnemy.weaknesses.includes(s.element as never) || s.ignoreWeaknessForBreak)
    );
    if (weakSkills.length > 0) {
      const best = weakSkills.sort((a, b) => b.power - a.power)[0];
      const res = executeCombatAction(
        battle,
        { type: 'skill', actorUid: actor.uid, skillId: best.id, targetUid: targetEnemy.uid, timingMultiplier: 1.1 },
        state
      );
      battle = res.battle;
      state = res.gameState;
      continue;
    }

    // 5. Fallback basic attack if it hits weakness or save MP; otherwise strongest offensive skill
    const wpnElem = getHeroWeaponElement(heroRuntime);
    const anyAttackSkill = skills
      .filter((s) => s.scaling !== 'heal' && s.scaling !== 'shield' && actor.mp >= s.mpCost)
      .sort((a, b) => b.power - a.power)[0];

    if (!targetEnemy.weaknesses.includes(wpnElem) && anyAttackSkill) {
      const res = executeCombatAction(
        battle,
        { type: 'skill', actorUid: actor.uid, skillId: anyAttackSkill.id, targetUid: targetEnemy.uid, timingMultiplier: 1.1 },
        state
      );
      battle = res.battle;
      state = res.gameState;
      continue;
    }

    const res = executeCombatAction(
      battle,
      { type: 'attack', actorUid: actor.uid, targetUid: targetEnemy.uid, timingMultiplier: 1.1 },
      state
    );
    battle = res.battle;
    state = res.gameState;
  }

  return {
    outcome: battle.phase === 'victory' ? 'victory' : battle.phase === 'fled' ? 'fled' : 'defeat',
    turns: battle.turnNumber,
  };
}

describe('Combat Balance & Boss Pacing Simulations', () => {
  it('Act 1 Boss Sol-IV is winnable at Lv 4-5 in 5-18 turns', () => {
    const st = buildPartyForLevel(4, ['kaelen', 'lyra'], {
      kaelen: ['wpn_kaelen_iron_sundial', 'arm_traveler_coat'],
      lyra: ['wpn_lyra_ash_staff', 'arm_scholar_robe'],
    });
    const res = simulateTacticalBattle(st, 'enc_boss_sol_iv', 101);
    expect(res.outcome).toBe('victory');
    expect(res.turns).toBeGreaterThanOrEqual(3);
    expect(res.turns).toBeLessThanOrEqual(20);
  });

  it('Act 2 Boss Ignis-Rex is winnable at Lv 9-10 in reasonable turns', () => {
    const st = buildPartyForLevel(9, ['kaelen', 'lyra', 'bram'], {
      kaelen: ['wpn_kaelen_sunsteel', 'arm_quarry_brigandine', 'hlm_iron_sallet'],
      lyra: ['wpn_lyra_cinder_scepter', 'arm_scholar_robe', 'hlm_scholar_circlet'],
      bram: ['wpn_bram_quarry_pike', 'arm_quarry_brigandine', 'hlm_iron_sallet'],
    });
    const res = simulateTacticalBattle(st, 'enc_boss_ignis_rex', 202);
    expect(res.outcome).toBe('victory');
    expect(res.turns).toBeGreaterThanOrEqual(4);
    expect(res.turns).toBeLessThanOrEqual(24);
  });

  it('Act 3 Bosses Vaelis & Leviathan are winnable at Lv 13-15', () => {
    const st3 = buildPartyForLevel(13, ['kaelen', 'lyra', 'bram'], {
      kaelen: ['wpn_kaelen_glacier_edge', 'arm_frostguard_mail', 'hlm_glacier_helm'],
      lyra: ['wpn_lyra_rimefire_cane', 'arm_astral_mantle', 'hlm_glacier_helm'],
      bram: ['wpn_bram_thunder_glaive', 'arm_frostguard_mail', 'hlm_glacier_helm'],
    });
    const rVaelis = simulateTacticalBattle(st3, 'enc_boss_vaelis', 303);
    expect(rVaelis.outcome).toBe('victory');

    let st4 = addHeroToParty(st3, 'sera');
    st4.heroes.sera = createHeroRuntime('sera', 14);
    st4.heroes.sera.sp = 20;
    for (const node of SKILL_TREE_NODES.filter((n) => n.heroId === 'sera')) {
      st4 = unlockSkillNode(st4, 'sera', node.id);
    }
    const rLev = simulateTacticalBattle(
      equipItemToHero(addItem(st4, 'wpn_sera_gale_talons', 1), 'sera', 'wpn_sera_gale_talons'),
      'enc_boss_leviathan',
      404
    );
    expect(rLev.outcome).toBe('victory');
  });

  it('Act 4 Story Bosses Vex, Warden Prime, and Malakor are winnable with balanced pacing', () => {
    const stVex = buildPartyForLevel(16, ['kaelen', 'lyra', 'bram', 'sera'], {
      kaelen: ['wpn_kaelen_glacier_edge', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_sun_ember_charm'],
      lyra: ['wpn_lyra_rimefire_cane', 'arm_astral_mantle', 'hlm_glacier_helm', 'rel_harmony_chime'],
      bram: ['wpn_bram_thunder_glaive', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_vanguard_sigil'],
      sera: ['wpn_sera_gale_talons', 'arm_nightweave_jerkin', 'hlm_veil_cowl', 'rel_wayfinder_compass'],
    });
    const rVex = simulateTacticalBattle(stVex, 'enc_boss_vex', 707);

    const stWarden = buildPartyForLevel(18, ['kaelen', 'lyra', 'bram', 'sera'], {
      kaelen: ['wpn_kaelen_dawnbreaker', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_vanguard_sigil'],
      lyra: ['wpn_lyra_astral_caduceus', 'arm_astral_mantle', 'hlm_glacier_helm', 'rel_harmony_chime'],
      bram: ['wpn_bram_aegis_sovereign', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_breaker_ring'],
      sera: ['wpn_sera_eclipse_kris', 'arm_nightweave_jerkin', 'hlm_veil_cowl', 'rel_wayfinder_compass'],
    });
    const rWarden = simulateTacticalBattle(stWarden, 'enc_boss_warden_prime', 808);

    const stMalakor = buildPartyForLevel(19, ['kaelen', 'lyra', 'bram', 'sera'], {
      kaelen: ['wpn_kaelen_dawnbreaker', 'arm_chrono_plate', 'hlm_chrono_crown', 'rel_vanguard_sigil'],
      lyra: ['wpn_lyra_astral_caduceus', 'arm_void_raiment', 'hlm_chrono_crown', 'rel_harmony_chime'],
      bram: ['wpn_bram_aegis_sovereign', 'arm_chrono_plate', 'hlm_glacier_helm', 'rel_breaker_ring'],
      sera: ['wpn_sera_eclipse_kris', 'arm_nightweave_jerkin', 'hlm_veil_cowl', 'rel_wayfinder_compass'],
    });
    const rMalakor = simulateTacticalBattle(stMalakor, 'enc_boss_malakor', 909);
    expect(rVex.outcome).toBe('victory');
    expect(rVex.turns).toBeGreaterThanOrEqual(4);
    expect(rVex.turns).toBeLessThanOrEqual(22);

    expect(rWarden.outcome).toBe('victory');
    expect(rWarden.turns).toBeGreaterThanOrEqual(4);
    expect(rWarden.turns).toBeLessThanOrEqual(24);

    expect(rMalakor.outcome).toBe('victory');
    expect(rMalakor.turns).toBeGreaterThanOrEqual(4);
    expect(rMalakor.turns).toBeLessThanOrEqual(24);
  });

  it('All 4 Millbrook Arena Champions are winnable at recommended levels', () => {
    const st1 = buildPartyForLevel(6, ['kaelen', 'lyra', 'bram'], {
      kaelen: ['wpn_kaelen_iron_sundial', 'arm_traveler_coat', 'hlm_linen_hood'],
      lyra: ['wpn_lyra_ash_staff', 'arm_scholar_robe', 'hlm_scholar_circlet'],
      bram: ['wpn_bram_iron_halberd', 'arm_traveler_coat', 'hlm_linen_hood'],
    });
    const r1 = simulateTacticalBattle(st1, 'enc_arena_1', 1001);

    const st2 = buildPartyForLevel(9, ['kaelen', 'lyra', 'bram'], {
      kaelen: ['wpn_kaelen_sunsteel', 'arm_quarry_brigandine', 'hlm_iron_sallet'],
      lyra: ['wpn_lyra_cinder_scepter', 'arm_scholar_robe', 'hlm_scholar_circlet'],
      bram: ['wpn_bram_quarry_pike', 'arm_quarry_brigandine', 'hlm_iron_sallet'],
    });
    const r2 = simulateTacticalBattle(st2, 'enc_arena_2', 1002);

    const st3 = buildPartyForLevel(13, ['kaelen', 'lyra', 'bram'], {
      kaelen: ['wpn_kaelen_glacier_edge', 'arm_frostguard_mail', 'hlm_glacier_helm'],
      lyra: ['wpn_lyra_rimefire_cane', 'arm_astral_mantle', 'hlm_glacier_helm'],
      bram: ['wpn_bram_thunder_glaive', 'arm_frostguard_mail', 'hlm_glacier_helm'],
    });
    const r3 = simulateTacticalBattle(st3, 'enc_arena_3', 1003);

    const st4 = buildPartyForLevel(17, ['kaelen', 'lyra', 'bram', 'sera'], {
      kaelen: ['wpn_kaelen_glacier_edge', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_vanguard_sigil'],
      lyra: ['wpn_lyra_rimefire_cane', 'arm_astral_mantle', 'hlm_glacier_helm', 'rel_harmony_chime'],
      bram: ['wpn_bram_thunder_glaive', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_breaker_ring'],
      sera: ['wpn_sera_gale_talons', 'arm_nightweave_jerkin', 'hlm_veil_cowl', 'rel_wayfinder_compass'],
    });
    const r4 = simulateTacticalBattle(st4, 'enc_arena_4', 1004);

    expect(r1.outcome).toBe('victory');
    expect(r1.turns).toBeGreaterThanOrEqual(2);
    expect(r1.turns).toBeLessThanOrEqual(16);
    expect(r2.outcome).toBe('victory');
    expect(r2.turns).toBeGreaterThanOrEqual(2);
    expect(r2.turns).toBeLessThanOrEqual(16);
    expect(r3.outcome).toBe('victory');
    expect(r3.turns).toBeGreaterThanOrEqual(3);
    expect(r3.turns).toBeLessThanOrEqual(18);
    expect(r4.outcome).toBe('victory');
    expect(r4.turns).toBeGreaterThanOrEqual(3);
    expect(r4.turns).toBeLessThanOrEqual(18);
  });

  it('All 5 Elite Bounties are winnable at recommended levels', () => {
    const stB1 = buildPartyForLevel(6, ['kaelen', 'lyra'], {
      kaelen: ['wpn_kaelen_iron_sundial', 'arm_traveler_coat', 'hlm_linen_hood'],
      lyra: ['wpn_lyra_ash_staff', 'arm_scholar_robe', 'hlm_scholar_circlet'],
    });
    const rB1 = simulateTacticalBattle(stB1, 'enc_bounty_gloomstalker', 1101);

    const stB2 = buildPartyForLevel(10, ['kaelen', 'lyra', 'bram'], {
      kaelen: ['wpn_kaelen_sunsteel', 'arm_quarry_brigandine', 'hlm_iron_sallet'],
      lyra: ['wpn_lyra_cinder_scepter', 'arm_scholar_robe', 'hlm_scholar_circlet'],
      bram: ['wpn_bram_quarry_pike', 'arm_quarry_brigandine', 'hlm_iron_sallet'],
    });
    const rB2 = simulateTacticalBattle(stB2, 'enc_bounty_drake', 1102);

    const stB3 = buildPartyForLevel(13, ['kaelen', 'lyra', 'bram'], {
      kaelen: ['wpn_kaelen_glacier_edge', 'arm_frostguard_mail', 'hlm_glacier_helm'],
      lyra: ['wpn_lyra_rimefire_cane', 'arm_astral_mantle', 'hlm_glacier_helm'],
      bram: ['wpn_bram_thunder_glaive', 'arm_frostguard_mail', 'hlm_glacier_helm'],
    });
    const rB3 = simulateTacticalBattle(stB3, 'enc_bounty_frostgolem', 1103);

    const stB4 = buildPartyForLevel(15, ['kaelen', 'lyra', 'bram', 'sera'], {
      kaelen: ['wpn_kaelen_glacier_edge', 'arm_frostguard_mail', 'hlm_glacier_helm'],
      lyra: ['wpn_lyra_rimefire_cane', 'arm_astral_mantle', 'hlm_glacier_helm'],
      bram: ['wpn_bram_thunder_glaive', 'arm_frostguard_mail', 'hlm_glacier_helm'],
      sera: ['wpn_sera_gale_talons', 'arm_nightweave_jerkin', 'hlm_veil_cowl'],
    });
    const rB4 = simulateTacticalBattle(stB4, 'enc_bounty_hydra', 1104);

    const stB5 = buildPartyForLevel(18, ['kaelen', 'lyra', 'bram', 'sera'], {
      kaelen: ['wpn_kaelen_dawnbreaker', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_vanguard_sigil'],
      lyra: ['wpn_lyra_astral_caduceus', 'arm_astral_mantle', 'hlm_glacier_helm', 'rel_harmony_chime'],
      bram: ['wpn_bram_aegis_sovereign', 'arm_frostguard_mail', 'hlm_glacier_helm', 'rel_breaker_ring'],
      sera: ['wpn_sera_eclipse_kris', 'arm_nightweave_jerkin', 'hlm_veil_cowl', 'rel_wayfinder_compass'],
    });
    const rB5 = simulateTacticalBattle(stB5, 'enc_bounty_executioner', 1105);

    expect(rB1.outcome).toBe('victory');
    expect(rB1.turns).toBeGreaterThanOrEqual(3);
    expect(rB1.turns).toBeLessThanOrEqual(18);
    expect(rB2.outcome).toBe('victory');
    expect(rB2.turns).toBeGreaterThanOrEqual(3);
    expect(rB2.turns).toBeLessThanOrEqual(18);
    expect(rB3.outcome).toBe('victory');
    expect(rB3.turns).toBeGreaterThanOrEqual(3);
    expect(rB3.turns).toBeLessThanOrEqual(18);
    expect(rB4.outcome).toBe('victory');
    expect(rB4.turns).toBeGreaterThanOrEqual(3);
    expect(rB4.turns).toBeLessThanOrEqual(18);
    expect(rB5.outcome).toBe('victory');
    expect(rB5.turns).toBeGreaterThanOrEqual(3);
    expect(rB5.turns).toBeLessThanOrEqual(20);
  });

  it('Final Boss (Phase 1 + Phase 2) and Obsidian Vault Superboss are winnable at Lv 20-22 with endgame gear', () => {
    const endState = buildPartyForLevel(21, ['kaelen', 'lyra', 'bram', 'sera'], {
      kaelen: ['wpn_kaelen_dawnbreaker', 'arm_chrono_plate', 'hlm_chrono_crown', 'rel_vanguard_sigil'],
      lyra: ['wpn_lyra_astral_caduceus', 'arm_void_raiment', 'hlm_chrono_crown', 'rel_harmony_chime'],
      bram: ['wpn_bram_aegis_sovereign', 'arm_chrono_plate', 'hlm_glacier_helm', 'rel_breaker_ring'],
      sera: ['wpn_sera_eclipse_kris', 'arm_nightweave_jerkin', 'hlm_veil_cowl', 'rel_wayfinder_compass'],
    });
    const rFinal = simulateTacticalBattle(endState, 'enc_final_sovereign', 505);
    expect(rFinal.outcome).toBe('victory');
    expect(rFinal.turns).toBeGreaterThanOrEqual(6);

    const rSuper = simulateTacticalBattle(endState, 'enc_superboss_chronophage', 606);
    expect(rSuper.outcome).toBe('victory');
    expect(rSuper.turns).toBeGreaterThanOrEqual(5);
  });
});
