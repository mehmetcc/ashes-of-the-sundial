import { MapDef } from '../../types/world';
import { MapBuilder } from './mapBuilder';

export function buildAct2Maps(): Record<string, MapDef> {
  // 4. MILLBROOK CROSSING (44x30) — Act 2 Hub Town + Arena + Guild + Tinkerer
  const millbrook = new MapBuilder(44, 30, 'grass')
    .border('tree')
    .fillRect(1, 13, 42, 3, 'water') // Millbrook River cutting East-West
    .fillRect(19, 13, 4, 3, 'bridge')
    .fillRect(10, 16, 22, 10, 'cobble')
    .drawPath([[20, 29], [20, 16]], 'cobble', 2) // South from Whispering Meadows
    .drawPath([[20, 13], [20, 1]], 'dirt', 2) // North to Frostveil Pass
    .drawPath([[23, 20], [42, 20]], 'dirt', 2) // East to Cinderfall Quarry
    // Town Buildings
    .placeBuilding(5, 18, 7, 5, 'roof_blue', 3) // Guild & Inn
    .placeBuilding(30, 4, 8, 6, 'roof_red', 3) // Arena Hall
    .placeBuilding(7, 4, 7, 5, 'roof_slate', 3) // Tinkerer Workshop
    // Open portals
    .fillRect(19, 28, 3, 2, 'cobble') // South
    .fillRect(42, 19, 2, 3, 'dirt') // East
    .fillRect(19, 0, 3, 2, 'dirt') // North
    // Props
    .addProp({ x: 14, y: 17, kind: 'lamp' })
    .addProp({ x: 28, y: 17, kind: 'lamp' })
    .addProp({ x: 19, y: 11, kind: 'sign', label: 'North: Frostveil Pass | East: Cinderfall Quarry | South: Whispering Meadows' })
    .addProp({ x: 34, y: 11, kind: 'banner' })
    .addProp({ x: 10, y: 10, kind: 'anvil' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_millbrook', x: 24, y: 18, name: 'Millbrook Market Waystone', regionLabel: 'Millbrook Crossing' })
    .addCampfire({ id: 'camp_millbrook', x: 9, y: 24, label: 'Guild Hearth & Rest', banterDialogueId: 'banter_millbrook' })
    // NPCs
    .addNpc({
      id: 'npc_bram_join',
      name: 'Bram Ironhollow',
      role: 'Millbrook Bulwark',
      x: 18,
      y: 19,
      dir: 'down',
      spriteColor: '#62c5f2',
      cloakColor: '#2d4a66',
      hairColor: '#4f3a2e',
      dialogueId: 'dlg_bram_join',
      hideFlag: 'bram_joined',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_talia_caravan',
      name: 'Quartermaster Talia',
      role: 'Caravan Merchant',
      x: 27,
      y: 21,
      dir: 'left',
      spriteColor: '#c98a4b',
      cloakColor: '#634329',
      hairColor: '#2e221e',
      dialogueId: 'dlg_talia_shop',
    })
    .addNpc({
      id: 'npc_tinkerer_orin',
      name: 'Tinkerer Orin',
      role: 'Clockwork Specialist',
      x: 10,
      y: 9,
      dir: 'down',
      spriteColor: '#e6b85c',
      cloakColor: '#4a4134',
      hairColor: '#d9dfe8',
      dialogueId: 'dlg_orin_tinkerer',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_arena_master',
      name: 'Arena Master Darius',
      role: 'Combat Pit Host',
      x: 34,
      y: 10,
      dir: 'down',
      spriteColor: '#a84432',
      cloakColor: '#521e18',
      hairColor: '#362722',
      dialogueId: 'dlg_sq_arena_trials',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_guild_warden',
      name: 'Guild Clerk Vera',
      role: 'Bounties & Manifests',
      x: 8,
      y: 23,
      dir: 'right',
      spriteColor: '#6580a6',
      cloakColor: '#2d3b54',
      hairColor: '#8c4b39',
      dialogueId: 'dlg_guild_clerk_vera',
      questMarker: true,
    })
    // Witnesses for Stolen Manifests Detective Quest
    .addNpc({
      id: 'npc_dockhand_corin',
      name: 'Dockhand Corin',
      role: 'Bridge Porter',
      x: 17,
      y: 16,
      dir: 'up',
      spriteColor: '#809173',
      cloakColor: '#4a573e',
      hairColor: '#594230',
      dialogueId: 'dlg_manifest_witness_1',
    })
    .addNpc({
      id: 'npc_stablehand_pippa',
      name: 'Stablehand Pippa',
      role: 'Caravan Ostler',
      x: 29,
      y: 23,
      dir: 'left',
      spriteColor: '#b57b65',
      cloakColor: '#593d32',
      hairColor: '#a66037',
      dialogueId: 'dlg_manifest_witness_2',
    })
    .addNpc({
      id: 'npc_scholar_aldous',
      name: 'Archivist Aldous',
      role: 'Ruins Specialist',
      x: 14,
      y: 9,
      dir: 'down',
      spriteColor: '#8d73b8',
      cloakColor: '#3d2f5c',
      hairColor: '#e0e3eb',
      dialogueId: 'dlg_sq_first_warden_turnin',
      questMarker: true,
    })
    // Chime II & Chest
    .addPuzzle({
      id: 'puz_chime_millbrook',
      x: 22,
      y: 14,
      kind: 'chime',
      label: 'Chrono-Chime II: River Mill Waltz',
      flagToSet: 'chime_2_found',
      unlockMessage: 'Recorded Chrono-Chime II: "River Mill Waltz"!',
    })
    .addChest({
      id: 'ch_millbrook_1',
      x: 3,
      y: 5,
      itemIds: [{ itemId: 'con_sun_tonic', qty: 2 }, { itemId: 'mat_storm_capacitor', qty: 2 }],
      gold: 160,
    })
    // Portals
    .addPortal({
      id: 'prt_millbrook_to_meadows',
      x: 19,
      y: 28,
      w: 3,
      h: 2,
      targetMapId: 'whispering_meadows',
      targetX: 20,
      targetY: 3,
      targetDir: 'down',
      label: 'Whispering Meadows',
    })
    .addPortal({
      id: 'prt_millbrook_to_quarry',
      x: 42,
      y: 19,
      w: 2,
      h: 3,
      targetMapId: 'cinderfall_quarry',
      targetX: 2,
      targetY: 16,
      targetDir: 'right',
      label: 'Cinderfall Quarry',
    })
    .addPortal({
      id: 'prt_millbrook_to_frostveil',
      x: 19,
      y: 0,
      w: 3,
      h: 2,
      targetMapId: 'frostveil_pass',
      targetX: 20,
      targetY: 27,
      targetDir: 'up',
      label: 'Frostveil Pass',
      requireFlag: 'boss_ignis_rex_defeated',
      lockedMessage: 'Avalanche gates to Frostveil Pass are sealed until the Cinderfall tremors subside.',
    })
    .build({
      id: 'millbrook_crossing',
      name: 'Millbrook Crossing',
      subtitle: 'River Trade Hub & Arena',
      act: 2,
      biome: 'town',
      musicTrack: 'town',
      worldMapPos: { x: 28, y: 52 },
      connectedMapIds: ['whispering_meadows', 'cinderfall_quarry', 'frostveil_pass'],
      recommendedLevel: 5,
      ambientParticles: 'fireflies',
      isSafeZone: true,
    });

  // 5. CINDERFALL QUARRY (44x32) — Volcanic Wilds + Trapped Miners + Bram Debt + Crucible Entrance
  const quarry = new MapBuilder(44, 32, 'dirt')
    .border('cliff')
    .fillRect(28, 3, 12, 7, 'lava')
    .fillRect(32, 3, 2, 7, 'bridge')
    .drawPath([[1, 16], [22, 16], [38, 16], [42, 16]], 'stone_floor', 2)
    .drawPath([[22, 16], [22, 26], [35, 26]], 'ash', 2)
    .drawPath([[22, 16], [22, 6], [10, 6]], 'dirt', 2)
    // Open portals
    .fillRect(0, 15, 2, 3, 'dirt')
    .fillRect(42, 15, 2, 3, 'stone_floor')
    // Props
    .addProp({ x: 6, y: 14, kind: 'sign', label: 'East: Crucible Depths | South: Deep Slag Pit' })
    .addProp({ x: 8, y: 18, kind: 'crate' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_quarry', x: 7, y: 15, name: 'Cinderfall Overlook Waystone', regionLabel: 'Cinderfall Quarry' })
    .addCampfire({ id: 'camp_quarry', x: 20, y: 14, label: 'Foreman Supply Camp', banterDialogueId: 'banter_quarry' })
    // NPCs
    .addNpc({
      id: 'npc_foreman_dren',
      name: 'Foreman Dren',
      role: 'Quarry Master & Shop',
      x: 12,
      y: 14,
      dir: 'down',
      spriteColor: '#d9783b',
      cloakColor: '#5c3421',
      hairColor: '#2e2522',
      dialogueId: 'dlg_foreman_dren',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_trapped_miner_1',
      name: 'Miner Halvar',
      role: 'Stranded Excavator',
      x: 34,
      y: 26,
      dir: 'left',
      spriteColor: '#9ca3af',
      cloakColor: '#4b5563',
      hairColor: '#6b4f3a',
      dialogueId: 'dlg_miner_halvar',
    })
    .addNpc({
      id: 'npc_trapped_miner_2',
      name: 'Miner Jora',
      role: 'Stranded Blaster',
      x: 9,
      y: 6,
      dir: 'right',
      spriteColor: '#9ca3af',
      cloakColor: '#4b5563',
      hairColor: '#a3483b',
      dialogueId: 'dlg_miner_jora',
    })
    // Gather Nodes
    .addGather({ id: 'gth_quarry_ore1', x: 16, y: 23, kind: 'ore', itemId: 'mat_iron_ore', qty: 3, label: 'Rich Iron Vein' })
    .addGather({ id: 'gth_quarry_ember', x: 26, y: 9, kind: 'crystal', itemId: 'mat_ember_core', qty: 2, label: 'Ember Crystal Seam' })
    .addGather({ id: 'gth_botanist_quarry', x: 38, y: 11, kind: 'herb', itemId: 'key_botanist_quarry', qty: 1, label: 'Ash-Crowned Fern' })
    // Vista & Bram Quest
    .addPuzzle({
      id: 'puz_vista_quarry',
      x: 33,
      y: 2,
      kind: 'vista',
      label: 'Cinderfall Rim Overlook',
      flagToSet: 'vista_2_quarry',
      unlockMessage: 'Surveyed Vista II: The glowing lava shelf of Cinderfall!',
    })
    .addPuzzle({
      id: 'puz_bram_memorial',
      x: 39,
      y: 28,
      kind: 'tablet',
      label: 'Collapsed Timber Bulkhead',
      flagToSet: 'bram_found_korr_tag',
      dialogueId: 'dlg_bram_memorial',
      unlockMessage: "You uncover Korr's Miner Tag beneath the charred bulkhead.",
    })
    // Chests
    .addChest({
      id: 'ch_quarry_1',
      x: 5,
      y: 26,
      itemIds: [{ itemId: 'wpn_bram_quarry_pike', qty: 1 }, { itemId: 'con_frost_bomb', qty: 2 }],
      gold: 200,
      isRare: true,
    })
    // Enemies
    .addEnemy({
      id: 'en_quarry_1',
      x: 16,
      y: 17,
      patrolRadius: 2,
      encounterId: 'enc_quarry_hounds',
      spriteArchetype: 'wolf',
      primaryColor: '#b84928',
      name: 'Slag Hound',
    })
    .addEnemy({
      id: 'en_quarry_2',
      x: 31,
      y: 16,
      patrolRadius: 2,
      encounterId: 'enc_quarry_cult',
      spriteArchetype: 'cultist',
      primaryColor: '#4c3e59',
      name: 'Ashen Garrison',
    })
    .addEnemy({
      id: 'en_quarry_3',
      x: 27,
      y: 25,
      patrolRadius: 2,
      encounterId: 'enc_quarry_hounds',
      spriteArchetype: 'wolf',
      primaryColor: '#b84928',
      name: 'Slag Hound',
    })
    .addEnemy({
      id: 'en_bounty_2',
      x: 33,
      y: 11,
      patrolRadius: 1,
      encounterId: 'enc_bounty_drake',
      spriteArchetype: 'hydra',
      primaryColor: '#a6341c',
      name: 'Bounty: Cinder Drake',
      isElite: true,
      appearFlag: 'bounty_board_accepted',
      hideFlag: 'bounty_2_done',
    })
    // Portals
    .addPortal({
      id: 'prt_quarry_to_millbrook',
      x: 0,
      y: 15,
      w: 2,
      h: 3,
      targetMapId: 'millbrook_crossing',
      targetX: 40,
      targetY: 20,
      targetDir: 'left',
      label: 'Millbrook Crossing',
    })
    .addPortal({
      id: 'prt_quarry_to_crucible',
      x: 42,
      y: 15,
      w: 2,
      h: 3,
      targetMapId: 'crucible_depths',
      targetX: 2,
      targetY: 15,
      targetDir: 'right',
      label: 'Crucible Depths',
    })
    .build({
      id: 'cinderfall_quarry',
      name: 'Cinderfall Quarry',
      subtitle: 'Smoldering Slag Ridges',
      act: 2,
      biome: 'quarry',
      musicTrack: 'overworld',
      worldMapPos: { x: 48, y: 56 },
      connectedMapIds: ['millbrook_crossing', 'crucible_depths'],
      recommendedLevel: 6,
      ambientParticles: 'embers',
    });

  // 6. CRUCIBLE DEPTHS (44x30) — Dungeon 2 + 2 Steam Valve Bridge/Gate Puzzles + Boss Ignis-Rex
  const crucible = new MapBuilder(44, 30, 'stone_floor')
    .border('wall')
    // Magma river splitting dungeon at x=25..28
    .fillRect(25, 1, 4, 28, 'lava')
    // Inner walls around valve wings
    .fillRect(14, 1, 2, 11, 'wall')
    .fillRect(14, 18, 2, 11, 'wall')
    // Open west entry
    .fillRect(0, 14, 2, 3, 'stone_floor')
    // Props
    .addProp({ x: 32, y: 6, kind: 'statue' })
    .addProp({ x: 32, y: 23, kind: 'statue' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_crucible', x: 5, y: 15, name: 'Crucible Forge Waystone', regionLabel: 'Crucible Depths' })
    .addCampfire({ id: 'camp_crucible', x: 22, y: 15, label: 'Cooling Duct Safe Camp', banterDialogueId: 'banter_crucible' })
    // 2 Steam Valves lowering iron bridge over magma river (x=25..28, y=14..16)
    .addPuzzle({
      id: 'puz_crucible_valve_1',
      x: 7,
      y: 5,
      kind: 'valve',
      label: 'North Steam Pressure Valve',
      flagToSet: 'crucible_valve_1',
      unlockMessage: 'You crank the North Valve! Molten pistons hiss as half the bridge locks.',
      unlocksTiles: [
        { x: 25, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 26, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 27, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 28, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 25, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 26, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 27, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 28, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 25, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 26, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 27, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 28, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
      ],
    })
    .addPuzzle({
      id: 'puz_crucible_valve_2',
      x: 7,
      y: 25,
      kind: 'valve',
      label: 'South Steam Pressure Valve',
      flagToSet: 'crucible_valve_2',
      unlockMessage: 'You release the South Valve! When both valves match, the Forge Bridge extends.',
      unlocksTiles: [
        { x: 25, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 26, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 27, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 28, y: 14, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 25, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 26, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 27, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 28, y: 15, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 25, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 26, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 27, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
        { x: 28, y: 16, newTile: 'bridge', requireAllFlags: ['crucible_valve_1', 'crucible_valve_2'] },
      ],
    })
    .addPuzzle({
      id: 'puz_chime_crucible',
      x: 20,
      y: 4,
      kind: 'chime',
      label: 'Chrono-Chime III: Anvil Cadence',
      flagToSet: 'chime_3_found',
      unlockMessage: 'Recorded Chrono-Chime III: "Anvil Cadence"!',
    })
    // Chests & Gather
    .addChest({
      id: 'ch_crucible_1',
      x: 21,
      y: 26,
      itemIds: [{ itemId: 'wpn_lyra_cinder_scepter', qty: 1 }, { itemId: 'con_frost_bomb', qty: 2 }],
      gold: 250,
      isRare: true,
    })
    .addGather({ id: 'gth_crucible_ember', x: 10, y: 20, kind: 'crystal', itemId: 'mat_ember_core', qty: 2, label: 'Crucible Core Vein' })
    // Enemies & Boss
    .addEnemy({
      id: 'en_crucible_1',
      x: 11,
      y: 9,
      patrolRadius: 2,
      encounterId: 'enc_crucible_fire',
      spriteArchetype: 'elemental',
      primaryColor: '#d94826',
      name: 'Furnace Elemental',
    })
    .addEnemy({
      id: 'en_crucible_2',
      x: 18,
      y: 16,
      patrolRadius: 2,
      encounterId: 'enc_crucible_pistons',
      spriteArchetype: 'construct',
      primaryColor: '#6b7585',
      name: 'Piston Automaton',
    })
    .addEnemy({
      id: 'en_boss_ignis_rex',
      x: 37,
      y: 15,
      patrolRadius: 0,
      encounterId: 'enc_boss_ignis_rex',
      spriteArchetype: 'golem',
      primaryColor: '#8f2614',
      name: 'Pyre-Forged Behemoth Ignis-Rex',
      isBoss: true,
      hideFlag: 'boss_ignis_rex_defeated',
      triggerDialogueId: 'dlg_boss_ignis_intro',
    })
    .addPortal({
      id: 'prt_crucible_to_quarry',
      x: 0,
      y: 14,
      w: 2,
      h: 3,
      targetMapId: 'cinderfall_quarry',
      targetX: 40,
      targetY: 16,
      targetDir: 'left',
      label: 'Cinderfall Quarry',
    })
    .build({
      id: 'crucible_depths',
      name: 'Crucible Depths',
      subtitle: 'Subterranean Forge of the Second Shard',
      act: 2,
      biome: 'crucible',
      musicTrack: 'dungeon',
      worldMapPos: { x: 66, y: 58 },
      connectedMapIds: ['cinderfall_quarry'],
      recommendedLevel: 9,
      ambientParticles: 'embers',
    });

  return {
    millbrook_crossing: millbrook,
    cinderfall_quarry: quarry,
    crucible_depths: crucible,
  };
}
