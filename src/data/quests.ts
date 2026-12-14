import { QuestDef } from '../types/quest';

export const QUESTS: Record<string, QuestDef> = {
  // ================= MAIN STORY (8 CHAPTERS) =================
  mq_ch1_stopped_shadow: {
    id: 'mq_ch1_stopped_shadow',
    title: 'Chapter I: The Stopped Shadow',
    category: 'main',
    chapter: 1,
    giverName: 'Elder Rowan',
    region: 'Oakhaven & Sunlit Ruins',
    recommendedLevel: 1,
    description:
      'Every clock in Oakhaven froze two minutes shy of noon. Speak with Elder Rowan, enlist exiled scholar Lyra Ashveil, align the Sun-Mirrors inside the Sunlit Ruins, and defeat Warden Construct Sol-IV.',
    stages: [
      {
        index: 0,
        summary: 'Speak with Elder Rowan & Lyra Ashveil at Oakhaven Sundial Square.',
        objectives: [
          {
            id: 'obj_talk_rowan',
            description: 'Speak with Elder Rowan at Sundial Square',
            kind: 'talk_npc',
            targetId: 'npc_elder_rowan',
            requiredCount: 1,
            waypoint: { mapId: 'oakhaven', x: 19, y: 7, label: 'Elder Rowan' },
          },
          {
            id: 'obj_recruit_lyra',
            description: 'Speak with Lyra Ashveil beside the Sundial',
            kind: 'set_flag',
            targetId: 'lyra_joined',
            requiredCount: 1,
            waypoint: { mapId: 'oakhaven', x: 23, y: 7, label: 'Lyra Ashveil' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Journey east through Whispering Meadows to the Sunlit Ruins.',
        objectives: [
          {
            id: 'obj_visit_ruins',
            description: 'Enter the Sunlit Ruins east of Whispering Meadows',
            kind: 'visit_map',
            targetId: 'sunlit_ruins',
            requiredCount: 1,
            waypoint: { mapId: 'whispering_meadows', x: 42, y: 16, label: 'Sunlit Ruins Entrance' },
          },
        ],
      },
      {
        index: 2,
        summary: 'Align all three Sun-Mirror pedestals inside the Sunlit Ruins to unseal the inner sanctum.',
        objectives: [
          {
            id: 'obj_mirror_1',
            description: 'Align the North Sun-Mirror',
            kind: 'set_flag',
            targetId: 'ruins_mirror_1',
            requiredCount: 1,
            waypoint: { mapId: 'sunlit_ruins', x: 8, y: 5, label: 'North Mirror' },
          },
          {
            id: 'obj_mirror_2',
            description: 'Align the South Sun-Mirror',
            kind: 'set_flag',
            targetId: 'ruins_mirror_2',
            requiredCount: 1,
            waypoint: { mapId: 'sunlit_ruins', x: 8, y: 24, label: 'South Mirror' },
          },
          {
            id: 'obj_mirror_3',
            description: 'Align the Atrium Sun-Mirror',
            kind: 'set_flag',
            targetId: 'ruins_mirror_3',
            requiredCount: 1,
            waypoint: { mapId: 'sunlit_ruins', x: 21, y: 23, label: 'Atrium Mirror' },
          },
        ],
      },
      {
        index: 3,
        summary: 'Defeat Warden Construct Sol-IV to reclaim the First Sundial Shard.',
        objectives: [
          {
            id: 'obj_defeat_sol_iv',
            description: 'Defeat Warden Construct Sol-IV',
            kind: 'defeat_boss',
            targetId: 'enc_boss_sol_iv',
            requiredCount: 1,
            waypoint: { mapId: 'sunlit_ruins', x: 36, y: 15, label: 'Sol-IV Sanctum' },
          },
        ],
      },
    ],
    reward: {
      xp: 180,
      gold: 200,
      items: [{ itemId: 'key_sun_crest', qty: 1 }],
      unlockCodexId: 'codex_oakhaven_wardens',
    },
  },

  mq_ch2_iron_caravan: {
    id: 'mq_ch2_iron_caravan',
    title: 'Chapter II: The Iron Caravan',
    category: 'main',
    chapter: 2,
    giverName: 'Bram Ironhollow',
    region: 'Millbrook Crossing & Crucible Depths',
    recommendedLevel: 5,
    description:
      'Travel north from Whispering Meadows to Millbrook Crossing, recruit stalwart shield-bearer Bram Ironhollow, brave Cinderfall Quarry, and calm the Crucible Depths.',
    stages: [
      {
        index: 0,
        summary: 'Cross north into Millbrook Crossing and recruit Bram Ironhollow.',
        objectives: [
          {
            id: 'obj_visit_millbrook',
            description: 'Reach Millbrook Crossing',
            kind: 'visit_map',
            targetId: 'millbrook_crossing',
            requiredCount: 1,
            waypoint: { mapId: 'whispering_meadows', x: 20, y: 1, label: 'North Gate to Millbrook' },
          },
          {
            id: 'obj_recruit_bram',
            description: 'Speak with Bram Ironhollow in Millbrook Plaza',
            kind: 'set_flag',
            targetId: 'bram_joined',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 18, y: 19, label: 'Bram Ironhollow' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Descend through Cinderfall Quarry into Crucible Depths.',
        objectives: [
          {
            id: 'obj_visit_crucible',
            description: 'Enter Crucible Depths east of Cinderfall Quarry',
            kind: 'visit_map',
            targetId: 'crucible_depths',
            requiredCount: 1,
            waypoint: { mapId: 'cinderfall_quarry', x: 42, y: 16, label: 'Crucible Entrance' },
          },
        ],
      },
      {
        index: 2,
        summary: 'Open both Steam Pressure Valves to extend the Forge Bridge, then defeat Ignis-Rex.',
        objectives: [
          {
            id: 'obj_valve_1',
            description: 'Turn the North Steam Valve',
            kind: 'set_flag',
            targetId: 'crucible_valve_1',
            requiredCount: 1,
            waypoint: { mapId: 'crucible_depths', x: 7, y: 5, label: 'North Valve' },
          },
          {
            id: 'obj_valve_2',
            description: 'Turn the South Steam Valve',
            kind: 'set_flag',
            targetId: 'crucible_valve_2',
            requiredCount: 1,
            waypoint: { mapId: 'crucible_depths', x: 7, y: 25, label: 'South Valve' },
          },
          {
            id: 'obj_defeat_ignis',
            description: 'Defeat Pyre-Forged Behemoth Ignis-Rex',
            kind: 'defeat_boss',
            targetId: 'enc_boss_ignis_rex',
            requiredCount: 1,
            waypoint: { mapId: 'crucible_depths', x: 37, y: 15, label: 'Ignis-Rex Chamber' },
          },
        ],
      },
    ],
    reward: {
      xp: 350,
      gold: 380,
      items: [{ itemId: 'key_crucible_seal', qty: 1 }],
      unlockCodexId: 'codex_cinderfall_collapse',
    },
  },

  mq_ch3_glacier_schism: {
    id: 'mq_ch3_glacier_schism',
    title: 'Chapter III: Schism at the Glacier',
    category: 'main',
    chapter: 3,
    giverName: 'Lyra Ashveil',
    region: 'Frostveil Pass & Glacier Sanctum',
    recommendedLevel: 11,
    description:
      'With the Cinderfall tremors quelled, ascend north from Millbrook to Frostveil Pass. Enter the Glacier Sanctum, align the refraction prisms, and confront Lyra’s former mentor, Arch-Inquisitor Vaelis.',
    stages: [
      {
        index: 0,
        summary: 'Climb north from Millbrook Crossing to Frostveil Pass and enter Glacier Sanctum.',
        objectives: [
          {
            id: 'obj_visit_glacier',
            description: 'Enter Glacier Sanctum at the northern crest of Frostveil Pass',
            kind: 'visit_map',
            targetId: 'glacier_sanctum',
            requiredCount: 1,
            waypoint: { mapId: 'frostveil_pass', x: 20, y: 1, label: 'Glacier Sanctum Gate' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Align both West and East Refraction Prisms to unseal Vaelis’s sanctum.',
        objectives: [
          {
            id: 'obj_prism_w',
            description: 'Align West Refraction Prism',
            kind: 'set_flag',
            targetId: 'glacier_prism_w',
            requiredCount: 1,
            waypoint: { mapId: 'glacier_sanctum', x: 6, y: 20, label: 'West Prism' },
          },
          {
            id: 'obj_prism_e',
            description: 'Align East Refraction Prism',
            kind: 'set_flag',
            targetId: 'glacier_prism_e',
            requiredCount: 1,
            waypoint: { mapId: 'glacier_sanctum', x: 35, y: 20, label: 'East Prism' },
          },
        ],
      },
      {
        index: 2,
        summary: 'Defeat Arch-Inquisitor Vaelis and reclaim the Solstice Prism Shard.',
        objectives: [
          {
            id: 'obj_defeat_vaelis',
            description: 'Defeat Arch-Inquisitor Vaelis',
            kind: 'defeat_boss',
            targetId: 'enc_boss_vaelis',
            requiredCount: 1,
            waypoint: { mapId: 'glacier_sanctum', x: 21, y: 6, label: 'Vaelis Throne' },
          },
        ],
      },
    ],
    reward: {
      xp: 550,
      gold: 520,
      items: [{ itemId: 'key_glacier_seal', qty: 1 }],
      unlockCodexId: 'codex_vaelis_schism',
    },
  },

  mq_ch4_tideworn_oaths: {
    id: 'mq_ch4_tideworn_oaths',
    title: 'Chapter IV: Tideworn Oaths',
    category: 'main',
    chapter: 4,
    giverName: 'Sera Nightwind',
    region: 'Drowned Mire & Tideworn Catacombs',
    recommendedLevel: 13,
    description:
      'Travel west from Frostveil Pass into the Drowned Mire. Enlist Veil-Runner Sera Nightwind, drain the flooded Tideworn Catacombs, and defeat the Leviathan of Stolen Hours.',
    stages: [
      {
        index: 0,
        summary: 'Reach the Smuggler Dock in Drowned Mire and recruit Sera Nightwind.',
        objectives: [
          {
            id: 'obj_recruit_sera',
            description: 'Speak with Sera Nightwind at the Drowned Mire Smuggler Dock',
            kind: 'set_flag',
            targetId: 'sera_joined',
            requiredCount: 1,
            waypoint: { mapId: 'drowned_mire', x: 34, y: 10, label: 'Sera Nightwind' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Descend south into the Tideworn Catacombs and turn both Sluice Wheels.',
        objectives: [
          {
            id: 'obj_sluice_w',
            description: 'Turn West Sluice Wheel',
            kind: 'set_flag',
            targetId: 'catacomb_sluice_w',
            requiredCount: 1,
            waypoint: { mapId: 'tideworn_catacombs', x: 6, y: 8, label: 'West Sluice' },
          },
          {
            id: 'obj_sluice_e',
            description: 'Turn East Sluice Wheel',
            kind: 'set_flag',
            targetId: 'catacomb_sluice_e',
            requiredCount: 1,
            waypoint: { mapId: 'tideworn_catacombs', x: 35, y: 8, label: 'East Sluice' },
          },
        ],
      },
      {
        index: 2,
        summary: 'Cross the drained causeway and defeat the Leviathan of Stolen Hours.',
        objectives: [
          {
            id: 'obj_defeat_leviathan',
            description: 'Defeat Leviathan of Stolen Hours',
            kind: 'defeat_boss',
            targetId: 'enc_boss_leviathan',
            requiredCount: 1,
            waypoint: { mapId: 'tideworn_catacombs', x: 21, y: 25, label: 'Abyssal Sanctum' },
          },
        ],
      },
    ],
    reward: {
      xp: 750,
      gold: 680,
      items: [{ itemId: 'key_abyssal_seal', qty: 1 }],
    },
  },

  mq_ch5_ashen_anchorage: {
    id: 'mq_ch5_ashen_anchorage',
    title: 'Chapter V: The Ashen Anchorage',
    category: 'main',
    chapter: 5,
    giverName: 'Kaelen Voss',
    region: 'Ashen Wastes',
    recommendedLevel: 16,
    description:
      'With all four Sundial Shards recovered, cross north from the Drowned Mire into the Ashen Wastes. Shatter the three Temporal Anchor Pylons and defeat Order Commander Vex.',
    stages: [
      {
        index: 0,
        summary: 'Enter the Ashen Wastes and disrupt all three Temporal Anchor Pylons.',
        objectives: [
          {
            id: 'obj_anchor_1',
            description: 'Disrupt West Temporal Anchor',
            kind: 'set_flag',
            targetId: 'wastes_anchor_1',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 8, y: 8, label: 'West Anchor' },
          },
          {
            id: 'obj_anchor_2',
            description: 'Disrupt East Temporal Anchor',
            kind: 'set_flag',
            targetId: 'wastes_anchor_2',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 37, y: 8, label: 'East Anchor' },
          },
          {
            id: 'obj_anchor_3',
            description: 'Disrupt South Temporal Anchor',
            kind: 'set_flag',
            targetId: 'wastes_anchor_3',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 9, y: 25, label: 'South Anchor' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Break through Commander Vex’s cordon at the northern road.',
        objectives: [
          {
            id: 'obj_defeat_vex',
            description: 'Defeat Order Commander Vex',
            kind: 'defeat_boss',
            targetId: 'enc_boss_vex',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 22, y: 6, label: 'Commander Vex' },
          },
        ],
      },
    ],
    reward: {
      xp: 980,
      gold: 850,
      items: [{ itemId: 'key_spire_pass', qty: 1 }],
    },
  },

  mq_ch6_echoes_of_glass: {
    id: 'mq_ch6_echoes_of_glass',
    title: 'Chapter VI: Echoes of Glass',
    category: 'main',
    chapter: 6,
    giverName: 'Lyra Ashveil',
    region: 'Glass Spire',
    recommendedLevel: 18,
    description:
      'Enter the towering Glass Spire north of the Ashen Wastes and overcome its supreme guardian, Temporal Warden Prime.',
    stages: [
      {
        index: 0,
        summary: 'Ascend into the Glass Spire.',
        objectives: [
          {
            id: 'obj_visit_spire',
            description: 'Enter the Glass Spire',
            kind: 'visit_map',
            targetId: 'glass_spire',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 22, y: 1, label: 'Glass Spire Gate' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Defeat Temporal Warden Prime in the Central Gallery.',
        objectives: [
          {
            id: 'obj_defeat_warden_prime',
            description: 'Defeat Temporal Warden Prime',
            kind: 'defeat_boss',
            targetId: 'enc_boss_warden_prime',
            requiredCount: 1,
            waypoint: { mapId: 'glass_spire', x: 21, y: 15, label: 'Central Gallery' },
          },
        ],
      },
    ],
    reward: {
      xp: 1200,
      gold: 950,
    },
  },

  mq_ch7_high_archon: {
    id: 'mq_ch7_high_archon',
    title: 'Chapter VII: The High Archon',
    category: 'main',
    chapter: 7,
    giverName: 'Kaelen Voss',
    region: 'Glass Spire Upper Sanctum',
    recommendedLevel: 19,
    description:
      'Confront High Archon Malakor at the upper threshold of the Glass Spire before he seals Vaeloria in permanent twilight.',
    stages: [
      {
        index: 0,
        summary: 'Defeat High Archon Malakor atop the Glass Spire.',
        objectives: [
          {
            id: 'obj_defeat_malakor',
            description: 'Defeat High Archon Malakor',
            kind: 'defeat_boss',
            targetId: 'enc_boss_malakor',
            requiredCount: 1,
            waypoint: { mapId: 'glass_spire', x: 21, y: 5, label: 'Malakor Sanctum' },
          },
        ],
      },
    ],
    reward: {
      xp: 1500,
      gold: 1200,
    },
  },

  mq_ch8_ashes_of_the_sundial: {
    id: 'mq_ch8_ashes_of_the_sundial',
    title: 'Chapter VIII: Ashes of the Sundial',
    category: 'main',
    chapter: 8,
    giverName: 'Heart of the Sundial',
    region: 'Sundial Crown',
    recommendedLevel: 20,
    description:
      'Ascend to the Sundial Crown, shatter The Unbound Sovereign & Chronos Unchained, and decide the fate of time across Vaeloria.',
    stages: [
      {
        index: 0,
        summary: 'Step onto the Sundial Crown and defeat The Unbound Sovereign.',
        objectives: [
          {
            id: 'obj_defeat_final_boss',
            description: 'Defeat The Unbound Sovereign & Chronos Unchained',
            kind: 'defeat_boss',
            targetId: 'enc_final_sovereign',
            requiredCount: 1,
            waypoint: { mapId: 'sundial_crown', x: 18, y: 10, label: 'The Unbound Sovereign' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Approach the Heart of the Grand Sundial to choose Vaeloria’s tomorrow.',
        objectives: [
          {
            id: 'obj_final_choice',
            description: 'Choose the fate of the Grand Sundial at the Crown Altar',
            kind: 'set_flag',
            targetId: 'ending_chosen',
            requiredCount: 1,
            waypoint: { mapId: 'sundial_crown', x: 18, y: 8, label: 'Heart of the Grand Sundial' },
          },
        ],
      },
    ],
    reward: {
      xp: 2500,
      gold: 2000,
      unlockCodexId: 'codex_final_choice',
    },
  },

  // ================= 22 SIDE QUESTS =================
  sq_frozen_yeast: {
    id: 'sq_frozen_yeast',
    title: 'The Frozen Dough',
    category: 'side',
    giverName: 'Baker Bryn',
    region: 'Oakhaven',
    recommendedLevel: 2,
    description:
      'Baker Bryn’s loaves refuse to rise since time stopped at 11:58. Fetch Amber-Warm Yeast Starter from the Sun-Warmth Hollow in Whispering Meadows.',
    stages: [
      {
        index: 0,
        summary: 'Investigate the Sun-Warmth Hollow in northeast Whispering Meadows.',
        objectives: [
          {
            id: 'obj_yeast',
            description: 'Collect Amber-Warm Yeast Starter',
            kind: 'set_flag',
            targetId: 'found_yeast_spot',
            requiredCount: 1,
            waypoint: { mapId: 'whispering_meadows', x: 37, y: 4, label: 'Sun-Warmth Hollow' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Return the yeast starter to Baker Bryn in Oakhaven.',
        objectives: [
          {
            id: 'obj_return_bryn',
            description: 'Deliver yeast to Baker Bryn',
            kind: 'set_flag',
            targetId: 'sq_frozen_yeast_done',
            requiredCount: 1,
            waypoint: { mapId: 'oakhaven', x: 8, y: 21, label: 'Baker Bryn' },
          },
        ],
      },
    ],
    reward: {
      xp: 120,
      gold: 110,
      items: [{ itemId: 'con_hearth_loaf', qty: 3 }],
    },
  },

  sq_orchard_shadows: {
    id: 'sq_orchard_shadows',
    title: 'Shadows in the Orchard',
    category: 'side',
    giverName: 'Scout Thorne',
    region: 'Whispering Meadows',
    recommendedLevel: 3,
    description:
      'Orchard bandits led by Captain Garren have seized the southern clearing. Confront Garren and decide whether to arrest him or enlist his crew to protect Oakhaven.',
    stages: [
      {
        index: 0,
        summary: 'Confront Captain Garren in the southeastern clearing of Whispering Meadows.',
        objectives: [
          {
            id: 'obj_garren',
            description: 'Resolve Captain Garren’s blockade',
            kind: 'set_flag',
            targetId: 'garren_resolved',
            requiredCount: 1,
            waypoint: { mapId: 'whispering_meadows', x: 34, y: 25, label: 'Bandit Clearing' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Report back to Scout Thorne.',
        objectives: [
          {
            id: 'obj_report_thorne',
            description: 'Speak with Scout Thorne',
            kind: 'set_flag',
            targetId: 'sq_orchard_shadows_done',
            requiredCount: 1,
            waypoint: { mapId: 'whispering_meadows', x: 23, y: 22, label: 'Scout Thorne' },
          },
        ],
      },
    ],
    reward: {
      xp: 170,
      gold: 160,
      items: [{ itemId: 'con_sun_tonic', qty: 2 }],
    },
  },

  sq_first_warden: {
    id: 'sq_first_warden',
    title: 'Legacy of the First Warden',
    category: 'side',
    giverName: 'Archivist Aldous',
    region: 'Sunlit Ruins & Millbrook',
    recommendedLevel: 4,
    description:
      'Decipher all three Astral Tablets inside the Sunlit Ruins, then share the findings with Archivist Aldous in Millbrook Crossing.',
    stages: [
      {
        index: 0,
        summary: 'Read all three Astral Tablets in the Sunlit Ruins.',
        objectives: [
          {
            id: 'obj_tab_1',
            description: 'Read Astral Tablet I',
            kind: 'set_flag',
            targetId: 'warden_tablet_1',
            requiredCount: 1,
            waypoint: { mapId: 'sunlit_ruins', x: 11, y: 3, label: 'Tablet I' },
          },
          {
            id: 'obj_tab_2',
            description: 'Read Astral Tablet II',
            kind: 'set_flag',
            targetId: 'warden_tablet_2',
            requiredCount: 1,
            waypoint: { mapId: 'sunlit_ruins', x: 11, y: 27, label: 'Tablet II' },
          },
          {
            id: 'obj_tab_3',
            description: 'Read Astral Tablet III',
            kind: 'set_flag',
            targetId: 'warden_tablet_3',
            requiredCount: 1,
            waypoint: { mapId: 'sunlit_ruins', x: 24, y: 3, label: 'Tablet III' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Speak with Archivist Aldous in Millbrook Crossing.',
        objectives: [
          {
            id: 'obj_aldous',
            description: 'Deliver transcriptions to Archivist Aldous',
            kind: 'set_flag',
            targetId: 'sq_first_warden_done',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 14, y: 9, label: 'Archivist Aldous' },
          },
        ],
      },
    ],
    reward: {
      xp: 240,
      gold: 200,
      items: [{ itemId: 'con_valor_draught', qty: 1 }],
      unlockCodexId: 'codex_first_warden',
    },
  },

  sq_broken_pocketwatch: {
    id: 'sq_broken_pocketwatch',
    title: 'A Stopped Pendulum',
    category: 'side',
    giverName: 'Maren',
    region: 'Oakhaven -> Millbrook',
    recommendedLevel: 5,
    description:
      'Retired clocksmith Maren asks you to bring his heirloom pocketwatch to Tinkerer Orin in Millbrook Crossing for calibration.',
    stages: [
      {
        index: 0,
        summary: 'Take Maren’s Stopped Pocketwatch to Tinkerer Orin in Millbrook Crossing.',
        objectives: [
          {
            id: 'obj_orin',
            description: 'Have Tinkerer Orin repair the watch',
            kind: 'set_flag',
            targetId: 'watch_repaired',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 10, y: 9, label: 'Tinkerer Orin' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Return to Maren in Oakhaven with news of the repair.',
        objectives: [
          {
            id: 'obj_maren_done',
            description: 'Speak with Maren in Oakhaven',
            kind: 'set_flag',
            targetId: 'sq_broken_pocketwatch_done',
            requiredCount: 1,
            waypoint: { mapId: 'oakhaven', x: 16, y: 23, label: 'Maren' },
          },
        ],
      },
    ],
    reward: {
      xp: 200,
      gold: 150,
      items: [{ itemId: 'rel_copper_pocketwatch', qty: 1 }],
    },
  },

  sq_arena_trials: {
    id: 'sq_arena_trials',
    title: 'Trials of the Millbrook Arena',
    category: 'side',
    giverName: 'Arena Master Darius',
    region: 'Millbrook Crossing',
    recommendedLevel: 6,
    description:
      'Defeat all four ranked champions of the Millbrook Arena—from Ironclad Vance up to Grandmaster Selena.',
    stages: [
      {
        index: 0,
        summary: 'Defeat Tiers I through IV in the Millbrook Arena.',
        objectives: [
          {
            id: 'obj_a1',
            description: 'Win Arena Tier I (Bronze)',
            kind: 'set_flag',
            targetId: 'arena_1_done',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 34, y: 10, label: 'Arena Master Darius' },
          },
          {
            id: 'obj_a2',
            description: 'Win Arena Tier II (Silver)',
            kind: 'set_flag',
            targetId: 'arena_2_done',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 34, y: 10, label: 'Arena Master Darius' },
          },
          {
            id: 'obj_a3',
            description: 'Win Arena Tier III (Gold)',
            kind: 'set_flag',
            targetId: 'arena_3_done',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 34, y: 10, label: 'Arena Master Darius' },
          },
          {
            id: 'obj_a4',
            description: 'Win Arena Tier IV (Sovereign)',
            kind: 'set_flag',
            targetId: 'arena_4_done',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 34, y: 10, label: 'Arena Master Darius' },
          },
        ],
      },
    ],
    reward: {
      xp: 650,
      gold: 700,
      items: [{ itemId: 'rel_vanguard_sigil', qty: 1 }],
    },
  },

  sq_stolen_manifests: {
    id: 'sq_stolen_manifests',
    title: 'The Stolen Manifests',
    category: 'side',
    giverName: 'Guild Clerk Vera',
    region: 'Millbrook Crossing',
    recommendedLevel: 5,
    description:
      'Grain and Star-Iron manifests vanished from the Millbrook Guildhall. Interview Dockhand Corin and Stablehand Pippa, then report the culprit to Clerk Vera.',
    stages: [
      {
        index: 0,
        summary: 'Question Dockhand Corin and Stablehand Pippa in Millbrook Crossing.',
        objectives: [
          {
            id: 'obj_wit_1',
            description: 'Question Dockhand Corin',
            kind: 'set_flag',
            targetId: 'manifest_clue_1',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 17, y: 16, label: 'Dockhand Corin' },
          },
          {
            id: 'obj_wit_2',
            description: 'Question Stablehand Pippa',
            kind: 'set_flag',
            targetId: 'manifest_clue_2',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 29, y: 23, label: 'Stablehand Pippa' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Accuse the guilty smuggler before Guild Clerk Vera.',
        objectives: [
          {
            id: 'obj_solve_manifest',
            description: 'Report findings to Guild Clerk Vera',
            kind: 'set_flag',
            targetId: 'sq_stolen_manifests_done',
            requiredCount: 1,
            waypoint: { mapId: 'millbrook_crossing', x: 8, y: 23, label: 'Guild Clerk Vera' },
          },
        ],
      },
    ],
    reward: {
      xp: 220,
      gold: 260,
      items: [{ itemId: 'con_elixir_dawn', qty: 1 }],
    },
  },

  sq_lost_miners: {
    id: 'sq_lost_miners',
    title: 'Embers Beneath Cinderfall',
    category: 'side',
    giverName: 'Foreman Dren',
    region: 'Cinderfall Quarry',
    recommendedLevel: 6,
    description:
      'Two miners—Halvar in the southern pit and Jora on the north shelf—were cut off by slag hounds. Guide them out and tell Foreman Dren.',
    stages: [
      {
        index: 0,
        summary: 'Check on both stranded miners in Cinderfall Quarry.',
        objectives: [
          {
            id: 'obj_halvar',
            description: 'Rescue Miner Halvar in the south pit',
            kind: 'set_flag',
            targetId: 'miner_halvar_safe',
            requiredCount: 1,
            waypoint: { mapId: 'cinderfall_quarry', x: 34, y: 26, label: 'Miner Halvar' },
          },
          {
            id: 'obj_jora',
            description: 'Rescue Miner Jora on the north ridge',
            kind: 'set_flag',
            targetId: 'miner_jora_safe',
            requiredCount: 1,
            waypoint: { mapId: 'cinderfall_quarry', x: 9, y: 6, label: 'Miner Jora' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Report the rescue to Foreman Dren.',
        objectives: [
          {
            id: 'obj_dren_done',
            description: 'Report to Foreman Dren',
            kind: 'set_flag',
            targetId: 'sq_lost_miners_done',
            requiredCount: 1,
            waypoint: { mapId: 'cinderfall_quarry', x: 12, y: 14, label: 'Foreman Dren' },
          },
        ],
      },
    ],
    reward: {
      xp: 290,
      gold: 280,
      items: [{ itemId: 'mat_ember_core', qty: 2 }, { itemId: 'con_sun_tonic', qty: 2 }],
    },
  },

  sq_ancient_forge: {
    id: 'sq_ancient_forge',
    title: 'The Star-Iron Anvil',
    category: 'side',
    giverName: 'Blacksmith Garret',
    region: 'Oakhaven Forge',
    recommendedLevel: 12,
    description:
      'Bring Garret one Smoldering Ember Core, one Glacier Frost Shard, and one Star-Iron Ingot to unlock Tier-4 Legendary weapon blueprints.',
    stages: [
      {
        index: 0,
        summary: 'Gather Ember Core, Frost Shard, and Star-Iron Ingot and speak with Blacksmith Garret.',
        objectives: [
          {
            id: 'obj_forge_unlock',
            description: 'Deliver rare alloys to Blacksmith Garret in Oakhaven',
            kind: 'set_flag',
            targetId: 'ancient_forge_unlocked',
            requiredCount: 1,
            waypoint: { mapId: 'oakhaven', x: 31, y: 10, label: 'Blacksmith Garret' },
          },
        ],
      },
    ],
    reward: {
      xp: 550,
      gold: 400,
      unlockCodexId: 'codex_star_iron',
    },
  },

  sq_lyra_grimoire: {
    id: 'sq_lyra_grimoire',
    title: "Lyra's Redacted Grimoire",
    category: 'character',
    giverName: 'Lyra Ashveil',
    region: 'Frostveil Abbey',
    recommendedLevel: 11,
    description:
      'Recover Lyra’s confiscated research treatise from Sister Mireille at Frostveil Abbey in Frostveil Pass.',
    stages: [
      {
        index: 0,
        summary: 'Speak with Sister Mireille outside Frostveil Abbey.',
        objectives: [
          {
            id: 'obj_grimoire',
            description: 'Reclaim Solstice Codex Volume II',
            kind: 'set_flag',
            targetId: 'sq_lyra_grimoire_done',
            requiredCount: 1,
            waypoint: { mapId: 'frostveil_pass', x: 36, y: 11, label: 'Sister Mireille' },
          },
        ],
      },
    ],
    reward: {
      xp: 480,
      gold: 350,
      items: [{ itemId: 'arm_astral_mantle', qty: 1 }, { itemId: 'con_astral_draught', qty: 1 }],
    },
  },

  sq_silent_bell: {
    id: 'sq_silent_bell',
    title: 'The Silent Abbey Bells',
    category: 'side',
    giverName: 'Abbot Celeste',
    region: 'Frostveil Pass',
    recommendedLevel: 11,
    description:
      'Ring all three frozen bells around Frostveil Abbey to break the silence hanging over the pass, then speak with Abbot Celeste.',
    stages: [
      {
        index: 0,
        summary: 'Ring the Dawn, Noon, and Dusk Bells around Frostveil Abbey.',
        objectives: [
          { id: 'obj_b1', description: 'Ring Dawn Bell', kind: 'set_flag', targetId: 'abbey_bell_1', requiredCount: 1, waypoint: { mapId: 'frostveil_pass', x: 27, y: 12, label: 'Dawn Bell' } },
          { id: 'obj_b2', description: 'Ring Noon Bell', kind: 'set_flag', targetId: 'abbey_bell_2', requiredCount: 1, waypoint: { mapId: 'frostveil_pass', x: 38, y: 12, label: 'Noon Bell' } },
          { id: 'obj_b3', description: 'Ring Dusk Bell', kind: 'set_flag', targetId: 'abbey_bell_3', requiredCount: 1, waypoint: { mapId: 'frostveil_pass', x: 33, y: 14, label: 'Dusk Bell' } },
        ],
      },
      {
        index: 1,
        summary: 'Return to Abbot Celeste.',
        objectives: [
          { id: 'obj_celeste', description: 'Speak with Abbot Celeste', kind: 'set_flag', targetId: 'sq_silent_bell_done', requiredCount: 1, waypoint: { mapId: 'frostveil_pass', x: 32, y: 9, label: 'Abbot Celeste' } },
        ],
      },
    ],
    reward: {
      xp: 450,
      gold: 380,
      items: [{ itemId: 'hlm_glacier_helm', qty: 1 }],
    },
  },

  sq_bram_debt: {
    id: 'sq_bram_debt',
    title: 'An Old Miner’s Debt',
    category: 'character',
    giverName: 'Bram Ironhollow',
    region: 'Cinderfall Quarry',
    recommendedLevel: 8,
    description:
      'Locate the collapsed timber bulkhead in deep Cinderfall Quarry to recover Bram’s fallen comrade Korr’s brass tag.',
    stages: [
      {
        index: 0,
        summary: 'Inspect the Collapsed Timber Bulkhead in southeast Cinderfall Quarry.',
        objectives: [
          {
            id: 'obj_bram_tag',
            description: "Recover Korr's Miner Tag",
            kind: 'set_flag',
            targetId: 'sq_bram_debt_done',
            requiredCount: 1,
            waypoint: { mapId: 'cinderfall_quarry', x: 39, y: 28, label: 'Collapsed Bulkhead' },
          },
        ],
      },
    ],
    reward: {
      xp: 420,
      gold: 300,
      items: [{ itemId: 'con_valor_draught', qty: 1 }, { itemId: 'key_bram_medal', qty: 1 }],
    },
  },

  sq_sunken_choir: {
    id: 'sq_sunken_choir',
    title: 'Lanterns of the Sunken Choir',
    category: 'side',
    giverName: 'Sister Vela',
    region: 'Drowned Mire',
    recommendedLevel: 13,
    description:
      'Relight all five marsh lanterns across the Drowned Mire to guide lost spirits home, then return to Sister Vela.',
    stages: [
      {
        index: 0,
        summary: 'Light all five Marsh Lanterns in Drowned Mire.',
        objectives: [
          { id: 'obj_l1', description: 'Light Marsh Lantern I', kind: 'set_flag', targetId: 'mire_lantern_1', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 6, y: 6, label: 'Lantern I' } },
          { id: 'obj_l2', description: 'Light Marsh Lantern II', kind: 'set_flag', targetId: 'mire_lantern_2', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 10, y: 24, label: 'Lantern II' } },
          { id: 'obj_l3', description: 'Light Marsh Lantern III', kind: 'set_flag', targetId: 'mire_lantern_3', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 24, y: 6, label: 'Lantern III' } },
          { id: 'obj_l4', description: 'Light Marsh Lantern IV', kind: 'set_flag', targetId: 'mire_lantern_4', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 25, y: 25, label: 'Lantern IV' } },
          { id: 'obj_l5', description: 'Light Marsh Lantern V', kind: 'set_flag', targetId: 'mire_lantern_5', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 5, y: 16, label: 'Lantern V' } },
        ],
      },
      {
        index: 1,
        summary: 'Speak with Sister Vela.',
        objectives: [
          { id: 'obj_vela', description: 'Report to Sister Vela', kind: 'set_flag', targetId: 'sq_sunken_choir_done', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 11, y: 13, label: 'Sister Vela' } },
        ],
      },
    ],
    reward: {
      xp: 600,
      gold: 500,
      items: [{ itemId: 'arm_astral_mantle', qty: 1 }],
      unlockCodexId: 'codex_drowned_choir',
    },
  },

  sq_sera_heist: {
    id: 'sq_sera_heist',
    title: 'Shadow Ledger Heist',
    category: 'character',
    giverName: 'Sera Nightwind',
    region: 'Tideworn Catacombs',
    recommendedLevel: 14,
    description:
      'Crack the sunken Order safe in the southwestern chamber of Tideworn Catacombs to recover the Shadow Ledger and awaken Sera & Kaelen’s Eclipse Nova Dual Tech.',
    stages: [
      {
        index: 0,
        summary: 'Open the Sunken Order Safe in southwest Tideworn Catacombs.',
        objectives: [
          {
            id: 'obj_sera_vault',
            description: 'Recover Shadow Ledger of Vaeloria',
            kind: 'set_flag',
            targetId: 'sq_sera_heist_done',
            requiredCount: 1,
            waypoint: { mapId: 'tideworn_catacombs', x: 5, y: 25, label: 'Sunken Order Safe' },
          },
        ],
      },
    ],
    reward: {
      xp: 640,
      gold: 550,
      items: [{ itemId: 'key_sera_ledger', qty: 1 }],
    },
  },

  sq_temporal_botanist: {
    id: 'sq_temporal_botanist',
    title: 'The Temporal Botanist',
    category: 'side',
    giverName: 'Botanist Maeve',
    region: 'Across Vaeloria',
    recommendedLevel: 6,
    description:
      'Harvest four rare stasis-blooming specimens—Moon-Dew Blossom, Ash-Crowned Fern, Rime-Orchid, and Midnight Lotus—for Botanist Maeve.',
    stages: [
      {
        index: 0,
        summary: 'Collect all four rare temporal flora specimens.',
        objectives: [
          { id: 'obj_fl1', description: 'Moon-Dew Blossom (Whispering Meadows)', kind: 'collect_item', targetId: 'key_botanist_meadow', requiredCount: 1, waypoint: { mapId: 'whispering_meadows', x: 11, y: 4, label: 'Moon-Dew' } },
          { id: 'obj_fl2', description: 'Ash-Crowned Fern (Cinderfall Quarry)', kind: 'collect_item', targetId: 'key_botanist_quarry', requiredCount: 1, waypoint: { mapId: 'cinderfall_quarry', x: 38, y: 11, label: 'Ash-Fern' } },
          { id: 'obj_fl3', description: 'Rime-Orchid (Frostveil Pass)', kind: 'collect_item', targetId: 'key_botanist_frost', requiredCount: 1, waypoint: { mapId: 'frostveil_pass', x: 39, y: 24, label: 'Rime-Orchid' } },
          { id: 'obj_fl4', description: 'Midnight Lotus (Drowned Mire)', kind: 'collect_item', targetId: 'key_botanist_mire', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 4, y: 27, label: 'Midnight Lotus' } },
        ],
      },
      {
        index: 1,
        summary: 'Return the botanical samples to Botanist Maeve in Whispering Meadows.',
        objectives: [
          { id: 'obj_maeve_done', description: 'Speak with Botanist Maeve', kind: 'set_flag', targetId: 'sq_temporal_botanist_done', requiredCount: 1, waypoint: { mapId: 'whispering_meadows', x: 12, y: 12, label: 'Botanist Maeve' } },
        ],
      },
    ],
    reward: {
      xp: 700,
      gold: 550,
      items: [{ itemId: 'con_chrono_nectar', qty: 2 }, { itemId: 'con_astral_draught', qty: 1 }],
      unlockCodexId: 'codex_botany_stasis',
    },
  },

  sq_ashen_bounties: {
    id: 'sq_ashen_bounties',
    title: 'Guild Bounty Contract: Five Terrors',
    category: 'bounty',
    giverName: 'Guild Clerk Vera',
    region: 'All Regions',
    recommendedLevel: 6,
    description:
      'Hunt down all five Elite Bounties marked across Vaeloria and report back to Guild Clerk Vera in Millbrook Crossing.',
    stages: [
      {
        index: 0,
        summary: 'Slay all five Elite Bounty targets across the realm.',
        objectives: [
          { id: 'obj_bo1', description: 'Defeat Gloomstalker Alpha (Meadows)', kind: 'set_flag', targetId: 'bounty_1_done', requiredCount: 1, waypoint: { mapId: 'whispering_meadows', x: 7, y: 5, label: 'Gloomstalker' } },
          { id: 'obj_bo2', description: 'Defeat Cinder Drake (Quarry)', kind: 'set_flag', targetId: 'bounty_2_done', requiredCount: 1, waypoint: { mapId: 'cinderfall_quarry', x: 33, y: 11, label: 'Cinder Drake' } },
          { id: 'obj_bo3', description: 'Defeat Frostbite Colossus (Frostveil)', kind: 'set_flag', targetId: 'bounty_3_done', requiredCount: 1, waypoint: { mapId: 'frostveil_pass', x: 7, y: 26, label: 'Frostbite Colossus' } },
          { id: 'obj_bo4', description: 'Defeat Mire-Crown Hydra (Mire)', kind: 'set_flag', targetId: 'bounty_4_done', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 7, y: 10, label: 'Mire Hydra' } },
          { id: 'obj_bo5', description: 'Defeat Clockwork Executioner (Wastes)', kind: 'set_flag', targetId: 'bounty_5_done', requiredCount: 1, waypoint: { mapId: 'ashen_wastes', x: 6, y: 29, label: 'Executioner' } },
        ],
      },
      {
        index: 1,
        summary: 'Claim the Grand Bounty purse from Guild Clerk Vera.',
        objectives: [
          { id: 'obj_bo_turnin', description: 'Return to Guild Clerk Vera', kind: 'set_flag', targetId: 'sq_ashen_bounties_done', requiredCount: 1, waypoint: { mapId: 'millbrook_crossing', x: 8, y: 23, label: 'Guild Clerk Vera' } },
        ],
      },
    ],
    reward: {
      xp: 1200,
      gold: 1400,
      items: [{ itemId: 'rel_breaker_ring', qty: 1 }],
    },
  },

  sq_cartographer: {
    id: 'sq_cartographer',
    title: "The Cartographer's Horizons",
    category: 'side',
    giverName: 'Cartographer Finn',
    region: 'All Regions',
    recommendedLevel: 4,
    description:
      'Survey all six scenic Vista overlooks across Vaeloria, then return to Cartographer Finn in Whispering Meadows.',
    stages: [
      {
        index: 0,
        summary: 'Survey all six Vista overlooks.',
        objectives: [
          { id: 'obj_v1', description: 'Survey Whispering Meadows Vista', kind: 'set_flag', targetId: 'vista_1_meadows', requiredCount: 1, waypoint: { mapId: 'whispering_meadows', x: 5, y: 4, label: 'Vista I' } },
          { id: 'obj_v2', description: 'Survey Cinderfall Quarry Vista', kind: 'set_flag', targetId: 'vista_2_quarry', requiredCount: 1, waypoint: { mapId: 'cinderfall_quarry', x: 33, y: 2, label: 'Vista II' } },
          { id: 'obj_v3', description: 'Survey Frostveil Pass Vista', kind: 'set_flag', targetId: 'vista_3_frostveil', requiredCount: 1, waypoint: { mapId: 'frostveil_pass', x: 6, y: 5, label: 'Vista III' } },
          { id: 'obj_v4', description: 'Survey Drowned Mire Vista', kind: 'set_flag', targetId: 'vista_4_mire', requiredCount: 1, waypoint: { mapId: 'drowned_mire', x: 3, y: 3, label: 'Vista IV' } },
          { id: 'obj_v5', description: 'Survey Ashen Wastes Vista', kind: 'set_flag', targetId: 'vista_5_wastes', requiredCount: 1, waypoint: { mapId: 'ashen_wastes', x: 40, y: 4, label: 'Vista V' } },
          { id: 'obj_v6', description: 'Survey Glass Spire Vista', kind: 'set_flag', targetId: 'vista_6_spire', requiredCount: 1, waypoint: { mapId: 'glass_spire', x: 37, y: 24, label: 'Vista VI' } },
        ],
      },
      {
        index: 1,
        summary: 'Report to Cartographer Finn.',
        objectives: [
          { id: 'obj_finn_done', description: 'Deliver atlas notes to Cartographer Finn', kind: 'set_flag', targetId: 'sq_cartographer_done', requiredCount: 1, waypoint: { mapId: 'whispering_meadows', x: 21, y: 10, label: 'Cartographer Finn' } },
        ],
      },
    ],
    reward: {
      xp: 900,
      gold: 800,
      items: [{ itemId: 'rel_wayfinder_compass', qty: 1 }],
      unlockCodexId: 'codex_cartographer_atlas',
    },
  },

  sq_voices_static: {
    id: 'sq_voices_static',
    title: 'Voices in the Static',
    category: 'side',
    giverName: 'Ex-Inquisitor Krell',
    region: 'Ashen Wastes',
    recommendedLevel: 16,
    description:
      'Meet Ex-Inquisitor Krell in the eastern Ashen Wastes and obtain the Sovereign Dampening Key to weaken Malakor’s resonance shields atop the Sundial Crown.',
    stages: [
      {
        index: 0,
        summary: 'Speak with Ex-Inquisitor Krell and claim the Sovereign Dampening Key.',
        objectives: [
          {
            id: 'obj_krell',
            description: 'Receive the Sovereign Dampening Key from Krell',
            kind: 'set_flag',
            targetId: 'sq_voices_static_done',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 41, y: 25, label: 'Ex-Inquisitor Krell' },
          },
        ],
      },
    ],
    reward: {
      xp: 700,
      gold: 500,
      items: [{ itemId: 'key_defector_cipher', qty: 1 }, { itemId: 'con_chrono_nectar', qty: 1 }],
    },
  },

  sq_kaelen_lineage: {
    id: 'sq_kaelen_lineage',
    title: 'Bloodline of the First Hour',
    category: 'character',
    giverName: 'Kaelen Voss',
    region: 'Ashen Wastes Obelisk',
    recommendedLevel: 17,
    description:
      'Investigate the First Keeper Obelisk in the southeastern Ashen Wastes to awaken the true form of Kaelen’s Chrono-Blade.',
    stages: [
      {
        index: 0,
        summary: 'Inspect the First Keeper Obelisk in southeast Ashen Wastes.',
        objectives: [
          {
            id: 'obj_obelisk',
            description: 'Awaken Kaelen’s lineage at the First Keeper Obelisk',
            kind: 'set_flag',
            targetId: 'sq_kaelen_lineage_done',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 39, y: 29, label: 'First Keeper Obelisk' },
          },
        ],
      },
    ],
    reward: {
      xp: 850,
      gold: 400,
      items: [{ itemId: 'wpn_kaelen_dawnbreaker', qty: 1 }],
      unlockCodexId: 'codex_kaelen_heritage',
    },
  },

  sq_supply_line: {
    id: 'sq_supply_line',
    title: 'Holding the Ashen Supply Line',
    category: 'side',
    giverName: 'Master Merchant Hal',
    region: 'Ashen Wastes',
    recommendedLevel: 16,
    description:
      'Clear the Order Roadblock Platoon guarding the eastern road in the Ashen Wastes so Master Merchant Hal can unpack Tier-4 supplies.',
    stages: [
      {
        index: 0,
        summary: 'Defeat the Roadblock Platoon on the eastern Ashen Wastes road.',
        objectives: [
          {
            id: 'obj_roadblock',
            description: 'Clear the Roadblock Platoon',
            kind: 'set_flag',
            targetId: 'supply_road_cleared',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 34, y: 17, label: 'Roadblock Platoon' },
          },
        ],
      },
      {
        index: 1,
        summary: 'Report to Master Merchant Hal.',
        objectives: [
          {
            id: 'obj_hal_done',
            description: 'Inform Master Merchant Hal',
            kind: 'set_flag',
            targetId: 'sq_supply_line_done',
            requiredCount: 1,
            waypoint: { mapId: 'ashen_wastes', x: 16, y: 26, label: 'Master Merchant Hal' },
          },
        ],
      },
    ],
    reward: {
      xp: 720,
      gold: 650,
      items: [{ itemId: 'mat_star_iron', qty: 1 }],
    },
  },

  sq_three_sundials: {
    id: 'sq_three_sundials',
    title: 'Riddle of the Three Sundials',
    category: 'side',
    giverName: 'Tinkerer Orin',
    region: 'Ruins, Sanctum & Catacombs',
    recommendedLevel: 14,
    description:
      'Solve the three ancient Sundial Riddles hidden inside the Sunlit Ruins, Glacier Sanctum, and Tideworn Catacombs to forge the Obsidian Vault Key.',
    stages: [
      {
        index: 0,
        summary: 'Solve all three Sundial Riddle pedestals.',
        objectives: [
          { id: 'obj_r1', description: 'Solve First Riddle (Sunlit Ruins)', kind: 'set_flag', targetId: 'riddle_1_solved', requiredCount: 1, waypoint: { mapId: 'sunlit_ruins', x: 38, y: 4, label: 'Riddle I' } },
          { id: 'obj_r2', description: 'Solve Second Riddle (Glacier Sanctum)', kind: 'set_flag', targetId: 'riddle_2_solved', requiredCount: 1, waypoint: { mapId: 'glacier_sanctum', x: 35, y: 5, label: 'Riddle II' } },
          { id: 'obj_r3', description: 'Solve Third Riddle (Tideworn Catacombs)', kind: 'set_flag', targetId: 'riddle_3_solved', requiredCount: 1, waypoint: { mapId: 'tideworn_catacombs', x: 36, y: 25, label: 'Riddle III' } },
        ],
      },
      {
        index: 1,
        summary: 'Return to Tinkerer Orin in Millbrook Crossing to assemble the Obsidian Vault Key.',
        objectives: [
          { id: 'obj_orin_key', description: 'Assemble the Obsidian Vault Key with Orin', kind: 'set_flag', targetId: 'obsidian_key_owned', requiredCount: 1, waypoint: { mapId: 'millbrook_crossing', x: 10, y: 9, label: 'Tinkerer Orin' } },
        ],
      },
    ],
    reward: {
      xp: 900,
      gold: 750,
      items: [{ itemId: 'key_obsidian_key', qty: 1 }],
      unlockCodexId: 'codex_obsidian_vault',
    },
  },

  sq_obsidian_vault: {
    id: 'sq_obsidian_vault',
    title: 'The Sealed Zero-Hour',
    category: 'bounty',
    giverName: 'Tinkerer Orin',
    region: 'Obsidian Vault',
    recommendedLevel: 21,
    description:
      'Use the Obsidian Vault Key at the western edge of the Ashen Wastes and vanquish the primordial Chronophage, Eater of Eras.',
    stages: [
      {
        index: 0,
        summary: 'Enter the Obsidian Vault and defeat Chronophage, Eater of Eras.',
        objectives: [
          {
            id: 'obj_superboss',
            description: 'Defeat Chronophage, Eater of Eras',
            kind: 'defeat_boss',
            targetId: 'enc_superboss_chronophage',
            requiredCount: 1,
            waypoint: { mapId: 'obsidian_vault', x: 18, y: 14, label: 'Chronophage' },
          },
        ],
      },
    ],
    reward: {
      xp: 2200,
      gold: 2500,
      items: [{ itemId: 'rel_void_heart', qty: 1 }],
    },
  },

  sq_songs_vaeloria: {
    id: 'sq_songs_vaeloria',
    title: 'Six Songs of Vaeloria',
    category: 'side',
    giverName: 'Bard Lyriel',
    region: 'All Regions',
    recommendedLevel: 10,
    description:
      'Attune all six Chrono-Chimes across Oakhaven, Millbrook, Crucible Depths, Glacier Sanctum, Tideworn Catacombs, and the Glass Spire for Bard Lyriel.',
    stages: [
      {
        index: 0,
        summary: 'Attune all six Chrono-Chimes across Vaeloria.',
        objectives: [
          { id: 'obj_ch1', description: 'Chime I (Oakhaven Bridge)', kind: 'set_flag', targetId: 'chime_1_found', requiredCount: 1, waypoint: { mapId: 'oakhaven', x: 17, y: 27, label: 'Chime I' } },
          { id: 'obj_ch2', description: 'Chime II (Millbrook Bridge)', kind: 'set_flag', targetId: 'chime_2_found', requiredCount: 1, waypoint: { mapId: 'millbrook_crossing', x: 22, y: 14, label: 'Chime II' } },
          { id: 'obj_ch3', description: 'Chime III (Crucible Depths)', kind: 'set_flag', targetId: 'chime_3_found', requiredCount: 1, waypoint: { mapId: 'crucible_depths', x: 20, y: 4, label: 'Chime III' } },
          { id: 'obj_ch4', description: 'Chime IV (Glacier Sanctum)', kind: 'set_flag', targetId: 'chime_4_found', requiredCount: 1, waypoint: { mapId: 'glacier_sanctum', x: 6, y: 5, label: 'Chime IV' } },
          { id: 'obj_ch5', description: 'Chime V (Tideworn Catacombs)', kind: 'set_flag', targetId: 'chime_5_found', requiredCount: 1, waypoint: { mapId: 'tideworn_catacombs', x: 11, y: 4, label: 'Chime V' } },
          { id: 'obj_ch6', description: 'Chime VI (Glass Spire)', kind: 'set_flag', targetId: 'chime_6_found', requiredCount: 1, waypoint: { mapId: 'glass_spire', x: 6, y: 24, label: 'Chime VI' } },
        ],
      },
      {
        index: 1,
        summary: 'Return to Bard Lyriel in Oakhaven Plaza.',
        objectives: [
          { id: 'obj_lyriel_done', description: 'Share the completed anthology with Bard Lyriel', kind: 'set_flag', targetId: 'sq_songs_vaeloria_done', requiredCount: 1, waypoint: { mapId: 'oakhaven', x: 23, y: 16, label: 'Bard Lyriel' } },
        ],
      },
    ],
    reward: {
      xp: 950,
      gold: 800,
      items: [{ itemId: 'rel_harmony_chime', qty: 1 }],
      unlockCodexId: 'codex_songs_vaeloria',
    },
  },
};
