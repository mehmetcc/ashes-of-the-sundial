import { MAPS } from '../data/maps';
import { isTileWalkable } from '../data/maps/mapBuilder';
import { Direction } from '../types/core';
import { GameState } from '../types/save';
import {
  CampfireDef,
  ChestDef,
  GatherNodeDef,
  MapDef,
  NpcDef,
  PortalDef,
  PuzzleNodeDef,
  RoamingEnemyDef,
  TileType,
  WaystoneDef,
} from '../types/world';

export interface FollowerSnapshot {
  x: number;
  y: number;
  dir: Direction;
}

export interface RoamingRuntime {
  id: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  dir: Direction;
  patrolAngle: number;
  aggro: boolean;
}

export type InteractableTarget =
  | { kind: 'npc'; npc: NpcDef; dist: number }
  | { kind: 'chest'; chest: ChestDef; dist: number }
  | { kind: 'gather'; node: GatherNodeDef; dist: number }
  | { kind: 'puzzle'; puzzle: PuzzleNodeDef; dist: number }
  | { kind: 'campfire'; campfire: CampfireDef; dist: number }
  | { kind: 'waystone'; waystone: WaystoneDef; dist: number }
  | { kind: 'locked_portal'; portal: PortalDef; dist: number };

export function getEffectiveTiles(map: MapDef, flags: Record<string, boolean>): TileType[][] {
  const tiles = map.tiles.map((row) => [...row]);
  for (const puz of map.puzzleNodes) {
    if (!puz.unlocksTiles) continue;
    for (const ut of puz.unlocksTiles) {
      if (ut.requireAllFlags.every((f) => Boolean(flags[f]))) {
        if (ut.y >= 0 && ut.y < map.height && ut.x >= 0 && ut.x < map.width) {
          tiles[ut.y][ut.x] = ut.newTile;
        }
      }
    }
  }
  return tiles;
}

export function isPositionWalkable(
  map: MapDef,
  tiles: TileType[][],
  x: number,
  y: number,
  flags: Record<string, boolean>,
  halfBox = 0.3
): boolean {
  const corners: Array<[number, number]> = [
    [x - halfBox, y - halfBox],
    [x + halfBox, y - halfBox],
    [x - halfBox, y + halfBox],
    [x + halfBox, y + halfBox],
  ];
  for (const [cx, cy] of corners) {
    const tx = Math.floor(cx);
    const ty = Math.floor(cy);
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return false;
    if (!isTileWalkable(tiles[ty][tx])) return false;

    // Collide cleanly with active NPCs
    for (const npc of map.npcs) {
      if (npc.appearFlag && !flags[npc.appearFlag]) continue;
      if (npc.hideFlag && flags[npc.hideFlag]) continue;
      if (Math.abs(cx - (npc.x + 0.5)) < 0.36 && Math.abs(cy - (npc.y + 0.5)) < 0.36) {
        return false;
      }
    }
  }
  return true;
}

export function getVisibleNpcs(map: MapDef, flags: Record<string, boolean>): NpcDef[] {
  return map.npcs.filter((n) => {
    if (n.appearFlag && !flags[n.appearFlag]) return false;
    if (n.hideFlag && flags[n.hideFlag]) return false;
    return true;
  });
}

export function getActiveRoamingEnemies(
  map: MapDef,
  state: GameState
): RoamingEnemyDef[] {
  return map.roamingEnemies.filter((en) => {
    if (en.appearFlag && !state.flags[en.appearFlag]) return false;
    if (en.hideFlag && state.flags[en.hideFlag]) return false;
    const respawnAt = state.defeatedRoamingCooldowns[en.id];
    if (respawnAt && state.playTimeSeconds < respawnAt) return false;
    return true;
  });
}

export function findNearestInteractable(state: GameState): InteractableTarget | null {
  const map = MAPS[state.mapId];
  if (!map) return null;

  const px = state.playerX;
  const py = state.playerY;
  const candidates: InteractableTarget[] = [];

  for (const npc of getVisibleNpcs(map, state.flags)) {
    const dist = Math.hypot(px - (npc.x + 0.5), py - (npc.y + 0.5));
    if (dist <= 1.65) candidates.push({ kind: 'npc', npc, dist });
  }

  for (const chest of map.chests) {
    if (state.openedChests.includes(chest.id)) continue;
    const dist = Math.hypot(px - (chest.x + 0.5), py - (chest.y + 0.5));
    if (dist <= 1.55) candidates.push({ kind: 'chest', chest, dist });
  }

  for (const node of map.gatherNodes) {
    const cd = state.gatheredCooldowns[node.id];
    if (cd && state.playTimeSeconds < cd) continue;
    const dist = Math.hypot(px - (node.x + 0.5), py - (node.y + 0.5));
    if (dist <= 1.55) candidates.push({ kind: 'gather', node, dist });
  }

  for (const puz of map.puzzleNodes) {
    const dist = Math.hypot(px - (puz.x + 0.5), py - (puz.y + 0.5));
    if (dist <= 1.65) candidates.push({ kind: 'puzzle', puzzle: puz, dist });
  }

  for (const camp of map.campfires) {
    const dist = Math.hypot(px - (camp.x + 0.5), py - (camp.y + 0.5));
    if (dist <= 1.65) candidates.push({ kind: 'campfire', campfire: camp, dist });
  }

  for (const ws of map.waystones) {
    const dist = Math.hypot(px - (ws.x + 0.5), py - (ws.y + 0.5));
    if (dist <= 1.65) candidates.push({ kind: 'waystone', waystone: ws, dist });
  }

  for (const portal of map.portals) {
    if (portal.requireFlag && !state.flags[portal.requireFlag]) {
      const cx = portal.x + portal.w / 2;
      const cy = portal.y + portal.h / 2;
      const dist = Math.hypot(px - cx, py - cy);
      if (dist <= 1.8) candidates.push({ kind: 'locked_portal', portal, dist });
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.dist - b.dist);
  return candidates[0];
}

export function checkPortalCrossing(
  map: MapDef,
  x: number,
  y: number,
  flags: Record<string, boolean>
): { portal: PortalDef; isLocked: boolean } | null {
  for (const p of map.portals) {
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
      const locked = Boolean(p.requireFlag && !flags[p.requireFlag]);
      return { portal: p, isLocked: locked };
    }
  }
  return null;
}

export function stepPlayerMovement(
  map: MapDef,
  tiles: TileType[][],
  x: number,
  y: number,
  dir: Direction,
  vx: number,
  vy: number,
  dt: number,
  sprinting: boolean,
  flags: Record<string, boolean>
): { x: number; y: number; dir: Direction; moved: boolean } {
  if (vx === 0 && vy === 0) return { x, y, dir, moved: false };
  const len = Math.hypot(vx, vy);
  const nx = vx / len;
  const ny = vy / len;
  const speed = sprinting ? 7.6 : 5.1;

  let nextDir = dir;
  if (Math.abs(nx) >= Math.abs(ny)) {
    nextDir = nx > 0 ? 'right' : 'left';
  } else {
    nextDir = ny > 0 ? 'down' : 'up';
  }

  const dx = nx * speed * dt;
  const dy = ny * speed * dt;

  let finalX = x;
  let finalY = y;

  if (isPositionWalkable(map, tiles, x + dx, y, flags)) {
    finalX = x + dx;
  }
  if (isPositionWalkable(map, tiles, finalX, y + dy, flags)) {
    finalY = y + dy;
  }

  const moved = Math.hypot(finalX - x, finalY - y) > 0.001;
  return { x: finalX, y: finalY, dir: nextDir, moved };
}

export function stepRoamingEnemies(
  map: MapDef,
  tiles: TileType[][],
  runtimes: RoamingRuntime[],
  defs: RoamingEnemyDef[],
  playerX: number,
  playerY: number,
  dt: number,
  flags: Record<string, boolean>
): RoamingEnemyDef | null {
  for (const rt of runtimes) {
    const def = defs.find((d) => d.id === rt.id);
    if (!def) continue;

    const distToPlayer = Math.hypot(playerX - rt.x, playerY - rt.y);
    if (distToPlayer < 0.85) {
      return def;
    }

    if (def.isBoss || def.patrolRadius === 0) {
      continue; // Bosses stand proudly in their chamber until approached
    }

    if (distToPlayer < 4.8 && !map.isSafeZone) {
      rt.aggro = true;
      const dx = (playerX - rt.x) / Math.max(0.01, distToPlayer);
      const dy = (playerY - rt.y) / Math.max(0.01, distToPlayer);
      const speed = def.isElite ? 3.2 : 2.8;
      const nx = rt.x + dx * speed * dt;
      const ny = rt.y + dy * speed * dt;
      if (isPositionWalkable(map, tiles, nx, rt.y, flags, 0.25)) rt.x = nx;
      if (isPositionWalkable(map, tiles, rt.x, ny, flags, 0.25)) rt.y = ny;
      rt.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    } else {
      rt.aggro = false;
      rt.patrolAngle += dt * 0.9;
      const tx = rt.homeX + Math.cos(rt.patrolAngle) * def.patrolRadius;
      const ty = rt.homeY + Math.sin(rt.patrolAngle) * def.patrolRadius;
      const d = Math.hypot(tx - rt.x, ty - rt.y);
      if (d > 0.1) {
        const nx = rt.x + ((tx - rt.x) / d) * 1.4 * dt;
        const ny = rt.y + ((ty - rt.y) / d) * 1.4 * dt;
        if (isPositionWalkable(map, tiles, nx, rt.y, flags, 0.25)) rt.x = nx;
        if (isPositionWalkable(map, tiles, rt.x, ny, flags, 0.25)) rt.y = ny;
      }
    }
  }
  return null;
}
