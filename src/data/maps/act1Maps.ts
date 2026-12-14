import { MapDef } from '../../types/world';
import { MapBuilder } from './mapBuilder';

export function buildAct1Maps(): Record<string, MapDef> {
  // 1. OAKHAVEN (40x30) — Starter Town & Hub
  const oakhaven = new MapBuilder(40, 30, 'grass')
    .border('tree')
    .fillRect(1, 25, 38, 4, 'water')
    .fillRect(16, 25, 4, 4, 'bridge')
    // Main cobble plaza & roads
    .fillRect(14, 10, 12, 8, 'cobble')
    .drawPath([[19, 18], [19, 24], [18, 24]], 'cobble', 2)
    .drawPath([[26, 13], [38, 13]], 'dirt', 2) // East gate to Whispering Meadows
    .drawPath([[19, 10], [19, 4]], 'cobble', 2) // North to Sundial Square
    .fillRect(15, 3, 10, 6, 'stone_floor')
    // Buildings
    .placeBuilding(5, 5, 7, 5, 'roof_red', 3) // Elder / Inn
    .placeBuilding(27, 5, 7, 5, 'roof_blue', 3) // Smithy
    .placeBuilding(5, 16, 7, 5, 'roof_slate', 3) // Bakery
    .placeBuilding(27, 17, 7, 5, 'roof_red', 3) // Apothecary
    // Decorative trees & flowers
    .placeTreeLine(2, 2, 2, 10, 'tree')
    .placeTreeLine(35, 2, 3, 8, 'tree')
    .placeTreeLine(35, 17, 3, 7, 'tree')
    // Open East Exit
    .fillRect(38, 13, 2, 2, 'dirt')
    // Props
    .addProp({ x: 20, y: 5, kind: 'sundial_monument', label: 'Grand Sundial of Oakhaven' })
    .addProp({ x: 14, y: 10, kind: 'lamp' })
    .addProp({ x: 25, y: 10, kind: 'lamp' })
    .addProp({ x: 14, y: 17, kind: 'lamp' })
    .addProp({ x: 25, y: 17, kind: 'lamp' })
    .addProp({ x: 30, y: 11, kind: 'anvil', label: 'Oakhaven Forge' })
    .addProp({ x: 30, y: 23, kind: 'cauldron', label: 'Apothecary Kettle' })
    .addProp({ x: 17, y: 12, kind: 'sign', label: 'Oakhaven Plaza — East to Whispering Meadows' })
    .addProp({ x: 8, y: 12, kind: 'flower' })
    .addProp({ x: 10, y: 22, kind: 'flower' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_oakhaven', x: 22, y: 12, name: 'Oakhaven Plaza Waystone', regionLabel: 'Oakhaven' })
    .addCampfire({ id: 'camp_oakhaven', x: 11, y: 14, label: 'Town Hearth & Inn Rest', banterDialogueId: 'banter_oakhaven' })
    // NPCs
    .addNpc({
      id: 'npc_elder_rowan',
      name: 'Elder Rowan',
      role: 'Town Elder',
      x: 19,
      y: 7,
      dir: 'down',
      spriteColor: '#6b7aa1',
      cloakColor: '#485478',
      hairColor: '#e2e6ef',
      dialogueId: 'dlg_elder_rowan',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_lyra_oakhaven',
      name: 'Lyra Ashveil',
      role: 'Solstice Scholar',
      x: 23,
      y: 7,
      dir: 'left',
      spriteColor: '#eb6b40',
      cloakColor: '#8c2d2d',
      hairColor: '#f2d399',
      dialogueId: 'dlg_lyra_join',
      hideFlag: 'lyra_joined',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_garret',
      name: 'Blacksmith Garret',
      role: 'Weaponsmith',
      x: 31,
      y: 10,
      dir: 'down',
      spriteColor: '#b56e43',
      cloakColor: '#423630',
      hairColor: '#3a2d28',
      dialogueId: 'dlg_garret_smithy',
    })
    .addNpc({
      id: 'npc_wren',
      name: 'Herbalist Wren',
      role: 'Apothecary',
      x: 30,
      y: 22,
      dir: 'up',
      spriteColor: '#5ea373',
      cloakColor: '#335c40',
      hairColor: '#8f4f33',
      dialogueId: 'dlg_wren_apothecary',
    })
    .addNpc({
      id: 'npc_baker_bryn',
      name: 'Baker Bryn',
      role: 'Oakhaven Bakery',
      x: 8,
      y: 21,
      dir: 'down',
      spriteColor: '#d9a466',
      cloakColor: '#f0e2c8',
      hairColor: '#6e452b',
      dialogueId: 'dlg_sq_frozen_yeast',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_watchman_maren',
      name: 'Maren',
      role: 'Retired Clocksmith',
      x: 16,
      y: 23,
      dir: 'right',
      spriteColor: '#7a8ea3',
      cloakColor: '#394857',
      hairColor: '#c9cfd9',
      dialogueId: 'dlg_sq_broken_watch',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_bard_lyriel',
      name: 'Bard Lyriel',
      role: 'Chronicler of Songs',
      x: 23,
      y: 16,
      dir: 'left',
      spriteColor: '#a675cc',
      cloakColor: '#5e3780',
      hairColor: '#f0c47a',
      dialogueId: 'dlg_sq_songs_vaeloria',
      questMarker: true,
    })
    // Chests & Collectibles
    .addChest({
      id: 'ch_oakhaven_starter',
      x: 3,
      y: 12,
      itemIds: [{ itemId: 'con_herb_salve', qty: 3 }, { itemId: 'con_mana_vial', qty: 2 }],
      gold: 75,
    })
    .addPuzzle({
      id: 'puz_chime_oakhaven',
      x: 17,
      y: 27,
      kind: 'chime',
      label: 'Chrono-Chime I: Dawn Reel',
      flagToSet: 'chime_1_found',
      unlockMessage: 'You attune the Brass Chime on Oakhaven bridge — "Dawn Reel" recorded!',
    })
    // Portals
    .addPortal({
      id: 'prt_oak_to_meadows',
      x: 38,
      y: 13,
      w: 2,
      h: 2,
      targetMapId: 'whispering_meadows',
      targetX: 2,
      targetY: 16,
      targetDir: 'right',
      label: 'Whispering Meadows',
    })
    .build({
      id: 'oakhaven',
      name: 'Oakhaven',
      subtitle: 'Town of the Stopped Shadow',
      act: 1,
      biome: 'town',
      musicTrack: 'town',
      worldMapPos: { x: 14, y: 76 },
      connectedMapIds: ['whispering_meadows'],
      recommendedLevel: 1,
      ambientParticles: 'fireflies',
      isSafeZone: true,
    });

  // 2. WHISPERING MEADOWS (44x32) — Act 1 Wilds + Bandit Camp + North Road to Millbrook
  const meadows = new MapBuilder(44, 32, 'grass')
    .border('tree')
    .drawPath([[1, 16], [16, 16], [24, 16], [36, 16], [42, 16]], 'dirt', 2)
    .drawPath([[20, 16], [20, 2], [20, 1]], 'dirt', 2) // North to Millbrook Crossing
    .drawPath([[24, 16], [24, 26], [34, 26]], 'dirt', 2) // South-East to Bandit Clearing
    // Meadow pond & bridge
    .fillRect(10, 6, 8, 5, 'water')
    .fillRect(13, 6, 2, 5, 'bridge')
    // Tall grass hunting pockets
    .fillRect(6, 20, 6, 5, 'tall_grass')
    .fillRect(28, 7, 7, 5, 'tall_grass')
    // Open portals
    .fillRect(0, 15, 2, 3, 'dirt') // West -> Oakhaven
    .fillRect(42, 15, 2, 3, 'stone_floor') // East -> Sunlit Ruins
    .fillRect(19, 0, 3, 2, 'dirt') // North -> Millbrook Crossing
    // Props
    .addProp({ x: 4, y: 14, kind: 'sign', label: 'North: Millbrook Crossing | East: Sunlit Ruins' })
    .addProp({ x: 30, y: 24, kind: 'barrel' })
    .addProp({ x: 31, y: 24, kind: 'crate' })
    .addProp({ x: 15, y: 12, kind: 'flower' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_meadows', x: 17, y: 14, name: 'Meadow Crossroads Waystone', regionLabel: 'Whispering Meadows' })
    .addCampfire({ id: 'camp_meadows', x: 22, y: 13, label: 'Traveler Meadow Camp', banterDialogueId: 'banter_meadows' })
    // NPCs
    .addNpc({
      id: 'npc_botanist_maeve',
      name: 'Botanist Maeve',
      role: 'Temporal Flora Researcher',
      x: 12,
      y: 12,
      dir: 'down',
      spriteColor: '#69b578',
      cloakColor: '#376645',
      hairColor: '#a65d38',
      dialogueId: 'dlg_sq_temporal_botanist',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_cartographer_finn',
      name: 'Cartographer Finn',
      role: 'Wayfinder Guild',
      x: 21,
      y: 10,
      dir: 'left',
      spriteColor: '#d1a256',
      cloakColor: '#5c4932',
      hairColor: '#423025',
      dialogueId: 'dlg_sq_cartographer',
      questMarker: true,
    })
    .addNpc({
      id: 'npc_meadow_ranger',
      name: 'Scout Thorne',
      role: 'Orchard Watch',
      x: 23,
      y: 22,
      dir: 'down',
      spriteColor: '#8c694a',
      cloakColor: '#4a5c39',
      hairColor: '#3b291f',
      dialogueId: 'dlg_sq_orchard_shadows',
      questMarker: true,
    })
    // Gather Nodes
    .addGather({ id: 'gth_meadow_herb1', x: 7, y: 22, kind: 'herb', itemId: 'mat_sunpetal', qty: 2, label: 'Sunpetal Patch' })
    .addGather({ id: 'gth_meadow_herb2', x: 32, y: 9, kind: 'herb', itemId: 'mat_sunpetal', qty: 2, label: 'Sunpetal Clump' })
    .addGather({ id: 'gth_botanist_meadow', x: 11, y: 4, kind: 'herb', itemId: 'key_botanist_meadow', qty: 1, label: 'Moon-Dew Blossom' })
    // Puzzles / Vistas / Chimes
    .addPuzzle({
      id: 'puz_vista_meadows',
      x: 5,
      y: 4,
      kind: 'vista',
      label: 'Meadow Ridge Overlook',
      flagToSet: 'vista_1_meadows',
      unlockMessage: 'Surveyed Vista I: Whispering Meadows & the distant Spire!',
    })
    .addPuzzle({
      id: 'puz_yeast_shrine',
      x: 37,
      y: 4,
      kind: 'tablet',
      label: 'Sun-Warmth Hollow',
      flagToSet: 'found_yeast_spot',
      dialogueId: 'dlg_find_yeast_spot',
      unlockMessage: 'Recovered Amber-Warm Yeast Starter from the sunlit hollow!',
    })
    // Chests
    .addChest({
      id: 'ch_meadow_1',
      x: 36,
      y: 27,
      itemIds: [{ itemId: 'rel_sun_ember_charm', qty: 1 }, { itemId: 'con_herb_salve', qty: 2 }],
      gold: 120,
      isRare: true,
    })
    // Enemies
    .addEnemy({
      id: 'en_meadow_1',
      x: 8,
      y: 19,
      patrolRadius: 2,
      encounterId: 'enc_meadow_slimes',
      spriteArchetype: 'slime',
      primaryColor: '#66cc7a',
      name: 'Dew-Amber Slime',
    })
    .addEnemy({
      id: 'en_meadow_2',
      x: 29,
      y: 10,
      patrolRadius: 3,
      encounterId: 'enc_meadow_wolves',
      spriteArchetype: 'wolf',
      primaryColor: '#7a6354',
      name: 'Briar Fang Wolf',
    })
    .addEnemy({
      id: 'en_meadow_3',
      x: 35,
      y: 15,
      patrolRadius: 2,
      encounterId: 'enc_meadow_bandits',
      spriteArchetype: 'bandit',
      primaryColor: '#8c3b3b',
      name: 'Orchard Cutthroat',
    })
    .addEnemy({
      id: 'en_meadow_captain',
      x: 34,
      y: 25,
      patrolRadius: 1,
      encounterId: 'enc_meadow_captain',
      spriteArchetype: 'bandit',
      primaryColor: '#5c2323',
      name: 'Captain Garren',
      isElite: true,
      hideFlag: 'garren_resolved',
      triggerDialogueId: 'dlg_garren_confront',
    })
    .addEnemy({
      id: 'en_bounty_1',
      x: 7,
      y: 5,
      patrolRadius: 1,
      encounterId: 'enc_bounty_gloomstalker',
      spriteArchetype: 'wolf',
      primaryColor: '#2d2338',
      name: 'Bounty: Gloomstalker Alpha',
      isElite: true,
      appearFlag: 'bounty_board_accepted',
      hideFlag: 'bounty_1_done',
    })
    // Portals
    .addPortal({
      id: 'prt_meadows_to_oakhaven',
      x: 0,
      y: 15,
      w: 2,
      h: 3,
      targetMapId: 'oakhaven',
      targetX: 36,
      targetY: 13,
      targetDir: 'left',
      label: 'Oakhaven',
    })
    .addPortal({
      id: 'prt_meadows_to_ruins',
      x: 42,
      y: 15,
      w: 2,
      h: 3,
      targetMapId: 'sunlit_ruins',
      targetX: 2,
      targetY: 15,
      targetDir: 'right',
      label: 'Sunlit Ruins',
    })
    .addPortal({
      id: 'prt_meadows_to_millbrook',
      x: 19,
      y: 0,
      w: 3,
      h: 2,
      targetMapId: 'millbrook_crossing',
      targetX: 20,
      targetY: 26,
      targetDir: 'up',
      label: 'Millbrook Crossing',
      requireFlag: 'boss_sol_iv_defeated',
      lockedMessage: 'Order barricades block the north road until the Sunlit Ruins disturbance is resolved.',
    })
    .build({
      id: 'whispering_meadows',
      name: 'Whispering Meadows',
      subtitle: 'Sunlit Pastures & Orchard Road',
      act: 1,
      biome: 'meadow',
      musicTrack: 'overworld',
      worldMapPos: { x: 26, y: 72 },
      connectedMapIds: ['oakhaven', 'sunlit_ruins', 'millbrook_crossing'],
      recommendedLevel: 2,
      ambientParticles: 'fireflies',
    });

  // 3. SUNLIT RUINS (42x30) — Dungeon 1 + 3 Mirror Beam Puzzles + Boss Sol-IV
  const ruins = new MapBuilder(42, 30, 'stone_floor')
    .border('wall')
    // Interior walls dividing chambers
    .fillRect(14, 1, 2, 11, 'wall')
    .fillRect(14, 18, 2, 11, 'wall')
    .fillRect(28, 1, 2, 12, 'wall')
    .fillRect(28, 17, 2, 12, 'wall')
    // Sanctuary Seal Gate separating Central Hall (x=28) from Boss Chamber
    .fillRect(28, 13, 2, 4, 'locked_door')
    // Open west entry
    .fillRect(0, 14, 2, 3, 'stone_floor')
    // Props
    .addProp({ x: 6, y: 6, kind: 'statue' })
    .addProp({ x: 6, y: 23, kind: 'statue' })
    .addProp({ x: 21, y: 5, kind: 'sundial_monument', label: 'Central Sun Altar' })
    .addProp({ x: 35, y: 5, kind: 'banner' })
    .addProp({ x: 35, y: 24, kind: 'banner' })
    // Waystone & Campfire
    .addWaystone({ id: 'ws_ruins', x: 5, y: 15, name: 'Ruins Vestibule Waystone', regionLabel: 'Sunlit Ruins' })
    .addCampfire({ id: 'camp_ruins', x: 25, y: 15, label: 'Sanctum Antechamber Rest', banterDialogueId: 'banter_ruins' })
    // 3 Sun-Mirror Puzzles (unlocking locked_door at x=28..29, y=13..16)
    .addPuzzle({
      id: 'puz_ruins_mirror_1',
      x: 8,
      y: 5,
      kind: 'mirror',
      label: 'North Sun-Mirror Pedestal',
      flagToSet: 'ruins_mirror_1',
      unlockMessage: 'You rotate the North Mirror! A golden beam strikes the central seal.',
      unlocksTiles: [
        { x: 28, y: 13, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 13, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 14, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 14, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 15, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 15, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 16, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 16, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
      ],
    })
    .addPuzzle({
      id: 'puz_ruins_mirror_2',
      x: 8,
      y: 24,
      kind: 'mirror',
      label: 'South Sun-Mirror Pedestal',
      flagToSet: 'ruins_mirror_2',
      unlockMessage: 'You align the South Mirror! Amber light resonates through the ruins.',
      unlocksTiles: [
        { x: 28, y: 13, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 13, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 14, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 14, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 15, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 15, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 16, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 16, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
      ],
    })
    .addPuzzle({
      id: 'puz_ruins_mirror_3',
      x: 21,
      y: 23,
      kind: 'mirror',
      label: 'Atrium Sun-Mirror Pedestal',
      flagToSet: 'ruins_mirror_3',
      unlockMessage: 'You lock the Atrium Mirror! If all three beams meet, the Sanctuary Gate unseals.',
      unlocksTiles: [
        { x: 28, y: 13, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 13, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 14, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 14, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 15, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 15, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 28, y: 16, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
        { x: 29, y: 16, newTile: 'open_door', requireAllFlags: ['ruins_mirror_1', 'ruins_mirror_2', 'ruins_mirror_3'] },
      ],
    })
    // Side Quest: Astral Tablets (sq_first_warden) & Three Sundials Riddle 1
    .addPuzzle({
      id: 'puz_tablet_1',
      x: 11,
      y: 3,
      kind: 'tablet',
      label: 'Astral Tablet I',
      flagToSet: 'warden_tablet_1',
      unlockMessage: 'Deciphered Astral Tablet I — "Heed the Noon Arc."',
    })
    .addPuzzle({
      id: 'puz_tablet_2',
      x: 11,
      y: 27,
      kind: 'tablet',
      label: 'Astral Tablet II',
      flagToSet: 'warden_tablet_2',
      unlockMessage: 'Deciphered Astral Tablet II — "Shatter the cage of brass."',
    })
    .addPuzzle({
      id: 'puz_tablet_3',
      x: 24,
      y: 3,
      kind: 'tablet',
      label: 'Astral Tablet III',
      flagToSet: 'warden_tablet_3',
      unlockMessage: 'Deciphered Astral Tablet III — Return to Scholar Aldous in Millbrook or inspect the Altar!',
    })
    .addPuzzle({
      id: 'puz_riddle_ruins',
      x: 38,
      y: 4,
      kind: 'sundial_riddle',
      label: 'First Sundial Riddle Pedestal',
      flagToSet: 'riddle_1_solved',
      dialogueId: 'dlg_riddle_1',
      unlockMessage: 'You inscribed the Morning Answer on the First Sundial Riddle.',
    })
    // Chests & Gather
    .addChest({
      id: 'ch_ruins_1',
      x: 3,
      y: 4,
      itemIds: [{ itemId: 'con_volt_bomb', qty: 2 }, { itemId: 'con_mana_vial', qty: 2 }],
      gold: 110,
    })
    .addChest({
      id: 'ch_ruins_2',
      x: 20,
      y: 27,
      itemIds: [{ itemId: 'wpn_kaelen_sunsteel', qty: 1 }],
      gold: 150,
      isRare: true,
    })
    .addGather({ id: 'gth_ruins_ore', x: 18, y: 9, kind: 'ore', itemId: 'mat_iron_ore', qty: 2, label: 'Brass-Iron Seam' })
    // Enemies & Boss
    .addEnemy({
      id: 'en_ruins_1',
      x: 10,
      y: 9,
      patrolRadius: 2,
      encounterId: 'enc_ruins_sentinels',
      spriteArchetype: 'construct',
      primaryColor: '#b58d43',
      name: 'Brass Sentinel',
    })
    .addEnemy({
      id: 'en_ruins_2',
      x: 19,
      y: 19,
      patrolRadius: 2,
      encounterId: 'enc_ruins_wisps',
      spriteArchetype: 'elemental',
      primaryColor: '#eb8334',
      name: 'Helios Wisp',
    })
    .addEnemy({
      id: 'en_ruins_3',
      x: 23,
      y: 12,
      patrolRadius: 2,
      encounterId: 'enc_ruins_sentinels',
      spriteArchetype: 'construct',
      primaryColor: '#b58d43',
      name: 'Brass Sentinel',
    })
    .addEnemy({
      id: 'en_boss_sol_iv',
      x: 36,
      y: 15,
      patrolRadius: 0,
      encounterId: 'enc_boss_sol_iv',
      spriteArchetype: 'construct',
      primaryColor: '#d99e32',
      name: 'Warden Construct Sol-IV',
      isBoss: true,
      hideFlag: 'boss_sol_iv_defeated',
      triggerDialogueId: 'dlg_boss_sol_iv_intro',
    })
    .addPortal({
      id: 'prt_ruins_to_meadows',
      x: 0,
      y: 14,
      w: 2,
      h: 3,
      targetMapId: 'whispering_meadows',
      targetX: 40,
      targetY: 16,
      targetDir: 'left',
      label: 'Whispering Meadows',
    })
    .build({
      id: 'sunlit_ruins',
      name: 'Sunlit Ruins',
      subtitle: 'Sanctum of the First Shard',
      act: 1,
      biome: 'ruins',
      musicTrack: 'dungeon',
      worldMapPos: { x: 40, y: 78 },
      connectedMapIds: ['whispering_meadows'],
      recommendedLevel: 4,
      ambientParticles: 'fireflies',
    });

  return {
    oakhaven,
    whispering_meadows: meadows,
    sunlit_ruins: ruins,
  };
}
