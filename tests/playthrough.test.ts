import { describe, expect, it } from 'vitest';
import { QUESTS } from '../src/data/quests';
import { applyDialogueEffects } from '../src/engine/dialogueEngine';
import { exportSaveJson, importSaveJson } from '../src/engine/saveSystem';
import { createNewGameState, craftRecipe } from '../src/engine/stateManager';
import { startQuest, syncAllQuests } from '../src/engine/questEngine';

describe('Full Main Story & Side Quest Playthrough Verification', () => {
  it('completes all 8 main story chapters and both ending paths cleanly', () => {
    let state = createNewGameState();

    // Chapter 1
    state = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'rowan_briefed' },
      { type: 'addHero', heroId: 'lyra' },
      { type: 'setFlag', flag: 'lyra_joined' },
    ]).state;
    state = syncAllQuests(state, { kind: 'talk_npc', targetId: 'npc_elder_rowan' }).state;
    state = syncAllQuests({ ...state, visitedMaps: [...state.visitedMaps, 'sunlit_ruins'] }, { kind: 'visit_map', targetId: 'sunlit_ruins' }).state;
    state = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'ruins_mirror_1' },
      { type: 'setFlag', flag: 'ruins_mirror_2' },
      { type: 'setFlag', flag: 'ruins_mirror_3' },
      { type: 'setFlag', flag: 'boss_sol_iv_defeated' },
      { type: 'setChapter', chapter: 2 },
      { type: 'startQuest', questId: 'mq_ch2_iron_caravan' },
    ]).state;
    expect(state.quests.mq_ch1_stopped_shadow.status).toBe('completed');

    // Chapter 2
    state = syncAllQuests({ ...state, visitedMaps: [...state.visitedMaps, 'millbrook_crossing', 'crucible_depths'] }).state;
    state = applyDialogueEffects(state, [
      { type: 'addHero', heroId: 'bram' },
      { type: 'setFlag', flag: 'bram_joined' },
      { type: 'setFlag', flag: 'crucible_valve_1' },
      { type: 'setFlag', flag: 'crucible_valve_2' },
      { type: 'setFlag', flag: 'boss_ignis_rex_defeated' },
      { type: 'setChapter', chapter: 3 },
      { type: 'startQuest', questId: 'mq_ch3_glacier_schism' },
    ]).state;
    expect(state.quests.mq_ch2_iron_caravan.status).toBe('completed');

    // Chapter 3
    state = syncAllQuests({ ...state, visitedMaps: [...state.visitedMaps, 'glacier_sanctum'] }).state;
    state = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'glacier_prism_w' },
      { type: 'setFlag', flag: 'glacier_prism_e' },
      { type: 'setFlag', flag: 'boss_vaelis_defeated' },
      { type: 'setChapter', chapter: 4 },
      { type: 'startQuest', questId: 'mq_ch4_tideworn_oaths' },
    ]).state;
    expect(state.quests.mq_ch3_glacier_schism.status).toBe('completed');

    // Chapter 4
    state = applyDialogueEffects(state, [
      { type: 'addHero', heroId: 'sera' },
      { type: 'setFlag', flag: 'sera_joined' },
      { type: 'setFlag', flag: 'catacomb_sluice_w' },
      { type: 'setFlag', flag: 'catacomb_sluice_e' },
      { type: 'setFlag', flag: 'boss_leviathan_defeated' },
      { type: 'setFlag', flag: 'act3_shards_complete' },
      { type: 'setChapter', chapter: 5 },
      { type: 'startQuest', questId: 'mq_ch5_ashen_anchorage' },
    ]).state;
    expect(state.quests.mq_ch4_tideworn_oaths.status).toBe('completed');
    expect(state.partyOrder).toEqual(['kaelen', 'lyra', 'bram', 'sera']);

    // Chapter 5
    state = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'wastes_anchor_1' },
      { type: 'setFlag', flag: 'wastes_anchor_2' },
      { type: 'setFlag', flag: 'wastes_anchor_3' },
      { type: 'setFlag', flag: 'boss_vex_defeated' },
      { type: 'setChapter', chapter: 6 },
      { type: 'startQuest', questId: 'mq_ch6_echoes_of_glass' },
    ]).state;
    expect(state.quests.mq_ch5_ashen_anchorage.status).toBe('completed');

    // Chapter 6 & 7
    state = syncAllQuests({ ...state, visitedMaps: [...state.visitedMaps, 'glass_spire'] }).state;
    state = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'boss_warden_prime_defeated' },
      { type: 'setChapter', chapter: 7 },
      { type: 'startQuest', questId: 'mq_ch7_high_archon' },
    ]).state;
    expect(state.quests.mq_ch6_echoes_of_glass.status).toBe('completed');

    state = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'boss_malakor_defeated' },
      { type: 'setChapter', chapter: 8 },
      { type: 'startQuest', questId: 'mq_ch8_ashes_of_the_sundial' },
    ]).state;
    expect(state.quests.mq_ch7_high_archon.status).toBe('completed');

    // Chapter 8 & Ending
    const endRes = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'final_boss_defeated' },
      { type: 'setFlag', flag: 'ending_chosen' },
      { type: 'triggerEnding', endingId: 'dawn_restored' },
    ]);
    state = endRes.state;
    expect(state.quests.mq_ch8_ashes_of_the_sundial.status).toBe('completed');
    expect(endRes.pendingEnding).toBe('dawn_restored');

    // Alternate ending check
    const alt = applyDialogueEffects(state, [{ type: 'triggerEnding', endingId: 'unbound_horizon' }]);
    expect(alt.pendingEnding).toBe('unbound_horizon');

    // Save/Load JSON roundtrip
    const raw = exportSaveJson(state);
    const restored = importSaveJson(raw);
    expect(restored?.chapter).toBe(8);
    expect(restored?.partyOrder.length).toBe(4);
    expect(restored?.quests.mq_ch8_ashes_of_the_sundial.status).toBe('completed');
  });

  it('starts and completes all 22 side quests and tests legendary crafting', () => {
    let state = createNewGameState();
    const sideQuestIds = Object.values(QUESTS)
      .filter((q) => q.category !== 'main')
      .map((q) => q.id);
    expect(sideQuestIds.length).toBe(22);

    for (const qId of sideQuestIds) {
      state = startQuest(state, qId);
    }

    // Provide all side-quest flags and items
    state = applyDialogueEffects(state, [
      { type: 'setFlag', flag: 'found_yeast_spot' },
      { type: 'setFlag', flag: 'sq_frozen_yeast_done' },
      { type: 'setFlag', flag: 'garren_resolved' },
      { type: 'setFlag', flag: 'sq_orchard_shadows_done' },
      { type: 'setFlag', flag: 'warden_tablet_1' },
      { type: 'setFlag', flag: 'warden_tablet_2' },
      { type: 'setFlag', flag: 'warden_tablet_3' },
      { type: 'setFlag', flag: 'sq_first_warden_done' },
      { type: 'setFlag', flag: 'watch_repaired' },
      { type: 'setFlag', flag: 'sq_broken_pocketwatch_done' },
      { type: 'setFlag', flag: 'arena_1_done' },
      { type: 'setFlag', flag: 'arena_2_done' },
      { type: 'setFlag', flag: 'arena_3_done' },
      { type: 'setFlag', flag: 'arena_4_done' },
      { type: 'setFlag', flag: 'manifest_clue_1' },
      { type: 'setFlag', flag: 'manifest_clue_2' },
      { type: 'setFlag', flag: 'sq_stolen_manifests_done' },
      { type: 'setFlag', flag: 'miner_halvar_safe' },
      { type: 'setFlag', flag: 'miner_jora_safe' },
      { type: 'setFlag', flag: 'sq_lost_miners_done' },
      { type: 'setFlag', flag: 'ancient_forge_unlocked' },
      { type: 'setFlag', flag: 'sq_lyra_grimoire_done' },
      { type: 'setFlag', flag: 'abbey_bell_1' },
      { type: 'setFlag', flag: 'abbey_bell_2' },
      { type: 'setFlag', flag: 'abbey_bell_3' },
      { type: 'setFlag', flag: 'sq_silent_bell_done' },
      { type: 'setFlag', flag: 'sq_bram_debt_done' },
      { type: 'setFlag', flag: 'mire_lantern_1' },
      { type: 'setFlag', flag: 'mire_lantern_2' },
      { type: 'setFlag', flag: 'mire_lantern_3' },
      { type: 'setFlag', flag: 'mire_lantern_4' },
      { type: 'setFlag', flag: 'mire_lantern_5' },
      { type: 'setFlag', flag: 'sq_sunken_choir_done' },
      { type: 'setFlag', flag: 'sq_sera_heist_done' },
      { type: 'giveItem', itemId: 'key_botanist_meadow', qty: 1 },
      { type: 'giveItem', itemId: 'key_botanist_quarry', qty: 1 },
      { type: 'giveItem', itemId: 'key_botanist_frost', qty: 1 },
      { type: 'giveItem', itemId: 'key_botanist_mire', qty: 1 },
      { type: 'setFlag', flag: 'sq_temporal_botanist_done' },
      { type: 'setFlag', flag: 'bounty_1_done' },
      { type: 'setFlag', flag: 'bounty_2_done' },
      { type: 'setFlag', flag: 'bounty_3_done' },
      { type: 'setFlag', flag: 'bounty_4_done' },
      { type: 'setFlag', flag: 'bounty_5_done' },
      { type: 'setFlag', flag: 'sq_ashen_bounties_done' },
      { type: 'setFlag', flag: 'vista_1_meadows' },
      { type: 'setFlag', flag: 'vista_2_quarry' },
      { type: 'setFlag', flag: 'vista_3_frostveil' },
      { type: 'setFlag', flag: 'vista_4_mire' },
      { type: 'setFlag', flag: 'vista_5_wastes' },
      { type: 'setFlag', flag: 'vista_6_spire' },
      { type: 'setFlag', flag: 'sq_cartographer_done' },
      { type: 'setFlag', flag: 'sq_voices_static_done' },
      { type: 'setFlag', flag: 'sq_kaelen_lineage_done' },
      { type: 'setFlag', flag: 'supply_road_cleared' },
      { type: 'setFlag', flag: 'sq_supply_line_done' },
      { type: 'setFlag', flag: 'riddle_1_solved' },
      { type: 'setFlag', flag: 'riddle_2_solved' },
      { type: 'setFlag', flag: 'riddle_3_solved' },
      { type: 'setFlag', flag: 'obsidian_key_owned' },
      { type: 'setFlag', flag: 'superboss_chronophage_defeated' },
      { type: 'setFlag', flag: 'chime_1_found' },
      { type: 'setFlag', flag: 'chime_2_found' },
      { type: 'setFlag', flag: 'chime_3_found' },
      { type: 'setFlag', flag: 'chime_4_found' },
      { type: 'setFlag', flag: 'chime_5_found' },
      { type: 'setFlag', flag: 'chime_6_found' },
      { type: 'setFlag', flag: 'sq_songs_vaeloria_done' },
    ]).state;

    for (const qId of sideQuestIds) {
      expect(state.quests[qId].status, `Side quest ${qId} should be completed`).toBe('completed');
    }

    // Legendary crafting check
    state = applyDialogueEffects(state, [
      { type: 'giveGold', amount: 1500 },
      { type: 'giveItem', itemId: 'mat_star_iron', qty: 2 },
      { type: 'giveItem', itemId: 'mat_ember_core', qty: 2 },
      { type: 'giveItem', itemId: 'mat_frost_shard', qty: 2 },
    ]).state;
    const crafted = craftRecipe(state, 'rec_dawnbreaker');
    expect(crafted.inventory.some((i) => i.itemId === 'wpn_kaelen_dawnbreaker')).toBe(true);
  });
});
