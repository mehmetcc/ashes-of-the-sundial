import { MapDef } from '../../types/world';
import { MapBuilder } from './mapBuilder';

export function buildAct3Maps(): Record<string, MapDef> {
  // 7. FROSTVEIL PASS (44x32) — Alpine Trail + Abbey Bell Puzzle + Glacier Entrance + West Road to Mire
  const frostveil = new MapBuilder(44, 32, 'snow')
    .border('pine')
    .drawPath([[20, 30], [20, 16], [20, 2]], 'dirt', 2)
    .drawPath([[20, 16], [2, 16]], 'dirt', 2) // West to Drowned Mire
    .drawPath([[20, 16], [34, 16], [34, 8]], 'cobble', 2) // Abbey courtyard
    .placeBuilding(28, 3, 9, 5, 'roof_slate', 4) // Frostveil Abbey
    .fillRect(8, 20, 6, 4, 'ice')
    // Open portals
    .fillRect(19, 30, 3, 2, 'dirt') // South -> Millbrook
    .fillRect(19, 0, 3, 2, 'ice') // North -> Glacier Sanctum
    .fillRect(0, 15, 2, 3, 'dirt') // West -> Drowned Mire
    // Props
    .addProp({ x: 23, y: 14, kind: 'sign', label: 'North: Glacier Sanctum | West: Drowned Mire | East: Frostveil Abbey' })
    .addProp({ x: 30, y: 9, kind: 'lamp' })
    .addProp({ x: 35, y: 9, kind: 'lamp' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_frostveil', x: 23, y: 20, name: 'Frostveil Abbey Waystone', regionLabel: 'Frostveil Pass' })
    .addCampfire({ id: 'camp_frostveil', x: 17, y: 19, label: 'Alpine Brazier Camp', banterDialogueId: 'banter_frostveil' })
    // NPCs
    .addNpc({
      id: 'npc_abbot_celeste',
      name: 'Abbot Celeste',
      role: 'Abbey Caretaker',
      x: 32,
      y: 9,
      dir: 'down',
      spriteColor: '#8cb3d9',
      cloakColor: '#374c69',
      hairColor: '#e5e7eb',
      dialogueId: 'dlg_sq_silent_bell',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_abbey_archivist',
      name: 'Sister Mireille',
      role: 'Confiscated Vault Keeper',
      x: 36,
      y: 11,
      dir: 'left',
      spriteColor: '#eb6b40',
      cloakColor: '#4c3863',
      hairColor: '#d1b588',
      dialogueId: 'dlg_sq_lyra_grimoire',
      questMarker: true,
    })
    // Silent Bell Puzzle (3 resonant bells)
    .addPuzzle({
      id: 'puz_bell_1',
      x: 27,
      y: 12,
      kind: 'bell',
      label: 'First Abbey Bell (Dawn)',
      flagToSet: 'abbey_bell_1',
      unlockMessage: 'The Dawn Bell rings clear across the snowfield.',
    })
    .addPuzzle({
      id: 'puz_bell_2',
      x: 38,
      y: 12,
      kind: 'bell',
      label: 'Second Abbey Bell (Noon)',
      flagToSet: 'abbey_bell_2',
      unlockMessage: 'The Noon Bell answers in bright brass harmony!',
    })
    .addPuzzle({
      id: 'puz_bell_3',
      x: 33,
      y: 14,
      kind: 'bell',
      label: 'Third Abbey Bell (Dusk)',
      flagToSet: 'abbey_bell_3',
      unlockMessage: 'The Dusk Bell resonates—Frostveil Abbey’s chime sequence is complete!',
    })
    .addPuzzle({
      id: 'puz_vista_frost',
      x: 6,
      y: 5,
      kind: 'vista',
      label: 'Glacier Crest Overlook',
      flagToSet: 'vista_3_frostveil',
      unlockMessage: 'Surveyed Vista III: Snow-swept spires of Frostveil Pass!',
    })
    // Gather & Chest
    .addGather({ id: 'gth_frost_shard', x: 10, y: 9, kind: 'crystal', itemId: 'mat_frost_shard', qty: 2, label: 'Glacier Crystal Cluster' })
    .addGather({ id: 'gth_botanist_frost', x: 39, y: 24, kind: 'herb', itemId: 'key_botanist_frost', qty: 1, label: 'Rime-Orchid' })
    .addChest({
      id: 'ch_frostveil_1',
      x: 40,
      y: 5,
      itemIds: [{ itemId: 'arm_frostguard_mail', qty: 1 }, { itemId: 'con_elixir_dawn', qty: 1 }],
      gold: 280,
      isRare: true,
    })
    // Enemies
    .addEnemy({
      id: 'en_frost_1',
      x: 14,
      y: 24,
      patrolRadius: 2,
      encounterId: 'enc_frost_pack',
      spriteArchetype: 'wolf',
      primaryColor: '#6d99b8',
      name: 'Rime-Pelt Stalker',
    })
    .addEnemy({
      id: 'en_frost_2',
      x: 24,
      y: 10,
      patrolRadius: 2,
      encounterId: 'enc_frost_abbey',
      spriteArchetype: 'cultist',
      primaryColor: '#365878',
      name: 'Order Cryo-Cleric',
    })
    .addEnemy({
      id: 'en_bounty_3',
      x: 7,
      y: 26,
      patrolRadius: 1,
      encounterId: 'enc_bounty_frostgolem',
      spriteArchetype: 'golem',
      primaryColor: '#4c7591',
      name: 'Bounty: Frostbite Colossus',
      isElite: true,
      appearFlag: 'bounty_board_accepted',
      hideFlag: 'bounty_3_done',
    })
    // Portals
    .addPortal({
      id: 'prt_frostveil_to_millbrook',
      x: 19,
      y: 30,
      w: 3,
      h: 2,
      targetMapId: 'millbrook_crossing',
      targetX: 20,
      targetY: 3,
      targetDir: 'down',
      label: 'Millbrook Crossing',
    })
    .addPortal({
      id: 'prt_frostveil_to_glacier',
      x: 19,
      y: 0,
      w: 3,
      h: 2,
      targetMapId: 'glacier_sanctum',
      targetX: 20,
      targetY: 27,
      targetDir: 'up',
      label: 'Glacier Sanctum',
    })
    .addPortal({
      id: 'prt_frostveil_to_mire',
      x: 0,
      y: 15,
      w: 2,
      h: 3,
      targetMapId: 'drowned_mire',
      targetX: 40,
      targetY: 16,
      targetDir: 'left',
      label: 'Drowned Mire',
    })
    .build({
      id: 'frostveil_pass',
      name: 'Frostveil Pass',
      subtitle: 'Frozen Abbey & High Trail',
      act: 3,
      biome: 'alpine',
      musicTrack: 'overworld',
      worldMapPos: { x: 26, y: 32 },
      connectedMapIds: ['millbrook_crossing', 'glacier_sanctum', 'drowned_mire'],
      recommendedLevel: 11,
      ambientParticles: 'snow',
    });

  // 8. GLACIER SANCTUM (42x30) — Dungeon 3 + Ice Prism Alignment + Boss Vaelis
  const glacier = new MapBuilder(42, 30, 'ice')
    .border('cliff')
    .fillRect(18, 2, 6, 26, 'crystal_floor')
    .fillRect(1, 11, 40, 2, 'wall')
    .fillRect(19, 11, 4, 2, 'locked_door') // Prism Seal Gate
    // South exit
    .fillRect(19, 28, 3, 2, 'ice')
    // Props
    .addProp({ x: 17, y: 15, kind: 'crystal_pillar' })
    .addProp({ x: 24, y: 15, kind: 'crystal_pillar' })
    .addProp({ x: 17, y: 6, kind: 'crystal_pillar' })
    .addProp({ x: 24, y: 6, kind: 'crystal_pillar' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_glacier', x: 16, y: 24, name: 'Glacier Threshold Waystone', regionLabel: 'Glacier Sanctum' })
    .addCampfire({ id: 'camp_glacier', x: 25, y: 14, label: 'Sanctum Sheltered Flame', banterDialogueId: 'banter_glacier' })
    // 2 Ice-Prism Alignment Puzzles opening the Prism Seal Gate (x=19..22, y=11..12)
    .addPuzzle({
      id: 'puz_glacier_prism_w',
      x: 6,
      y: 20,
      kind: 'prism',
      label: 'West Refraction Prism',
      flagToSet: 'glacier_prism_w',
      unlockMessage: 'The West Prism refracts silver light onto the Sanctum Gate.',
      unlocksTiles: [
        { x: 19, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 20, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 21, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 22, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 19, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 20, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 21, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 22, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
      ],
    })
    .addPuzzle({
      id: 'puz_glacier_prism_e',
      x: 35,
      y: 20,
      kind: 'prism',
      label: 'East Refraction Prism',
      flagToSet: 'glacier_prism_e',
      unlockMessage: 'The East Prism aligns! When both beams meet, the Prism Seal Gate dissolves.',
      unlocksTiles: [
        { x: 19, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 20, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 21, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 22, y: 11, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 19, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 20, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 21, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
        { x: 22, y: 12, newTile: 'open_door', requireAllFlags: ['glacier_prism_w', 'glacier_prism_e'] },
      ],
    })
    .addPuzzle({
      id: 'puz_riddle_glacier',
      x: 35,
      y: 5,
      kind: 'sundial_riddle',
      label: 'Second Sundial Riddle Pedestal',
      flagToSet: 'riddle_2_solved',
      dialogueId: 'dlg_riddle_2',
      unlockMessage: 'You inscribed the Zenith Answer on the Second Sundial Riddle.',
    })
    .addPuzzle({
      id: 'puz_chime_glacier',
      x: 6,
      y: 5,
      kind: 'chime',
      label: 'Chrono-Chime IV: Winter Glass',
      flagToSet: 'chime_4_found',
      unlockMessage: 'Recorded Chrono-Chime IV: "Winter Glass"!',
    })
    .addChest({
      id: 'ch_glacier_1',
      x: 11,
      y: 16,
      itemIds: [{ itemId: 'wpn_kaelen_glacier_edge', qty: 1 }, { itemId: 'con_astral_phial', qty: 2 }],
      gold: 350,
      isRare: true,
    })
    .addEnemy({
      id: 'en_glacier_1',
      x: 10,
      y: 22,
      patrolRadius: 2,
      encounterId: 'enc_glacier_knights',
      spriteArchetype: 'knight',
      primaryColor: '#4c80a6',
      name: 'Prism Halberdier',
    })
    .addEnemy({
      id: 'en_glacier_2',
      x: 31,
      y: 22,
      patrolRadius: 2,
      encounterId: 'enc_glacier_knights',
      spriteArchetype: 'knight',
      primaryColor: '#4c80a6',
      name: 'Prism Halberdier',
    })
    .addEnemy({
      id: 'en_boss_vaelis',
      x: 21,
      y: 6,
      patrolRadius: 0,
      encounterId: 'enc_boss_vaelis',
      spriteArchetype: 'archon',
      primaryColor: '#2d4b6e',
      name: 'Arch-Inquisitor Vaelis',
      isBoss: true,
      hideFlag: 'boss_vaelis_defeated',
      triggerDialogueId: 'dlg_boss_vaelis_intro',
    })
    .addPortal({
      id: 'prt_glacier_to_frostveil',
      x: 19,
      y: 28,
      w: 3,
      h: 2,
      targetMapId: 'frostveil_pass',
      targetX: 20,
      targetY: 3,
      targetDir: 'down',
      label: 'Frostveil Pass',
    })
    .build({
      id: 'glacier_sanctum',
      name: 'Glacier Sanctum',
      subtitle: 'Frozen Vault of the Third Shard',
      act: 3,
      biome: 'glacier',
      musicTrack: 'dungeon',
      worldMapPos: { x: 26, y: 14 },
      connectedMapIds: ['frostveil_pass'],
      recommendedLevel: 12,
      ambientParticles: 'snow',
    });

  // 9. DROWNED MIRE (44x32) — Midnight Marsh + 5 Lantern Sequence + Smuggler Haven + Catacombs & Wastes Links
  const mire = new MapBuilder(44, 32, 'swamp')
    .border('dead_tree')
    // Water channels & wooden bridges
    .fillRect(14, 2, 3, 28, 'water')
    .fillRect(14, 15, 3, 3, 'bridge')
    .fillRect(28, 2, 3, 28, 'water')
    .fillRect(28, 15, 3, 3, 'bridge')
    // Dry boardwalk paths
    .drawPath([[42, 16], [19, 16], [2, 16]], 'dirt', 2)
    .drawPath([[21, 16], [21, 2]], 'dirt', 2) // North -> Ashen Wastes
    .drawPath([[21, 16], [21, 29]], 'dirt', 2) // South -> Tideworn Catacombs
    // Smuggler platform
    .fillRect(32, 6, 8, 6, 'wood_floor')
    // Open portals
    .fillRect(42, 15, 2, 3, 'dirt') // East -> Frostveil Pass
    .fillRect(20, 30, 3, 2, 'stone_floor') // South -> Tideworn Catacombs
    .fillRect(20, 0, 3, 2, 'ash') // North -> Ashen Wastes
    // Props
    .addProp({ x: 33, y: 7, kind: 'crate' })
    .addProp({ x: 38, y: 7, kind: 'barrel' })
    .addProp({ x: 23, y: 14, kind: 'sign', label: 'North: Ashen Wastes | South: Tideworn Catacombs | East: Frostveil Pass' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_mire', x: 24, y: 18, name: 'Mire Lantern Waystone', regionLabel: 'Drowned Mire' })
    .addCampfire({ id: 'camp_mire', x: 35, y: 9, label: 'Smuggler Dry-Dock Camp', banterDialogueId: 'banter_mire' })
    // NPCs
    .addNpc({
      id: 'npc_sera_join',
      name: 'Sera Nightwind',
      role: 'Veil-Runner',
      x: 34,
      y: 10,
      dir: 'down',
      spriteColor: '#b48aff',
      cloakColor: '#3d2c59',
      hairColor: '#1f1b2e',
      dialogueId: 'dlg_sera_join',
      hideFlag: 'sera_joined',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_fence_pip',
      name: 'Fence Pip',
      role: 'Black-Market Peddler',
      x: 37,
      y: 9,
      dir: 'left',
      spriteColor: '#66a38d',
      cloakColor: '#2d473d',
      hairColor: '#362d26',
      dialogueId: 'dlg_mire_smuggler_shop',
    })
    .addNpc({
      id: 'npc_lantern_hermit',
      name: 'Sister Vela',
      role: 'Choir Keeper',
      x: 11,
      y: 13,
      dir: 'right',
      spriteColor: '#90a3b8',
      cloakColor: '#364152',
      hairColor: '#cbd5e1',
      dialogueId: 'dlg_sq_sunken_choir',
      questMarker: true,
    })
    // 5 Lanterns for Sunken Choir quest
    .addPuzzle({ id: 'puz_mire_l1', x: 6, y: 6, kind: 'lantern', label: 'Marsh Lantern I (North)', flagToSet: 'mire_lantern_1', unlockMessage: 'Lit Marsh Lantern I — blue flame rises.' })
    .addPuzzle({ id: 'puz_mire_l2', x: 10, y: 24, kind: 'lantern', label: 'Marsh Lantern II (West)', flagToSet: 'mire_lantern_2', unlockMessage: 'Lit Marsh Lantern II — a distant bell hums.' })
    .addPuzzle({ id: 'puz_mire_l3', x: 24, y: 6, kind: 'lantern', label: 'Marsh Lantern III (Center)', flagToSet: 'mire_lantern_3', unlockMessage: 'Lit Marsh Lantern III — mist withdraws from the reeds.' })
    .addPuzzle({ id: 'puz_mire_l4', x: 25, y: 25, kind: 'lantern', label: 'Marsh Lantern IV (South)', flagToSet: 'mire_lantern_4', unlockMessage: 'Lit Marsh Lantern IV — golden echoes stir.' })
    .addPuzzle({ id: 'puz_mire_l5', x: 5, y: 16, kind: 'lantern', label: 'Marsh Lantern V (Shrine)', flagToSet: 'mire_lantern_5', unlockMessage: 'Lit Marsh Lantern V — all five choir beacons shine!' })
    .addPuzzle({
      id: 'puz_vista_mire',
      x: 3,
      y: 3,
      kind: 'vista',
      label: 'Mire Causeway Overlook',
      flagToSet: 'vista_4_mire',
      unlockMessage: 'Surveyed Vista IV: Lantern reflections across the Drowned Mire!',
    })
    // Gather & Chest
    .addGather({ id: 'gth_mire_spore', x: 8, y: 20, kind: 'spore', itemId: 'mat_mire_spore', qty: 3, label: 'Luminous Bog Spores' })
    .addGather({ id: 'gth_botanist_mire', x: 4, y: 27, kind: 'herb', itemId: 'key_botanist_mire', qty: 1, label: 'Midnight Lotus' })
    .addChest({
      id: 'ch_mire_1',
      x: 38,
      y: 26,
      itemIds: [{ itemId: 'arm_nightweave_jerkin', qty: 1 }, { itemId: 'hlm_veil_cowl', qty: 1 }],
      gold: 310,
      isRare: true,
    })
    // Enemies
    .addEnemy({
      id: 'en_mire_1',
      x: 9,
      y: 16,
      patrolRadius: 2,
      encounterId: 'enc_mire_horrors',
      spriteArchetype: 'slime',
      primaryColor: '#3c5e4c',
      name: 'Bog Lantern Horror',
    })
    .addEnemy({
      id: 'en_mire_2',
      x: 24,
      y: 21,
      patrolRadius: 2,
      encounterId: 'enc_mire_horrors',
      spriteArchetype: 'slime',
      primaryColor: '#3c5e4c',
      name: 'Bog Lantern Horror',
    })
    .addEnemy({
      id: 'en_bounty_4',
      x: 7,
      y: 10,
      patrolRadius: 1,
      encounterId: 'enc_bounty_hydra',
      spriteArchetype: 'hydra',
      primaryColor: '#2d573e',
      name: 'Bounty: Mire-Crown Hydra',
      isElite: true,
      appearFlag: 'bounty_board_accepted',
      hideFlag: 'bounty_4_done',
    })
    // Portals
    .addPortal({
      id: 'prt_mire_to_frostveil',
      x: 42,
      y: 15,
      w: 2,
      h: 3,
      targetMapId: 'frostveil_pass',
      targetX: 3,
      targetY: 16,
      targetDir: 'right',
      label: 'Frostveil Pass',
    })
    .addPortal({
      id: 'prt_mire_to_catacombs',
      x: 20,
      y: 30,
      w: 3,
      h: 2,
      targetMapId: 'tideworn_catacombs',
      targetX: 21,
      targetY: 2,
      targetDir: 'down',
      label: 'Tideworn Catacombs',
    })
    .addPortal({
      id: 'prt_mire_to_wastes',
      x: 20,
      y: 0,
      w: 3,
      h: 2,
      targetMapId: 'ashen_wastes',
      targetX: 22,
      targetY: 31,
      targetDir: 'up',
      label: 'Ashen Wastes',
      requireFlag: 'act3_shards_complete',
      lockedMessage: 'The temporal storm ahead requires both northern and southern Act III Shards (Vaelis & Leviathan) before crossing.',
    })
    .build({
      id: 'drowned_mire',
      name: 'Drowned Mire',
      subtitle: 'Lantern Marsh & Smuggler Dock',
      act: 3,
      biome: 'mire',
      musicTrack: 'overworld',
      worldMapPos: { x: 10, y: 36 },
      connectedMapIds: ['frostveil_pass', 'tideworn_catacombs', 'ashen_wastes'],
      recommendedLevel: 13,
      ambientParticles: 'spores',
    });

  // 10. TIDEWORN CATACOMBS (42x30) — Dungeon 4 + Sluice Gate Switches + Sera Vault + Boss Leviathan
  const catacombs = new MapBuilder(42, 30, 'stone_floor')
    .border('wall')
    // Flooded central canal blocking Boss Chamber (y=17..19)
    .fillRect(1, 17, 40, 3, 'water')
    // Open North entry
    .fillRect(20, 0, 3, 2, 'stone_floor')
    // Props
    .addProp({ x: 16, y: 5, kind: 'statue' })
    .addProp({ x: 26, y: 5, kind: 'statue' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_catacombs', x: 24, y: 4, name: 'Catacombs Sluice Waystone', regionLabel: 'Tideworn Catacombs' })
    .addCampfire({ id: 'camp_catacombs', x: 18, y: 14, label: 'Dry Vault Camp', banterDialogueId: 'banter_catacombs' })
    // 2 Sluice Gate Valves draining flooded canal (x=19..23, y=17..19)
    .addPuzzle({
      id: 'puz_sluice_w',
      x: 6,
      y: 8,
      kind: 'sluice',
      label: 'West Sluice Wheel',
      flagToSet: 'catacomb_sluice_w',
      unlockMessage: 'You turn the West Sluice Wheel — water rushes out through bronze drains.',
      unlocksTiles: [
        { x: 19, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 20, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 21, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 22, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 19, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 20, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 21, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 22, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 19, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 20, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 21, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 22, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
      ],
    })
    .addPuzzle({
      id: 'puz_sluice_e',
      x: 35,
      y: 8,
      kind: 'sluice',
      label: 'East Sluice Wheel',
      flagToSet: 'catacomb_sluice_e',
      unlockMessage: 'You turn the East Sluice Wheel — when both wheels open, the causeway clears!',
      unlocksTiles: [
        { x: 19, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 20, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 21, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 22, y: 17, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 19, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 20, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 21, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 22, y: 18, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 19, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 20, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 21, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
        { x: 22, y: 19, newTile: 'bridge', requireAllFlags: ['catacomb_sluice_w', 'catacomb_sluice_e'] },
      ],
    })
    .addPuzzle({
      id: 'puz_sera_vault',
      x: 5,
      y: 25,
      kind: 'tablet',
      label: 'Sunken Order Safe',
      flagToSet: 'sera_vault_opened',
      dialogueId: 'dlg_sera_vault_loot',
      unlockMessage: 'Recovered the Shadow Ledger of Vaeloria from the sunken Order vault!',
    })
    .addPuzzle({
      id: 'puz_riddle_catacombs',
      x: 36,
      y: 25,
      kind: 'sundial_riddle',
      label: 'Third Sundial Riddle Pedestal',
      flagToSet: 'riddle_3_solved',
      dialogueId: 'dlg_riddle_3',
      unlockMessage: 'You inscribed the Midnight Answer on the Third Sundial Riddle.',
    })
    .addPuzzle({
      id: 'puz_chime_catacombs',
      x: 11,
      y: 4,
      kind: 'chime',
      label: 'Chrono-Chime V: Tideworn Hymn',
      flagToSet: 'chime_5_found',
      unlockMessage: 'Recorded Chrono-Chime V: "Tideworn Hymn"!',
    })
    // Chest & Gather
    .addChest({
      id: 'ch_catacombs_1',
      x: 36,
      y: 13,
      itemIds: [{ itemId: 'wpn_sera_gale_talons', qty: 1 }, { itemId: 'con_elixir_dawn', qty: 1 }],
      gold: 400,
      isRare: true,
    })
    // Enemies & Boss
    .addEnemy({
      id: 'en_cat_1',
      x: 12,
      y: 11,
      patrolRadius: 2,
      encounterId: 'enc_catacombs_wraiths',
      spriteArchetype: 'wraith',
      primaryColor: '#48486e',
      name: 'Bell-Wraith of Vaeloria',
    })
    .addEnemy({
      id: 'en_cat_2',
      x: 30,
      y: 11,
      patrolRadius: 2,
      encounterId: 'enc_catacombs_wraiths',
      spriteArchetype: 'wraith',
      primaryColor: '#48486e',
      name: 'Bell-Wraith of Vaeloria',
    })
    .addEnemy({
      id: 'en_boss_leviathan',
      x: 21,
      y: 25,
      patrolRadius: 0,
      encounterId: 'enc_boss_leviathan',
      spriteArchetype: 'hydra',
      primaryColor: '#285e6b',
      name: 'Leviathan of Stolen Hours',
      isBoss: true,
      hideFlag: 'boss_leviathan_defeated',
      triggerDialogueId: 'dlg_boss_leviathan_intro',
    })
    .addPortal({
      id: 'prt_catacombs_to_mire',
      x: 20,
      y: 0,
      w: 3,
      h: 2,
      targetMapId: 'drowned_mire',
      targetX: 21,
      targetY: 27,
      targetDir: 'up',
      label: 'Drowned Mire',
    })
    .build({
      id: 'tideworn_catacombs',
      name: 'Tideworn Catacombs',
      subtitle: 'Flooded Crypt of the Fourth Shard',
      act: 3,
      biome: 'catacombs',
      musicTrack: 'dungeon',
      worldMapPos: { x: 10, y: 58 },
      connectedMapIds: ['drowned_mire'],
      recommendedLevel: 14,
      ambientParticles: 'spores',
    });

  return {
    frostveil_pass: frostveil,
    glacier_sanctum: glacier,
    drowned_mire: mire,
    tideworn_catacombs: catacombs,
  };
}
