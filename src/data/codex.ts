export interface CodexEntry {
  id: string;
  title: string;
  category: 'chronicle' | 'faction' | 'magic' | 'song';
  subtitle: string;
  body: string;
  unlockedByDefault?: boolean;
}

export const CODEX_ENTRIES: CodexEntry[] = [
  {
    id: 'codex_sundial_pact',
    title: 'The Grand Sundial of Vaeloria',
    category: 'chronicle',
    subtitle: 'Founding Era — Year 0',
    unlockedByDefault: true,
    body:
      'Before the valleys bore names or stone roads stitched the lowlands to the snowline, Vaeloria endured a century of fractured seasons—winters that swallowed harvests in July and summers that cracked riverbeds to powder.\n\n' +
      'To bind the turning sky in mercy, the First Keepers raised the Glass Spire above the central plateau and cast the Grand Sundial at its crown. Four auxiliary Shards—Sun, Crucible, Glacier, and Tide—were anchored across the realm to govern growth, hearthfire, slumber, and renewal in steady cadence.\n\n' +
      'Yet the Keepers etched a quiet warning into the base of the gnomon: the Sundial was built to keep time moving, never to hoard it. Whoever forgets that light requires shadow forgets why the dial was made.',
  },
  {
    id: 'codex_stopped_shadow',
    title: 'The Stopped Shadow',
    category: 'chronicle',
    subtitle: 'Present Day — 11:58',
    unlockedByDefault: true,
    body:
      'Three weeks ago, at two minutes before noon, every shadow across Oakhaven drew itself tight against stone and refused to budge. Pendulums halted mid-swing; millwheels groaned to a crawl as if the river had thickened into amber.\n\n' +
      'The strangeness did not arrive with thunder, only an eerie hush. Baker Bryn’s loaves stopped rising halfway to crust, orchard buds hung half-unfurled on windless boughs, and the brass sundial at the square turned cold to the touch.\n\n' +
      'Far worse, old Keeper wards buried beneath the Sunlit Ruins began waking out of sequence—mistaking the frozen noon for an ancient trespass and striking at anyone who walks beneath the amber sky.',
  },
  {
    id: 'codex_ashen_order',
    title: 'The Ashen Order',
    category: 'faction',
    subtitle: 'Edicts of High Archon Malakor',
    unlockedByDefault: true,
    body:
      'Founded in the grieving years after the Cinderfall Collapse, the Ashen Order began as a monastic fellowship devoted to preserving memory and tending the bereaved along the quarry roads.\n\n' +
      'Under High Archon Malakor, however, mourning curdled into doctrine. Malakor preached that motion is only another word for decay—that every war, famine, and farewell is born from the tyranny of the next hour.\n\n' +
      'By severing the four Sundial Shards and anchoring the realm at the threshold of noon, the Order seeks to lock Vaeloria into painless, unaging stillness—no matter how many tomorrows must be burned to hold the clock at bay.',
  },
  {
    id: 'codex_oakhaven_wardens',
    title: 'Keepers of Oakhaven',
    category: 'faction',
    subtitle: 'Oakhaven Town Records',
    body:
      'Long after the Glass Spire closed its gates to common folk, the quiet southern town of Oakhaven kept faith with the old sundial covenant. For nine generations, the Voss lineage tended the square’s brass gnomon and oiled its teeth against the mountain frost.\n\n' +
      'Most travelers assumed Oakhaven’s sundial was merely a village monument—a decorative heirloom left over from founding ballads. In truth, it is a tuning fork cast from the same Star-Iron vein as the Crown itself.\n\n' +
      'Elder Rowan’s ledgers record that whenever a Spire Keeper grows proud, the southern dial trembles first, waking the heir’s blade to remind the crown of the valley below.',
  },
  {
    id: 'codex_first_warden',
    title: 'Tablet I: Sol-IV and the Noon Oath',
    category: 'magic',
    subtitle: 'Sunlit Ruins Inscription',
    body:
      '"Time is not a cage of brass; it is a river that wears stone into beauty. Should a Keeper ever strike the hour to freeze the world, let the heir shatter the pin."\n\n' +
      'Archivist Aldous’s translation of the three Astral Tablets reveals that the First Keepers anticipated the temptation of stasis. Even Sol-IV, greatest of the brass wardens, was never meant to seal the Sunlit Ruins against Oakhaven’s bloodline.\n\n' +
      'The Noon Oath bound every Warden to honor change—even grief—above tyranny. Only when severed from the Sun Shard’s living warmth did Sol-IV’s directives collapse into rigid hostility.',
  },
  {
    id: 'codex_cinderfall_collapse',
    title: 'The Cinderfall Collapse',
    category: 'chronicle',
    subtitle: 'Eight Years Prior',
    body:
      'Eight winters past, deep excavation teams in Cinderfall Quarry struck an uncharted magma conduit feeding the Crucible Depths. Superheated steam sheared through the lower gallery in seconds, buckling iron props like dry reeds.\n\n' +
      'Watchman Bram Ironhollow stood alone against the collapsing timber bulkhead of Shaft Seven, bracing the frame with shield and shoulder until forty miners scrambled up the hoist ropes to clean air.\n\n' +
      'His squadmate Korr stayed behind to sever the final counterweight pin so the shaft would not drag the lift down with it. Millbrook still rings an anvil chime each anniversary—and Bram still carries the weight of every breath he kept.',
  },
  {
    id: 'codex_star_iron',
    title: 'Metallurgy of Star-Iron',
    category: 'magic',
    subtitle: 'Forging Treatise',
    body:
      'Ordinary valley iron obeys fire and hammer, yet yields brittle when struck against temporal stasis wards. True Star-Iron—harvested from ancient sky-fall seams—requires a paradoxical quench: volcanic ember on the first breath, unmelting glacier crystal on the second.\n\n' +
      'When balanced between those extremes, the alloy retains a faint harmonic hum, capable of severing Ashen Order barriers without shattering its wielder’s wrist.\n\n' +
      'Blacksmith Garret’s recovered blueprints preserve the First Keepers’ ratios, proving that only steel shaped by both warmth and winter can cut through frozen hours.',
  },
  {
    id: 'codex_vaelis_schism',
    title: 'Schism of the Glass Spire',
    category: 'faction',
    subtitle: 'Lyra’s Redacted Archive',
    body:
      'Years before the Stopped Shadow, Arch-Inquisitor Vaelis was the gentlest lecturer in the Glass Spire’s east wing. He taught young Lyra Ashveil how to weigh daylight through prisms and reminded every acolyte that alchemy existed to mend, never to command.\n\n' +
      'Everything changed when a wasting frost-fever claimed his younger sister’s lungs. High Archon Malakor offered Vaelis an impossible bargain: slow the Spire’s auxiliary prism until the girl’s final breath stretched into years.\n\n' +
      'When Lyra discovered that Vaelis’s stasis calculations bled warmth from the surrounding valleys, she stole the Solstice Codex and fled south—leaving her mentor trapped behind walls of ice and regret.',
  },
  {
    id: 'codex_drowned_choir',
    title: 'Hymn of the Drowned Mire',
    category: 'chronicle',
    subtitle: 'Vaeloria Marsh Folklore',
    body:
      'Before the western sluiceways gave way and drowned the lowland roads, five lantern-priests walked the stone causeways each dusk, swinging bronze bells to guide copper barges safely through the fog.\n\n' +
      'When the floodwaters rose during the First Schism, the priests stayed at their posts until the marsh claimed stone and bell alike. Travelers swear that on windless nights, bog-lanterns flicker where the old shrines sank.\n\n' +
      'Reigniting those five beacons does not resurrect the dead—it lays their duty to rest, returning honest starlight to waters too long haunted by stagnant mist.',
  },
  {
    id: 'codex_obsidian_vault',
    title: 'The Sealed Zero-Hour',
    category: 'magic',
    subtitle: 'Forbidden Chronology',
    body:
      'Older than the Glass Spire, older even than the First Keepers’ oaths, the Obsidian Vault beneath the Ashen Wastes was never built as a treasury. It is a prison carved out of midnight basalt to starve a nameless appetite.\n\n' +
      'Within sleeps the Chronophage—a primordial parasite that feeds not on flesh or gold, but on unlived tomorrows, unspooling centuries into cold violet ash whenever its jaws unhinge.\n\n' +
      'The Three Sundial Riddles were devised as a triple lock so that only minds nimble enough to respect shadow, flame, and time could ever turn the vault’s key.',
  },
  {
    id: 'codex_cartographer_atlas',
    title: 'Wayfinder’s Six Horizons',
    category: 'chronicle',
    subtitle: 'Guild Survey Notes',
    body:
      'Cartographer Finn’s master survey links six high stone overlooks stretching from Whispering Meadows through Cinderfall’s ridge, Frostveil’s snowcrest, the Mire’s watchtower, the Ashen rim, and the Glass Spire’s lower terrace.\n\n' +
      'When plotted on parchment, the six sightlines converge cleanly upon the Grand Sundial Crown—demonstrating that Vaeloria’s builders shaped roads and mountain beacons around a single shared noon.\n\n' +
      'Even in eras of division, every valley looks toward the same sky.',
  },
  {
    id: 'codex_kaelen_heritage',
    title: 'Bloodline of the First Hour',
    category: 'faction',
    subtitle: 'Private Ledger of Elder Rowan',
    body:
      'Twenty summers ago, a hooded courier staggered into Oakhaven beneath a bruised autumn sky, laying an infant wrapped in Spire silk at the base of the brass sundial before vanishing north into the mist.\n\n' +
      'Beside the child rested a fractured Star-Iron blade etched with gear-teeth no village smith could replicate. Elder Rowan’s son raised the boy as Kaelen Voss, teaching him honest woodwork, watch-craft, and patience.\n\n' +
      'At the First Keeper Obelisk in the Ashen Wastes, the stone itself recognized what Oakhaven always sensed in quiet pride: Kaelen carries the First Keeper’s blood not to rule the Sundial, but to answer for it.',
  },
  {
    id: 'codex_botany_stasis',
    title: 'Temporal Flora Compendium',
    category: 'magic',
    subtitle: 'Botanist Maeve’s Field Notes',
    body:
      'Where time eddies or fractures, ordinary roots wither—yet four rare blossoms thrive upon the turbulence. Moon-Dew drinks stagnant twilight in Whispering Meadows; Ash-Crowned Fern curls around volcanic vents in Cinderfall.\n\n' +
      'Higher still, the crystalline Rime-Orchid rings like glass in Frostveil Pass, while the Midnight Lotus floats untouched above the dark sluices of the Drowned Mire.\n\n' +
      'Distilled together, their oils form the Elixir of Unbroken Hours—proof that life finds stubborn ways to bloom even in the cracks of a halted world.',
  },
  {
    id: 'codex_songs_vaeloria',
    title: 'The Six Songs of Vaeloria',
    category: 'song',
    subtitle: 'Bardic Anthology',
    body:
      'Before ink and parchment reached the mountain passes, Keepers tuned six bronze Chrono-Chimes across the realm so every settlement might remember its cadence by ear.\n\n' +
      'Oakhaven’s chimes carry the warm harvest reel; Millbrook’s ring with iron hammer-time; Crucible’s hum like bellows; Frostveil’s shimmer like snow-bells; the Catacombs echo with sunken hymns; and the Glass Spire sings in high crystal chords.\n\n' +
      'Struck in sequence, the six melodies remind listeners that time is music: without rests, measures, and endings, there can be no song at all.',
  },
  {
    id: 'codex_break_tactics',
    title: 'Primer on Shield Breaking',
    category: 'magic',
    subtitle: 'Tactical Field Manual',
    body:
      'Every dangerous sentinel and Ashen champion reinforces their stance with layered temporal shields. Brute force alone glances off those wards until the underlying resonance cracks.\n\n' +
      'By probing and striking an enemy’s elemental or weapon weaknesses—Blade, Pierce, Flame, Frost, Volt, or Astral—each hit fractures a shield pip. Shattering the final shield plunges the foe into BREAK, cancelling telegraphed ultimates and amplifying all follow-up damage by 50%.\n\n' +
      'Watch closely when a boss draws breath or gathers charge: breaking their guard at the decisive instant turns certain ruin into an opening.',
  },
  {
    id: 'codex_final_choice',
    title: 'The Sovereign Paradox',
    category: 'chronicle',
    subtitle: 'Crown Threshold Inscription',
    body:
      'Carved along the inner rim of the Sundial Crown lies a confession left by the First Keepers themselves: even a benevolent clock becomes a chain if mortals believe their destiny is already written in brass.\n\n' +
      'Whoever reaches the Heart of the Grand Sundial with all four Shards restored holds two truths in their hands. Rekindling the Sundial heals the broken sky and restores Vaeloria’s seasons in full harmony.\n\n' +
      'Scattering its core to ash surrenders that gilded safety—trusting mortals, for the first time in history, to weather rain, harvest, grief, and dawn entirely on their own.',
  },
];
