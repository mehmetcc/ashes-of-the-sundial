import { MapDef } from '../../types/world';
import { MapBuilder } from './mapBuilder';

export function buildAct4Maps(): Record<string, MapDef> {
  // 11. ASHEN WASTES (46x34) — War Camp + 3 Temporal Anchors + Defector + Obsidian Vault Entrance + Boss Vex
  const wastes = new MapBuilder(46, 34, 'ash')
    .border('cliff')
    .drawPath([[22, 32], [22, 17], [22, 2]], 'stone_floor', 2)
    .drawPath([[22, 17], [4, 17]], 'dirt', 2) // West -> Obsidian Vault
    .drawPath([[22, 17], [40, 17]], 'dirt', 2) // East -> Supply Road & Defector
    // Open portals
    .fillRect(21, 32, 3, 2, 'ash') // South -> Drowned Mire
    .fillRect(21, 0, 3, 2, 'crystal_floor') // North -> Glass Spire
    .fillRect(0, 16, 2, 3, 'stone_floor') // West -> Obsidian Vault
    // Props
    .addProp({ x: 24, y: 27, kind: 'sign', label: 'North: Glass Spire | West: Obsidian Vault | South: Drowned Mire' })
    .addProp({ x: 19, y: 24, kind: 'banner' })
    .addProp({ x: 25, y: 24, kind: 'banner' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_wastes', x: 25, y: 29, name: 'Ashen Outpost Waystone', regionLabel: 'Ashen Wastes' })
    .addCampfire({ id: 'camp_wastes', x: 18, y: 28, label: 'Resistance War Camp', banterDialogueId: 'banter_wastes' })
    // NPCs
    .addNpc({
      id: 'npc_master_hal',
      name: 'Master Merchant Hal',
      role: 'Resistance Quartermaster',
      x: 16,
      y: 26,
      dir: 'right',
      spriteColor: '#eab85c',
      cloakColor: '#593d24',
      hairColor: '#42352d',
      dialogueId: 'dlg_ashen_master_shop',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_order_defector',
      name: 'Ex-Inquisitor Krell',
      role: 'Order Defector',
      x: 41,
      y: 25,
      dir: 'left',
      spriteColor: '#9164b8',
      cloakColor: '#3e2d52',
      hairColor: '#262130',
      dialogueId: 'dlg_sq_voices_static',
      questMarker: true,
    })
    // 3 Temporal Anchors (Chapter 5 objective)
    .addPuzzle({
      id: 'puz_anchor_1',
      x: 8,
      y: 8,
      kind: 'anchor',
      label: 'West Temporal Anchor Pylon',
      flagToSet: 'wastes_anchor_1',
      unlockMessage: 'Disrupted West Temporal Anchor — static crackles in the ash sky!',
    })
    .addPuzzle({
      id: 'puz_anchor_2',
      x: 37,
      y: 8,
      kind: 'anchor',
      label: 'East Temporal Anchor Pylon',
      flagToSet: 'wastes_anchor_2',
      unlockMessage: 'Disrupted East Temporal Anchor — the Glass Spire barrier weakens!',
    })
    .addPuzzle({
      id: 'puz_anchor_3',
      x: 9,
      y: 25,
      kind: 'anchor',
      label: 'South Temporal Anchor Pylon',
      flagToSet: 'wastes_anchor_3',
      unlockMessage: 'Disrupted South Temporal Anchor — Commander Vex’s cordon is exposed!',
    })
    .addPuzzle({
      id: 'puz_vista_wastes',
      x: 40,
      y: 4,
      kind: 'vista',
      label: 'Ashen Ridge Overlook',
      flagToSet: 'vista_5_wastes',
      unlockMessage: 'Surveyed Vista V: The Glass Spire towering above the Ashen Wastes!',
    })
    .addPuzzle({
      id: 'puz_kaelen_shrine',
      x: 39,
      y: 29,
      kind: 'tablet',
      label: 'First Keeper Obelisk',
      flagToSet: 'kaelen_obelisk_visited',
      dialogueId: 'dlg_sq_kaelen_lineage',
      unlockMessage: 'The First Keeper Obelisk awakens Kaelen’s latent Chrono-Blade!',
    })
    // Gather & Chest
    .addGather({ id: 'gth_wastes_star', x: 5, y: 12, kind: 'ore', itemId: 'mat_star_iron', qty: 2, label: 'Star-Iron Meteor Vein' })
    .addGather({ id: 'gth_wastes_dust', x: 35, y: 12, kind: 'crystal', itemId: 'mat_astral_dust', qty: 2, label: 'Temporal Rift Dust' })
    .addChest({
      id: 'ch_wastes_1',
      x: 41,
      y: 12,
      itemIds: [{ itemId: 'wpn_bram_thunder_glaive', qty: 1 }, { itemId: 'con_chrono_nectar', qty: 1 }],
      gold: 500,
      isRare: true,
    })
    // Enemies & Boss Vex
    .addEnemy({
      id: 'en_wastes_1',
      x: 13,
      y: 15,
      patrolRadius: 2,
      encounterId: 'enc_wastes_patrol',
      spriteArchetype: 'knight',
      primaryColor: '#543540',
      name: 'Ashen Vanguard',
    })
    .addEnemy({
      id: 'en_wastes_2',
      x: 34,
      y: 17,
      patrolRadius: 1,
      encounterId: 'enc_wastes_supply_patrol',
      spriteArchetype: 'knight',
      primaryColor: '#543540',
      name: 'Roadblock Platoon',
      isElite: true,
      hideFlag: 'supply_road_cleared',
    })
    .addEnemy({
      id: 'en_bounty_5',
      x: 6,
      y: 29,
      patrolRadius: 1,
      encounterId: 'enc_bounty_executioner',
      spriteArchetype: 'construct',
      primaryColor: '#363b47',
      name: 'Bounty: Clockwork Executioner',
      isElite: true,
      appearFlag: 'bounty_board_accepted',
      hideFlag: 'bounty_5_done',
    })
    .addEnemy({
      id: 'en_boss_vex',
      x: 22,
      y: 6,
      patrolRadius: 0,
      encounterId: 'enc_boss_vex',
      spriteArchetype: 'knight',
      primaryColor: '#542530',
      name: 'Order Commander Vex',
      isBoss: true,
      hideFlag: 'boss_vex_defeated',
      triggerDialogueId: 'dlg_boss_vex_intro',
    })
    // Portals
    .addPortal({
      id: 'prt_wastes_to_mire',
      x: 21,
      y: 32,
      w: 3,
      h: 2,
      targetMapId: 'drowned_mire',
      targetX: 21,
      targetY: 3,
      targetDir: 'down',
      label: 'Drowned Mire',
    })
    .addPortal({
      id: 'prt_wastes_to_obsidian',
      x: 0,
      y: 16,
      w: 2,
      h: 3,
      targetMapId: 'obsidian_vault',
      targetX: 34,
      targetY: 14,
      targetDir: 'left',
      label: 'Obsidian Vault',
      requireFlag: 'obsidian_key_owned',
      lockedMessage: 'The Obsidian Seal demands the Obsidian Vault Key (solve the Three Sundial Riddles).',
    })
    .addPortal({
      id: 'prt_wastes_to_spire',
      x: 21,
      y: 0,
      w: 3,
      h: 2,
      targetMapId: 'glass_spire',
      targetX: 21,
      targetY: 27,
      targetDir: 'up',
      label: 'Glass Spire',
      requireFlag: 'boss_vex_defeated',
      lockedMessage: 'Order Commander Vex’s ward blocks the Glass Spire approach.',
    })
    .build({
      id: 'ashen_wastes',
      name: 'Ashen Wastes',
      subtitle: 'Shattered Plain of Anchors',
      act: 4,
      biome: 'wastes',
      musicTrack: 'overworld',
      worldMapPos: { x: 54, y: 32 },
      connectedMapIds: ['drowned_mire', 'obsidian_vault', 'glass_spire'],
      recommendedLevel: 16,
      ambientParticles: 'ash',
    });

  // 12. OBSIDIAN VAULT (38x28) — Optional Endgame Secret Labyrinth + Superboss Chronophage
  const obsidian = new MapBuilder(38, 28, 'stone_floor')
    .border('wall')
    .fillRect(10, 4, 18, 20, 'crystal_floor')
    .fillRect(36, 13, 2, 3, 'stone_floor')
    .addProp({ x: 14, y: 8, kind: 'crystal_pillar' })
    .addProp({ x: 24, y: 8, kind: 'crystal_pillar' })
    .addProp({ x: 14, y: 19, kind: 'crystal_pillar' })
    .addProp({ x: 24, y: 19, kind: 'crystal_pillar' })
    .addWaystone({ id: 'ws_obsidian', x: 32, y: 14, name: 'Obsidian Threshold Waystone', regionLabel: 'Obsidian Vault' })
    .addCampfire({ id: 'camp_obsidian', x: 30, y: 11, label: 'Void-Edge Brazier', banterDialogueId: 'banter_obsidian' })
    .addChest({
      id: 'ch_obsidian_1',
      x: 5,
      y: 5,
      itemIds: [{ itemId: 'arm_void_raiment', qty: 1 }, { itemId: 'mat_star_iron', qty: 2 }],
      gold: 800,
      isRare: true,
    })
    .addChest({
      id: 'ch_obsidian_2',
      x: 5,
      y: 23,
      itemIds: [{ itemId: 'con_chrono_nectar', qty: 2 }, { itemId: 'con_valor_draught', qty: 1 }],
      gold: 600,
      isRare: true,
    })
    .addEnemy({
      id: 'en_superboss_chronophage',
      x: 18,
      y: 14,
      patrolRadius: 0,
      encounterId: 'enc_superboss_chronophage',
      spriteArchetype: 'chronophage',
      primaryColor: '#1a1226',
      name: 'Chronophage, Eater of Eras',
      isBoss: true,
      hideFlag: 'superboss_chronophage_defeated',
      triggerDialogueId: 'dlg_superboss_intro',
    })
    .addPortal({
      id: 'prt_obsidian_to_wastes',
      x: 36,
      y: 13,
      w: 2,
      h: 3,
      targetMapId: 'ashen_wastes',
      targetX: 3,
      targetY: 17,
      targetDir: 'right',
      label: 'Ashen Wastes',
    })
    .build({
      id: 'obsidian_vault',
      name: 'Obsidian Vault',
      subtitle: 'Sealed Zero-Hour Labyrinth',
      act: 4,
      biome: 'obsidian',
      musicTrack: 'dungeon',
      worldMapPos: { x: 42, y: 18 },
      connectedMapIds: ['ashen_wastes'],
      recommendedLevel: 21,
      ambientParticles: 'astral',
    });

  // 13. GLASS SPIRE (44x30) — Final Dungeon Part 1 + Peddler + Warden Prime + Malakor
  const spire = new MapBuilder(44, 30, 'crystal_floor')
    .border('wall')
    .fillRect(1, 18, 17, 2, 'wall')
    .fillRect(26, 18, 17, 2, 'wall')
    .fillRect(1, 9, 17, 2, 'wall')
    .fillRect(26, 9, 17, 2, 'wall')
    // South entry & North summit portal
    .fillRect(20, 28, 3, 2, 'crystal_floor')
    .fillRect(20, 0, 3, 2, 'crystal_floor')
    // Props
    .addProp({ x: 18, y: 24, kind: 'crystal_pillar' })
    .addProp({ x: 25, y: 24, kind: 'crystal_pillar' })
    .addProp({ x: 18, y: 14, kind: 'crystal_pillar' })
    .addProp({ x: 25, y: 14, kind: 'crystal_pillar' })
    .addWaystone({ id: 'ws_spire', x: 25, y: 26, name: 'Glass Spire Atrium Waystone', regionLabel: 'Glass Spire' })
    .addCampfire({ id: 'camp_spire', x: 17, y: 26, label: 'Spire Landing Rest', banterDialogueId: 'banter_spire' })
    .addNpc({
      id: 'npc_spire_peddler',
      name: 'Echo-Peddler Solis',
      role: 'Spire Relic Merchant',
      x: 15,
      y: 25,
      dir: 'right',
      spriteColor: '#ffd98a',
      cloakColor: '#4c3e66',
      hairColor: '#f3eee2',
      dialogueId: 'dlg_spire_peddler',
    })
    .addPuzzle({
      id: 'puz_vista_spire',
      x: 37,
      y: 24,
      kind: 'vista',
      label: 'Spire Sky Gallery Overlook',
      flagToSet: 'vista_6_spire',
      unlockMessage: 'Surveyed Vista VI: All of Vaeloria spread beneath the Glass Spire!',
    })
    .addPuzzle({
      id: 'puz_chime_spire',
      x: 6,
      y: 24,
      kind: 'chime',
      label: 'Chrono-Chime VI: Spire Dawn',
      flagToSet: 'chime_6_found',
      unlockMessage: 'Recorded Chrono-Chime VI: "Spire Dawn" — all six Vaeloria songs complete!',
    })
    .addChest({
      id: 'ch_spire_1',
      x: 6,
      y: 13,
      itemIds: [{ itemId: 'hlm_chrono_crown', qty: 1 }, { itemId: 'con_chrono_nectar', qty: 1 }],
      gold: 650,
      isRare: true,
    })
    .addEnemy({
      id: 'en_spire_1',
      x: 12,
      y: 22,
      patrolRadius: 2,
      encounterId: 'enc_spire_guard',
      spriteArchetype: 'construct',
      primaryColor: '#8d9cb8',
      name: 'Glass Spire Seraph',
    })
    .addEnemy({
      id: 'en_spire_2',
      x: 32,
      y: 14,
      patrolRadius: 2,
      encounterId: 'enc_spire_guard',
      spriteArchetype: 'construct',
      primaryColor: '#8d9cb8',
      name: 'Glass Spire Seraph',
    })
    .addEnemy({
      id: 'en_boss_warden_prime',
      x: 21,
      y: 15,
      patrolRadius: 0,
      encounterId: 'enc_boss_warden_prime',
      spriteArchetype: 'construct',
      primaryColor: '#7a8ba8',
      name: 'Temporal Warden Prime',
      isBoss: true,
      hideFlag: 'boss_warden_prime_defeated',
      triggerDialogueId: 'dlg_boss_warden_prime_intro',
    })
    .addEnemy({
      id: 'en_boss_malakor',
      x: 21,
      y: 5,
      patrolRadius: 0,
      encounterId: 'enc_boss_malakor',
      spriteArchetype: 'archon',
      primaryColor: '#3a224d',
      name: 'High Archon Malakor',
      isBoss: true,
      hideFlag: 'boss_malakor_defeated',
      triggerDialogueId: 'dlg_boss_malakor_intro',
    })
    .addPortal({
      id: 'prt_spire_to_wastes',
      x: 20,
      y: 28,
      w: 3,
      h: 2,
      targetMapId: 'ashen_wastes',
      targetX: 22,
      targetY: 3,
      targetDir: 'down',
      label: 'Ashen Wastes',
    })
    .addPortal({
      id: 'prt_spire_to_crown',
      x: 20,
      y: 0,
      w: 3,
      h: 2,
      targetMapId: 'sundial_crown',
      targetX: 18,
      targetY: 23,
      targetDir: 'up',
      label: 'Sundial Crown',
      requireFlag: 'boss_malakor_defeated',
      lockedMessage: 'High Archon Malakor bars the ascent to the Sundial Crown.',
    })
    .build({
      id: 'glass_spire',
      name: 'Glass Spire',
      subtitle: 'Celestial Observatory & Stair',
      act: 4,
      biome: 'spire',
      musicTrack: 'dungeon',
      worldMapPos: { x: 74, y: 22 },
      connectedMapIds: ['ashen_wastes', 'sundial_crown'],
      recommendedLevel: 18,
      ambientParticles: 'astral',
    });

  // 14. SUNDIAL CROWN (36x26) — Final Arena + Two-Phase Final Boss + Ending Altar
  const crown = new MapBuilder(36, 26, 'crystal_floor')
    .border('void')
    .fillRect(10, 4, 16, 18, 'stone_floor')
    .fillRect(15, 6, 6, 6, 'crystal_floor')
    .fillRect(17, 24, 3, 2, 'crystal_floor')
    .addProp({ x: 18, y: 7, kind: 'sundial_monument', label: 'Heart of the Grand Sundial' })
    .addProp({ x: 12, y: 12, kind: 'crystal_pillar' })
    .addProp({ x: 24, y: 12, kind: 'crystal_pillar' })
    .addWaystone({ id: 'ws_crown', x: 14, y: 21, name: 'Crown Threshold Waystone', regionLabel: 'Sundial Crown' })
    .addCampfire({ id: 'camp_crown', x: 22, y: 21, label: 'Last Light Hearth', banterDialogueId: 'banter_crown' })
    .addEnemy({
      id: 'en_final_sovereign',
      x: 18,
      y: 10,
      patrolRadius: 0,
      encounterId: 'enc_final_sovereign',
      spriteArchetype: 'sovereign',
      primaryColor: '#5c2d1f',
      name: 'The Unbound Sovereign',
      isBoss: true,
      hideFlag: 'final_boss_defeated',
      triggerDialogueId: 'dlg_final_boss_intro',
    })
    .addNpc({
      id: 'npc_crown_altar',
      name: 'Heart of the Grand Sundial',
      role: 'Final Destiny',
      x: 18,
      y: 8,
      dir: 'down',
      spriteColor: '#ffd98a',
      cloakColor: '#eab85c',
      hairColor: '#ffffff',
      dialogueId: 'dlg_final_choice',
      appearFlag: 'final_boss_defeated',
      questMarker: true,
    })
    .addPortal({
      id: 'prt_crown_to_spire',
      x: 17,
      y: 24,
      w: 3,
      h: 2,
      targetMapId: 'glass_spire',
      targetX: 21,
      targetY: 3,
      targetDir: 'down',
      label: 'Glass Spire',
    })
    .build({
      id: 'sundial_crown',
      name: 'Sundial Crown',
      subtitle: 'Apex of Unbroken Hours',
      act: 4,
      biome: 'crown',
      musicTrack: 'final_boss',
      worldMapPos: { x: 86, y: 10 },
      connectedMapIds: ['glass_spire'],
      recommendedLevel: 20,
      ambientParticles: 'astral',
    });

  return {
    ashen_wastes: wastes,
    obsidian_vault: obsidian,
    glass_spire: spire,
    sundial_crown: crown,
  };
}
