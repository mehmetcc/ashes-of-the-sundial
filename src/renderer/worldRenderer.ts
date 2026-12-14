import { HERO_TEMPLATES } from '../data/heroes';
import { MAPS } from '../data/maps';
import { getActiveQuestWaypoint } from '../engine/questEngine';
import {
  FollowerSnapshot,
  getActiveRoamingEnemies,
  getEffectiveTiles,
  getVisibleNpcs,
  InteractableTarget,
  RoamingRuntime,
} from '../engine/worldEngine';
import { GameState } from '../types/save';
import { BIOME_PALETTES } from './palette';
import {
  drawEnemySprite,
  drawHumanoidSprite,
  drawTile,
  drawWorldProp,
  TILE_SIZE,
} from './spriteAtlas';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

const particles: Particle[] = Array.from({ length: 48 }, (_, i) => ({
  x: ((i * 197) % 1200) / 1200,
  y: ((i * 353) % 800) / 800,
  vx: ((i % 5) - 2) * 0.014,
  vy: -0.01 - (i % 4) * 0.008,
  size: 1.4 + (i % 3) * 0.8,
  alpha: 0.35 + (i % 5) * 0.12,
  phase: i * 1.17,
}));

const cameraCache: { mapId: string; x: number; y: number; initialized: boolean } = {
  mapId: '',
  x: 0,
  y: 0,
  initialized: false,
};

function drawRadialHalo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  innerColor: string,
  outerColor: string
): void {
  const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function renderOverworldCanvas(
  canvas: HTMLCanvasElement,
  state: GameState,
  followers: FollowerSnapshot[],
  roaming: RoamingRuntime[],
  nearestInteractable: InteractableTarget | null,
  timeSec: number,
  walkPhase: number
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const map = MAPS[state.mapId];
  if (!map) return;

  const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
  const viewW = canvas.clientWidth || 1024;
  const viewH = canvas.clientHeight || 640;
  if (canvas.width !== Math.floor(viewW * dpr) || canvas.height !== Math.floor(viewH * dpr)) {
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  const zoom = 1.45;
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, viewW, viewH);

  const worldPxW = map.width * TILE_SIZE;
  const worldPxH = map.height * TILE_SIZE;
  const camTargetX = state.playerX * TILE_SIZE - viewW / (2 * zoom);
  const camTargetY = state.playerY * TILE_SIZE - viewH / (2 * zoom);
  const clampedX = Math.max(0, Math.min(Math.max(0, worldPxW - viewW / zoom), camTargetX));
  const clampedY = Math.max(0, Math.min(Math.max(0, worldPxH - viewH / zoom), camTargetY));

  const dxCam = clampedX - cameraCache.x;
  const dyCam = clampedY - cameraCache.y;
  const distSq = dxCam * dxCam + dyCam * dyCam;

  if (!cameraCache.initialized || cameraCache.mapId !== state.mapId || distSq > TILE_SIZE * TILE_SIZE * 25) {
    cameraCache.mapId = state.mapId;
    cameraCache.x = clampedX;
    cameraCache.y = clampedY;
    cameraCache.initialized = true;
  } else {
    cameraCache.x += dxCam * 0.16;
    cameraCache.y += dyCam * 0.16;
  }

  const camX = cameraCache.x;
  const camY = cameraCache.y;

  ctx.save();
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  const tiles = getEffectiveTiles(map, state.flags);
  const startTx = Math.max(0, Math.floor(camX / TILE_SIZE) - 1);
  const endTx = Math.min(map.width - 1, Math.ceil((camX + viewW / zoom) / TILE_SIZE) + 1);
  const startTy = Math.max(0, Math.floor(camY / TILE_SIZE) - 1);
  const endTy = Math.min(map.height - 1, Math.ceil((camY + viewH / zoom) / TILE_SIZE) + 1);

  // Layer 1: Ground tiles
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      drawTile(ctx, tiles[ty][tx], tx, ty, tx * TILE_SIZE, ty * TILE_SIZE, timeSec);
    }
  }

  // Portal subtle floor markers
  for (const p of map.portals) {
    const cx = (p.x + p.w / 2) * TILE_SIZE;
    const cy = (p.y + p.h / 2) * TILE_SIZE;
    const isLocked = Boolean(p.requireFlag && !state.flags[p.requireFlag]);
    ctx.fillStyle = isLocked ? 'rgba(232, 85, 85, 0.24)' : 'rgba(234, 184, 92, 0.22)';
    ctx.fillRect(p.x * TILE_SIZE, p.y * TILE_SIZE, p.w * TILE_SIZE, p.h * TILE_SIZE);
    ctx.strokeStyle = isLocked ? 'rgba(255, 110, 110, 0.45)' : 'rgba(255, 224, 140, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(p.x * TILE_SIZE + 1, p.y * TILE_SIZE + 1, p.w * TILE_SIZE - 2, p.h * TILE_SIZE - 2);
    ctx.fillStyle = 'rgba(255, 232, 160, 0.9)';
    ctx.font = '600 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, cx, cy - 4);
  }

  // Props
  for (const prop of map.props) {
    const px = prop.x * TILE_SIZE + 16;
    const py = prop.y * TILE_SIZE + 16;
    drawWorldProp(ctx, prop.kind, px, py, timeSec);
  }

  // Waystones
  for (const ws of map.waystones) {
    const px = ws.x * TILE_SIZE + 16;
    const py = ws.y * TILE_SIZE + 16;
    const unlocked = state.unlockedWaystones.includes(ws.id);
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(px, py + 11, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = unlocked ? '#62c5f2' : '#576073';
    ctx.beginPath();
    ctx.moveTo(px, py - 16);
    ctx.lineTo(px + 9, py + 4);
    ctx.lineTo(px, py + 11);
    ctx.lineTo(px - 9, py + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#d9f6ff' : '#323845';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (unlocked) {
      drawRadialHalo(
        ctx,
        px,
        py,
        28 + pulse * 6,
        `rgba(98, 197, 242, ${0.28 + pulse * 0.14})`,
        'rgba(98, 197, 242, 0)'
      );
    }
  }

  // Campfires
  for (const camp of map.campfires) {
    const px = camp.x * TILE_SIZE + 16;
    const py = camp.y * TILE_SIZE + 16;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(px, py + 5, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5c4028';
    ctx.fillRect(px - 9, py + 2, 18, 5);
    ctx.fillStyle = '#3d2817';
    ctx.fillRect(px - 7, py + 4, 14, 3);
    const flicker = Math.sin(timeSec * 12 + px) * 2;
    ctx.fillStyle = '#eb6b40';
    ctx.beginPath();
    ctx.arc(px, py - 2, 7 + flicker * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(px, py - 3, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chests
  for (const ch of map.chests) {
    const opened = state.openedChests.includes(ch.id);
    const px = ch.x * TILE_SIZE + 16;
    const py = ch.y * TILE_SIZE + 16;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(px - 9, py + 5, 18, 3);
    ctx.fillStyle = opened ? '#594836' : ch.isRare ? '#eab85c' : '#9c6838';
    ctx.fillRect(px - 9, py - 7, 18, 13);
    ctx.fillStyle = opened ? '#423528' : ch.isRare ? '#ffd98a' : '#b87d46';
    ctx.fillRect(px - 9, py - 7, 18, 4);
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px - 9, py - 7, 18, 13);
    if (!opened) {
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(px - 2, py - 2, 4, 4);
    }
  }

  // Gather nodes
  for (const gn of map.gatherNodes) {
    const cd = state.gatheredCooldowns[gn.id];
    if (cd && state.playTimeSeconds < cd) continue;
    const px = gn.x * TILE_SIZE + 16;
    const py = gn.y * TILE_SIZE + 16;
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.5 + px);
    ctx.fillStyle =
      gn.kind === 'herb'
        ? '#5fd67a'
        : gn.kind === 'ore'
          ? '#a3b3cc'
          : gn.kind === 'crystal'
            ? '#70d6ff'
            : '#b48aff';
    ctx.beginPath();
    ctx.arc(px, py, 6.5 + pulse * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(px - 2, py - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Puzzle nodes
  for (const puz of map.puzzleNodes) {
    const active = Boolean(state.flags[puz.flagToSet]);
    const px = puz.x * TILE_SIZE + 16;
    const py = puz.y * TILE_SIZE + 16;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(px, py + 7, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = active ? '#ffd98a' : '#78849e';
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffffff' : '#2a3040';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (active) {
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Collect Y-sorted entities (NPCs, Roaming Enemies, Followers, Player)
  type RenderEnt = { y: number; draw: () => void };
  const entities: RenderEnt[] = [];

  for (const npc of getVisibleNpcs(map, state.flags)) {
    entities.push({
      y: npc.y + 0.5,
      draw: () =>
        drawHumanoidSprite(ctx, (npc.x + 0.5) * TILE_SIZE, (npc.y + 0.5) * TILE_SIZE, {
          bodyColor: npc.spriteColor,
          cloakColor: npc.cloakColor,
          hairColor: npc.hairColor,
          dir: npc.dir,
          walkPhase: 0,
          label: npc.name,
          questBadge: npc.questMarker,
        }),
    });
  }

  const activeDefs = getActiveRoamingEnemies(map, state);
  for (const rt of roaming) {
    const def = activeDefs.find((d) => d.id === rt.id);
    if (!def) continue;
    entities.push({
      y: rt.y,
      draw: () => {
        const scale = def.isBoss ? 1.55 : def.isElite ? 1.25 : 0.95;
        const bob = Math.sin(timeSec * 5 + rt.homeX) * 1.5;
        drawEnemySprite(
          ctx,
          rt.x * TILE_SIZE,
          rt.y * TILE_SIZE,
          def.spriteArchetype,
          def.primaryColor,
          def.isBoss ? '#ffd98a' : '#ff7b54',
          scale,
          bob
        );
        if (def.isBoss || def.isElite) {
          ctx.font = '700 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = def.isBoss ? '#ffd98a' : '#ff9c7a';
          ctx.fillText(def.name, rt.x * TILE_SIZE, rt.y * TILE_SIZE + 22);
        }
      },
    });
  }

  // Trailing followers
  state.partyOrder.slice(1).forEach((heroId, idx) => {
    const snap = followers[idx];
    if (!snap) return;
    const tpl = HERO_TEMPLATES[heroId];
    entities.push({
      y: snap.y,
      draw: () =>
        drawHumanoidSprite(ctx, snap.x * TILE_SIZE, snap.y * TILE_SIZE, {
          bodyColor: tpl.accentColor,
          cloakColor: '#2d374d',
          hairColor: heroId === 'lyra' ? '#e6c280' : heroId === 'bram' ? '#4f3a2e' : heroId === 'sera' ? '#1f1b2e' : '#4a3022',
          dir: snap.dir,
          walkPhase,
          heroId,
        }),
    });
  });

  // Player (Leader)
  const leaderId = state.partyOrder[0];
  const leaderTpl = HERO_TEMPLATES[leaderId];
  entities.push({
    y: state.playerY,
    draw: () =>
      drawHumanoidSprite(ctx, state.playerX * TILE_SIZE, state.playerY * TILE_SIZE, {
        bodyColor: leaderTpl.accentColor,
        cloakColor: '#243a5e',
        hairColor: leaderId === 'lyra' ? '#e6c280' : leaderId === 'bram' ? '#4f3a2e' : leaderId === 'sera' ? '#1f1b2e' : '#4a3022',
        dir: state.playerDir,
        walkPhase,
        heroId: leaderId,
      }),
  });

  entities.sort((a, b) => a.y - b.y);
  for (const e of entities) e.draw();

  // Layer 2: Warm radial light halos around emissive props, campfires, waystones, & active puzzle nodes
  for (const prop of map.props) {
    const px = prop.x * TILE_SIZE + 16;
    const py = prop.y * TILE_SIZE + 16;
    if (prop.kind === 'lamp') {
      const flick = 0.36 + 0.08 * Math.sin(timeSec * 7 + px);
      drawRadialHalo(ctx, px, py - 12, 54, `rgba(255, 208, 112, ${flick})`, 'rgba(255, 208, 112, 0)');
    } else if (prop.kind === 'crystal_pillar') {
      const pulse = 0.25 + 0.08 * Math.sin(timeSec * 3 + py);
      drawRadialHalo(ctx, px, py - 4, 48, `rgba(110, 212, 255, ${pulse})`, 'rgba(110, 212, 255, 0)');
    } else if (prop.kind === 'sundial_monument') {
      drawRadialHalo(ctx, px, py, 44, 'rgba(255, 224, 140, 0.2)', 'rgba(255, 224, 140, 0)');
    }
  }

  for (const camp of map.campfires) {
    const px = camp.x * TILE_SIZE + 16;
    const py = camp.y * TILE_SIZE + 16;
    const flick = 0.42 + 0.1 * Math.sin(timeSec * 10 + px);
    drawRadialHalo(ctx, px, py - 2, 74 + Math.sin(timeSec * 8) * 4, `rgba(255, 148, 66, ${flick})`, 'rgba(255, 148, 66, 0)');
  }

  for (const ws of map.waystones) {
    if (!state.unlockedWaystones.includes(ws.id)) continue;
    const px = ws.x * TILE_SIZE + 16;
    const py = ws.y * TILE_SIZE + 16;
    const pulse = 0.28 + 0.12 * Math.sin(timeSec * 3.2);
    drawRadialHalo(ctx, px, py, 56, `rgba(98, 197, 242, ${pulse})`, 'rgba(98, 197, 242, 0)');
  }

  for (const puz of map.puzzleNodes) {
    if (!state.flags[puz.flagToSet]) continue;
    const px = puz.x * TILE_SIZE + 16;
    const py = puz.y * TILE_SIZE + 16;
    const pulse = 0.3 + 0.1 * Math.sin(timeSec * 3.5 + px);
    drawRadialHalo(ctx, px, py, 46, `rgba(255, 217, 138, ${pulse})`, 'rgba(255, 217, 138, 0)');
  }

  // Floating [E] prompt above nearest interactable
  if (nearestInteractable) {
    let tx = state.playerX;
    let ty = state.playerY;
    let label = 'Interact';
    if (nearestInteractable.kind === 'npc') {
      tx = nearestInteractable.npc.x + 0.5;
      ty = nearestInteractable.npc.y + 0.5;
      label = `[E] Talk: ${nearestInteractable.npc.name}`;
    } else if (nearestInteractable.kind === 'chest') {
      tx = nearestInteractable.chest.x + 0.5;
      ty = nearestInteractable.chest.y + 0.5;
      label = '[E] Open Chest';
    } else if (nearestInteractable.kind === 'gather') {
      tx = nearestInteractable.node.x + 0.5;
      ty = nearestInteractable.node.y + 0.5;
      label = `[E] Gather ${nearestInteractable.node.label}`;
    } else if (nearestInteractable.kind === 'puzzle') {
      tx = nearestInteractable.puzzle.x + 0.5;
      ty = nearestInteractable.puzzle.y + 0.5;
      label = `[E] ${nearestInteractable.puzzle.label}`;
    } else if (nearestInteractable.kind === 'campfire') {
      tx = nearestInteractable.campfire.x + 0.5;
      ty = nearestInteractable.campfire.y + 0.5;
      label = '[E] Rest at Campfire';
    } else if (nearestInteractable.kind === 'waystone') {
      tx = nearestInteractable.waystone.x + 0.5;
      ty = nearestInteractable.waystone.y + 0.5;
      label = '[E] Waystone Fast Travel';
    } else if (nearestInteractable.kind === 'locked_portal') {
      tx = nearestInteractable.portal.x + nearestInteractable.portal.w / 2;
      ty = nearestInteractable.portal.y + nearestInteractable.portal.h / 2;
      label = `[E] Inspect ${nearestInteractable.portal.label}`;
    }

    const px = tx * TILE_SIZE;
    const py = ty * TILE_SIZE - 26 + Math.sin(timeSec * 5) * 2;
    ctx.font = '700 10px sans-serif';
    const w = ctx.measureText(label).width + 14;
    ctx.fillStyle = 'rgba(13, 16, 23, 0.92)';
    ctx.fillRect(px - w / 2, py - 12, w, 18);
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 1;
    ctx.strokeRect(px - w / 2, py - 12, w, 18);
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(label, px, py);
  }

  ctx.restore(); // end camera transform

  // Ambient biome tint + subtle directional sunlight & edge vignette
  const pal = BIOME_PALETTES[map.biome];
  ctx.fillStyle = pal.ambientTint;
  ctx.fillRect(0, 0, viewW, viewH);

  const sunGrad = ctx.createLinearGradient(0, 0, viewW * 0.85, viewH * 0.85);
  sunGrad.addColorStop(0, pal.horizonGlow);
  sunGrad.addColorStop(0.45, 'rgba(0,0,0,0)');
  sunGrad.addColorStop(1, 'rgba(6, 8, 14, 0.32)');
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.globalAlpha = 1;

  // Biome-specific ambient particle behaviors
  if (map.ambientParticles !== 'none') {
    for (const pt of particles) {
      let x = 0;
      let y = 0;
      let radius = pt.size;
      let alpha = pt.alpha;

      if (map.ambientParticles === 'snow') {
        x = ((pt.x + timeSec * 0.018 + Math.sin(timeSec * 1.4 + pt.phase) * 0.015 + 10) % 1) * viewW;
        y = ((pt.y + timeSec * (0.04 + pt.size * 0.008) + 10) % 1) * viewH;
        ctx.fillStyle = '#edf8ff';
      } else if (map.ambientParticles === 'embers') {
        x = ((pt.x + Math.sin(timeSec * 2.2 + pt.phase) * 0.02 + timeSec * 0.01 + 10) % 1) * viewW;
        y = ((pt.y - timeSec * (0.045 + pt.size * 0.012) + 10) % 1) * viewH;
        alpha = pt.alpha * (0.55 + 0.45 * Math.sin(timeSec * 7 + pt.phase));
        ctx.fillStyle = pt.size > 2 ? '#ffd98a' : '#ff7b3b';
      } else if (map.ambientParticles === 'fireflies') {
        x = ((pt.x + Math.sin(timeSec * 0.7 + pt.phase) * 0.03 + timeSec * 0.006 + 10) % 1) * viewW;
        y = ((pt.y + Math.cos(timeSec * 0.9 + pt.phase * 1.3) * 0.025 + 10) % 1) * viewH;
        alpha = pt.alpha * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(timeSec * 3.5 + pt.phase)));
        ctx.fillStyle = pal.particleColor;
        ctx.globalAlpha = alpha * 0.35;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (map.ambientParticles === 'astral') {
        x = ((pt.x + Math.cos(timeSec * 0.4 + pt.phase) * 0.02 + timeSec * 0.004 + 10) % 1) * viewW;
        y = ((pt.y - timeSec * 0.016 + Math.sin(timeSec * 0.8 + pt.phase) * 0.015 + 10) % 1) * viewH;
        alpha = pt.alpha * (0.5 + 0.5 * Math.sin(timeSec * 2.8 + pt.phase));
        ctx.fillStyle = pt.size > 2 ? '#ffd98a' : '#c89bff';
      } else if (map.ambientParticles === 'spores') {
        x = ((pt.x + Math.sin(timeSec * 0.9 + pt.phase) * 0.022 + 10) % 1) * viewW;
        y = ((pt.y - timeSec * 0.022 + 10) % 1) * viewH;
        alpha = pt.alpha * (0.45 + 0.55 * Math.sin(timeSec * 2.2 + pt.phase));
        ctx.fillStyle = '#98f582';
      } else {
        // ash
        x = ((pt.x + timeSec * 0.02 + Math.sin(timeSec + pt.phase) * 0.01 + 10) % 1) * viewW;
        y = ((pt.y + timeSec * 0.022 + 10) % 1) * viewH;
        ctx.fillStyle = pal.particleColor;
      }

      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

export function renderMinimapCanvas(
  canvas: HTMLCanvasElement,
  state: GameState
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const map = MAPS[state.mapId];
  if (!map) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#0d1017';
  ctx.fillRect(0, 0, w, h);

  const sx = w / map.width;
  const sy = h / map.height;
  const tiles = getEffectiveTiles(map, state.flags);

  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const t = tiles[y][x];
      ctx.fillStyle =
        t === 'water' || t === 'lava'
          ? t === 'lava'
            ? '#8f301b'
            : '#2c5b84'
          : t === 'wall' || t === 'cliff' || t === 'tree' || t === 'pine' || t === 'dead_tree'
            ? '#232836'
            : t === 'cobble' || t === 'dirt' || t === 'bridge'
              ? '#786e60'
              : '#44594a';
      ctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
    }
  }

  // Portals
  ctx.fillStyle = '#eab85c';
  for (const p of map.portals) {
    ctx.fillRect(p.x * sx, p.y * sy, p.w * sx, p.h * sy);
  }

  // Pulsing active quest objective marker
  const waypoint = getActiveQuestWaypoint(state);
  if (waypoint) {
    const hasDirectPortal = !waypoint.isSameMap && map.portals.some((p) => p.targetMapId === waypoint.mapId);
    if (waypoint.isSameMap || hasDirectPortal) {
      const wx = (waypoint.x + 0.5) * sx;
      const wy = (waypoint.y + 0.5) * sy;
      const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      const ringR = 4.2 + pulse * 3.5;

      ctx.strokeStyle = waypoint.isSameMap ? '#ffd98a' : '#70d6ff';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.9 - pulse * 0.45;
      ctx.beginPath();
      ctx.arc(wx, wy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Diamond marker
      ctx.fillStyle = waypoint.isSameMap ? '#ffd98a' : '#70d6ff';
      ctx.beginPath();
      ctx.moveTo(wx, wy - 3.6);
      ctx.lineTo(wx + 3.6, wy);
      ctx.lineTo(wx, wy + 3.6);
      ctx.lineTo(wx - 3.6, wy);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Player dot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(state.playerX * sx, state.playerY * sy, 3.2, 0, Math.PI * 2);
  ctx.fill();
}
