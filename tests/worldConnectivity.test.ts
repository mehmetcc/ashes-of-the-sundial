import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/data/maps';
import { isTileWalkable } from '../src/data/maps/mapBuilder';
import { getEffectiveTiles } from '../src/engine/worldEngine';

function bfsReachableTiles(
  mapId: string,
  startX: number,
  startY: number,
  flags: Record<string, boolean>
): Set<string> {
  const map = MAPS[mapId];
  const tiles = getEffectiveTiles(map, flags);
  const visited = new Set<string>();
  const queue: Array<[number, number]> = [[Math.floor(startX), Math.floor(startY)]];
  visited.add(`${Math.floor(startX)},${Math.floor(startY)}`);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (queue.length > 0) {
    const [cx, cy] = queue.shift()!;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const key = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) continue;
      if (visited.has(key)) continue;
      if (!isTileWalkable(tiles[ny][nx])) continue;
      visited.add(key);
      queue.push([nx, ny]);
    }
  }
  return visited;
}

function isNearReachable(visited: Set<string>, x: number, y: number, radius = 1): boolean {
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (visited.has(`${Math.floor(x) + dx},${Math.floor(y) + dy}`)) {
        return true;
      }
    }
  }
  return false;
}

describe('World Connectivity & Reachability', () => {
  it('can traverse from Oakhaven start across all 14 maps with valid walkable portal landings', () => {
    const allFlags: Record<string, boolean> = {
      boss_sol_iv_defeated: true,
      boss_ignis_rex_defeated: true,
      act3_shards_complete: true,
      obsidian_key_owned: true,
      boss_vex_defeated: true,
      boss_malakor_defeated: true,
      ruins_mirror_1: true,
      ruins_mirror_2: true,
      ruins_mirror_3: true,
      crucible_valve_1: true,
      crucible_valve_2: true,
      glacier_prism_w: true,
      glacier_prism_e: true,
      catacomb_sluice_w: true,
      catacomb_sluice_e: true,
    };

    const visitedMaps = new Set<string>(['oakhaven']);
    const queue: Array<{ mapId: string; x: number; y: number }> = [
      { mapId: 'oakhaven', x: 20, y: 12 },
    ];

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const map = MAPS[cur.mapId];
      const reachable = bfsReachableTiles(cur.mapId, cur.x, cur.y, allFlags);

      // Every portal on this map must be reachable and land on a walkable tile
      for (const p of map.portals) {
        const portalReachable = isNearReachable(reachable, p.x + Math.floor(p.w / 2), p.y + Math.floor(p.h / 2), 1);
        expect(portalReachable, `Portal ${p.id} in ${map.id} should be reachable`).toBe(true);

        const targetMap = MAPS[p.targetMapId];
        const targetTiles = getEffectiveTiles(targetMap, allFlags);
        expect(
          isTileWalkable(targetTiles[p.targetY][p.targetX]),
          `Landing (${p.targetX},${p.targetY}) on ${p.targetMapId} from ${p.id} must be walkable`
        ).toBe(true);

        if (!visitedMaps.has(p.targetMapId)) {
          visitedMaps.add(p.targetMapId);
          queue.push({ mapId: p.targetMapId, x: p.targetX, y: p.targetY });
        }
      }

      // Verify all NPCs, chests, gather nodes, campfires, waystones, puzzles & roaming enemies are reachable
      for (const npc of map.npcs) {
        expect(isNearReachable(reachable, npc.x, npc.y, 1), `NPC ${npc.id} in ${map.id} reachable`).toBe(true);
      }
      for (const ch of map.chests) {
        expect(isNearReachable(reachable, ch.x, ch.y, 1), `Chest ${ch.id} in ${map.id} reachable`).toBe(true);
      }
      for (const gn of map.gatherNodes) {
        expect(isNearReachable(reachable, gn.x, gn.y, 1), `Gather ${gn.id} in ${map.id} reachable`).toBe(true);
      }
      for (const camp of map.campfires) {
        expect(isNearReachable(reachable, camp.x, camp.y, 1), `Campfire ${camp.id} in ${map.id} reachable`).toBe(true);
      }
      for (const ws of map.waystones) {
        expect(isNearReachable(reachable, ws.x, ws.y, 1), `Waystone ${ws.id} in ${map.id} reachable`).toBe(true);
      }
      for (const puz of map.puzzleNodes) {
        expect(isNearReachable(reachable, puz.x, puz.y, 1), `Puzzle ${puz.id} in ${map.id} reachable`).toBe(true);
      }
      for (const en of map.roamingEnemies) {
        expect(isNearReachable(reachable, en.x, en.y, 1), `Enemy ${en.id} in ${map.id} reachable`).toBe(true);
      }
    }

    expect(visitedMaps.size).toBe(14);
  });

  it('verifies dungeon puzzle gates block the boss room before puzzle flags and open afterward', () => {
    // Sunlit Ruins mirror gate
    const ruinsBefore = bfsReachableTiles('sunlit_ruins', 2, 15, {});
    expect(ruinsBefore.has('36,15')).toBe(false);
    const ruinsAfter = bfsReachableTiles('sunlit_ruins', 2, 15, {
      ruins_mirror_1: true,
      ruins_mirror_2: true,
      ruins_mirror_3: true,
    });
    expect(ruinsAfter.has('36,15')).toBe(true);

    // Crucible Depths valve bridge
    const crucibleBefore = bfsReachableTiles('crucible_depths', 2, 15, {});
    expect(crucibleBefore.has('37,15')).toBe(false);
    const crucibleAfter = bfsReachableTiles('crucible_depths', 2, 15, {
      crucible_valve_1: true,
      crucible_valve_2: true,
    });
    expect(crucibleAfter.has('37,15')).toBe(true);

    // Glacier Sanctum prism gate
    const glacierBefore = bfsReachableTiles('glacier_sanctum', 20, 27, {});
    expect(glacierBefore.has('21,6')).toBe(false);
    const glacierAfter = bfsReachableTiles('glacier_sanctum', 20, 27, {
      glacier_prism_w: true,
      glacier_prism_e: true,
    });
    expect(glacierAfter.has('21,6')).toBe(true);

    // Tideworn Catacombs sluice bridge
    const catBefore = bfsReachableTiles('tideworn_catacombs', 21, 2, {});
    expect(catBefore.has('21,25')).toBe(false);
    const catAfter = bfsReachableTiles('tideworn_catacombs', 21, 2, {
      catacomb_sluice_w: true,
      catacomb_sluice_e: true,
    });
    expect(catAfter.has('21,25')).toBe(true);
  });
});
