import { HERO_TEMPLATES } from '../data/heroes';
import { BattleState, CombatEventLog } from '../types/combat';
import { BiomeType, ElementType } from '../types/core';
import { BIOME_PALETTES, ELEMENT_COLORS } from './palette';
import { drawEnemySprite, drawHumanoidSprite } from './spriteAtlas';

export interface FloatingDamagePopup {
  id: number;
  targetUid: string;
  text: string;
  color: string;
  createdAt: number;
}

interface ActiveVfx {
  log: CombatEventLog;
  spawnedAt: number;
}

let trackedEncounterKey = '';
let trackedMaxLogId = 0;
let battleBaselineDone = false;
const activeVfxList: ActiveVfx[] = [];

const battleMotes = Array.from({ length: 24 }, (_, i) => ({
  x: ((i * 211) % 1000) / 1000,
  y: ((i * 397) % 600) / 600,
  speed: 0.015 + (i % 4) * 0.006,
  size: 1.5 + (i % 3) * 0.8,
  phase: i * 0.9,
}));

function syncBattleVfx(battle: BattleState, now: number): void {
  const key = `${battle.encounterId}:${battle.units.map((u) => u.uid).join(',')}`;
  if (key !== trackedEncounterKey || battle.nextLogId < trackedMaxLogId) {
    trackedEncounterKey = key;
    trackedMaxLogId = 0;
    activeVfxList.length = 0;
    battleBaselineDone = false;
  }

  if (!battleBaselineDone) {
    // Seed existing logs at startup without bursting old opening info logs
    for (const l of battle.logs) {
      if (l.id > trackedMaxLogId) trackedMaxLogId = l.id;
    }
    battleBaselineDone = true;
    return;
  }

  for (const l of battle.logs) {
    if (l.id > trackedMaxLogId) {
      trackedMaxLogId = l.id;
      if (
        l.tone === 'damage' ||
        l.tone === 'weak' ||
        l.tone === 'break' ||
        l.tone === 'heal' ||
        l.tone === 'boss'
      ) {
        activeVfxList.push({ log: l, spawnedAt: now });
      }
    }
  }

  // Prune expired VFX (> 1.05s)
  for (let i = activeVfxList.length - 1; i >= 0; i--) {
    if (now - activeVfxList[i].spawnedAt > 1050) {
      activeVfxList.splice(i, 1);
    }
  }
}

function drawMountainRidge(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  baseY: number,
  peaks: number[],
  color: string
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY + 80);
  ctx.lineTo(0, baseY - peaks[0]);
  const step = viewW / (peaks.length - 1);
  for (let i = 1; i < peaks.length; i++) {
    ctx.lineTo(i * step, baseY - peaks[i]);
  }
  ctx.lineTo(viewW, baseY + 80);
  ctx.closePath();
  ctx.fill();
}

function drawBiomeBackdrop(
  ctx: CanvasRenderingContext2D,
  biome: BiomeType,
  viewW: number,
  viewH: number,
  timeSec: number
): void {
  const pal = BIOME_PALETTES[biome] ?? BIOME_PALETTES.meadow;

  // Sky gradient
  const bg = ctx.createLinearGradient(0, 0, 0, viewH);
  bg.addColorStop(0, pal.skyTop);
  bg.addColorStop(0.55, pal.skyBottom);
  bg.addColorStop(1, '#10141f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, viewW, viewH);

  // Aurora ribbons for alpine / glacier
  if (biome === 'alpine' || biome === 'glacier') {
    for (let band = 0; band < 2; band++) {
      ctx.strokeStyle =
        band === 0 ? 'rgba(116, 242, 206, 0.22)' : 'rgba(130, 200, 255, 0.18)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const px = (i / 10) * viewW;
        const py =
          viewH * (0.14 + band * 0.06) + Math.sin(timeSec * 0.9 + i * 0.8 + band) * 14;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  // Horizon sundial sun / eclipse glow
  const sunX = viewW * 0.5;
  const sunY = viewH * 0.36;
  const sun = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, viewW * 0.44);
  sun.addColorStop(0, pal.horizonGlow);
  sun.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, viewW, viewH);

  if (biome === 'obsidian' || biome === 'spire' || biome === 'wastes') {
    // Fractured cosmic eclipse ring
    ctx.strokeStyle = pal.sunTint;
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#0c0814';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 39, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (biome !== 'catacombs' && biome !== 'crucible') {
    // Warm Sundial orb
    ctx.fillStyle = pal.sunTint;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Far & near biome silhouettes
  const horizonY = viewH * 0.48;
  if (biome === 'ruins' || biome === 'town' || biome === 'crown' || biome === 'spire') {
    drawMountainRidge(
      ctx,
      viewW,
      horizonY,
      [35, 55, 30, 82, 82, 34, 65, 95, 42, 70, 32],
      pal.farSilhouette
    );
    // Ruined pillars / spire silhouettes
    ctx.fillStyle = pal.nearSilhouette;
    const pillars = [0.08, 0.17, 0.32, 0.68, 0.83, 0.92];
    for (let i = 0; i < pillars.length; i++) {
      const px = viewW * pillars[i];
      const ph = 42 + (i % 3) * 24;
      ctx.fillRect(px - 10, horizonY - ph + 20, 20, ph);
      if (i % 2 === 0) {
        ctx.fillRect(px - 14, horizonY - ph + 16, 28, 6);
      }
    }
  } else if (biome === 'glacier' || biome === 'obsidian' || biome === 'catacombs') {
    // Jagged crystal / basalt spires
    drawMountainRidge(
      ctx,
      viewW,
      horizonY,
      [25, 90, 28, 108, 35, 78, 22, 115, 38, 86, 30],
      pal.farSilhouette
    );
    drawMountainRidge(
      ctx,
      viewW,
      horizonY + 12,
      [18, 48, 20, 62, 24, 44, 18, 66, 20, 52, 22],
      pal.nearSilhouette
    );
  } else {
    // Rolling mountain / forest / canyon silhouettes
    drawMountainRidge(
      ctx,
      viewW,
      horizonY,
      [42, 68, 54, 92, 66, 48, 76, 98, 62, 74, 45],
      pal.farSilhouette
    );
    drawMountainRidge(
      ctx,
      viewW,
      horizonY + 14,
      [24, 44, 32, 54, 40, 28, 48, 56, 36, 42, 26],
      pal.nearSilhouette
    );
  }
}

function drawRunicSundialFloor(
  ctx: CanvasRenderingContext2D,
  biome: BiomeType,
  viewW: number,
  viewH: number,
  timeSec: number
): void {
  const pal = BIOME_PALETTES[biome] ?? BIOME_PALETTES.meadow;
  const cx = viewW * 0.5;
  const cy = viewH * 0.62;
  const rx = viewW * 0.48;
  const ry = viewH * 0.24;

  // Arena ellipse base + subtle gradient shading
  const floorGrad = ctx.createRadialGradient(cx, cy - 10, 20, cx, cy, rx);
  floorGrad.addColorStop(0, pal.groundAccent);
  floorGrad.addColorStop(1, '#121622');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pal.floorRim;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Concentric runic Sundial circle etched in center
  ctx.strokeStyle = 'rgba(234, 184, 92, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.58, ry * 0.58, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.38, ry * 0.38, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rotating hour ticks around runic sundial
  ctx.fillStyle = 'rgba(255, 224, 140, 0.34)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + timeSec * 0.08;
    const tx = cx + Math.cos(a) * rx * 0.48;
    const ty = cy + Math.sin(a) * ry * 0.48;
    ctx.fillRect(tx - 2, ty - 1.5, 4, 3);
  }
}

function drawVfxBurst(
  ctx: CanvasRenderingContext2D,
  vfx: ActiveVfx,
  x: number,
  y: number,
  now: number
): void {
  const age = (now - vfx.spawnedAt) / 1000;
  if (age < 0 || age > 1.05) return;
  const t = age / 1.05;
  const alpha = Math.max(0, 1 - t);
  const el: ElementType | 'support' = vfx.log.element ?? (vfx.log.tone === 'heal' ? 'support' : 'blade');

  ctx.save();
  ctx.globalAlpha = alpha;

  // Golden BREAK shockwave
  if (vfx.log.tone === 'break') {
    const r = 20 + t * 95;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = Math.max(1, 5 * (1 - t));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    // Shatter shards
    ctx.fillStyle = '#fff5c2';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      const sx = x + Math.cos(a) * (15 + t * 75);
      const sy = y + Math.sin(a) * (15 + t * 75);
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6);
      ctx.lineTo(sx + 5, sy);
      ctx.lineTo(sx, sy + 6);
      ctx.lineTo(sx - 5, sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (el === 'blade') {
    // Sweeping golden crescent blade arcs
    const sweep = Math.min(1, t * 2.2);
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = Math.max(1.5, 6 * (1 - t));
    ctx.beginPath();
    ctx.arc(x - 10, y + 6, 46, -Math.PI * 0.75, -Math.PI * 0.75 + sweep * Math.PI * 1.1);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, 3 * (1 - t));
    ctx.beginPath();
    ctx.moveTo(x - 38, y + 26);
    ctx.lineTo(x - 38 + sweep * 78, y + 26 - sweep * 56);
    ctx.stroke();
  } else if (el === 'pierce') {
    // Piercing lance streaks & shock ring
    const thrust = Math.min(1, t * 2.4);
    ctx.strokeStyle = '#a8d1ff';
    ctx.lineWidth = 3.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 70 + thrust * 45, y + i * 10);
      ctx.lineTo(x - 15 + thrust * 55, y + i * 10);
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x + 12, y, 8 + t * 24, 18 + t * 40, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (el === 'flame') {
    // Flame burst petals & ember sparks
    const r = 16 + t * 44;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, '#fff2b2');
    grad.addColorStop(0.5, '#ff7338');
    grad.addColorStop(1, 'rgba(235, 60, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * (10 + t * 38), y + Math.sin(a) * (10 + t * 38) - t * 18, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (el === 'frost') {
    // Crystalline frost shards radiating outward
    ctx.strokeStyle = '#b5f3ff';
    ctx.fillStyle = '#62c5f2';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const dist = 12 + t * 36;
      const sx = x + Math.cos(a) * dist;
      const sy = y + Math.sin(a) * dist;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 8);
      ctx.lineTo(sx + 5, sy);
      ctx.lineTo(sx, sy + 8);
      ctx.lineTo(sx - 5, sy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (el === 'volt') {
    // Jagged lightning strike from above
    ctx.strokeStyle = '#f5d142';
    ctx.lineWidth = Math.max(1.5, 4.5 * (1 - t));
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 130);
    ctx.lineTo(x + 12, y - 82);
    ctx.lineTo(x - 10, y - 42);
    ctx.lineTo(x + 6, y);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = '#f5d142';
    ctx.beginPath();
    ctx.ellipse(x, y + 8, 12 + t * 44, 6 + t * 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (el === 'astral') {
    // Concentric astral rune rings + starlight burst
    ctx.strokeStyle = '#c89bff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 14 + t * 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 8 + t * 28, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + t * 3;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + Math.cos(a) * (16 + t * 26) - 2, y + Math.sin(a) * (16 + t * 26) - 2, 4, 4);
    }
  } else {
    // Support / Heal sparkles
    ctx.fillStyle = '#45c47c';
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillRect(x - 18, y - 55, 36, 75);
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 7; i++) {
      const px = x - 20 + ((i * 11) % 40);
      const py = y + 18 - t * 65 - (i % 3) * 12;
      ctx.fillStyle = i % 2 === 0 ? '#a8ffcb' : '#ffd98a';
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function renderBattleCanvas(
  canvas: HTMLCanvasElement,
  battle: BattleState,
  popups: FloatingDamagePopup[],
  timeSec: number,
  selectedTargetUid: string | null
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
  const viewW = canvas.clientWidth || 1024;
  const viewH = canvas.clientHeight || 600;
  if (canvas.width !== Math.floor(viewW * dpr) || canvas.height !== Math.floor(viewH * dpr)) {
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
  }

  const now = Date.now();
  syncBattleVfx(battle, now);

  // Compute screen shake for heavy/break/weak/crit hits within 0.28s
  let shakeX = 0;
  let shakeY = 0;
  for (const vfx of activeVfxList) {
    const age = (now - vfx.spawnedAt) / 1000;
    if (age < 0.28 && (vfx.log.tone === 'break' || vfx.log.tone === 'boss' || vfx.log.isWeak || vfx.log.isCrit)) {
      const mag = (vfx.log.tone === 'break' ? 7 : 4.5) * (1 - age / 0.28);
      shakeX += Math.sin(age * 90) * mag;
      shakeY += Math.cos(age * 110) * mag * 0.6;
    }
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.translate(shakeX, shakeY);

  const pal = BIOME_PALETTES[battle.biome] ?? BIOME_PALETTES.meadow;

  // Atmospheric backdrop & runic sundial floor
  drawBiomeBackdrop(ctx, battle.biome, viewW, viewH, timeSec);
  drawRunicSundialFloor(ctx, battle.biome, viewW, viewH, timeSec);

  // Subtle ambient battle motes
  ctx.fillStyle = pal.particleColor;
  for (const m of battleMotes) {
    const mx = ((m.x + timeSec * 0.012 + Math.sin(timeSec + m.phase) * 0.01 + 10) % 1) * viewW;
    const my = ((m.y - timeSec * m.speed + 10) % 1) * (viewH * 0.75);
    ctx.globalAlpha = 0.22 + 0.2 * Math.sin(timeSec * 2.5 + m.phase);
    ctx.beginPath();
    ctx.arc(mx, my, m.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const unitPositions: Record<string, { x: number; y: number }> = {};
  const heroes = battle.units.filter((u) => u.isHero);
  const enemies = battle.units.filter((u) => !u.isHero);

  // Draw Heroes (Left arc)
  heroes.forEach((h, idx) => {
    const x = viewW * 0.22 + (idx % 2) * 48;
    const y = viewH * (0.37 + idx * 0.09);
    unitPositions[h.uid] = { x, y };

    const isActive = battle.activeUnitUid === h.uid;
    const lunge = isActive ? Math.sin(timeSec * 6) * 4 + 10 : 0;

    if (isActive) {
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x + lunge, y + 14, 18, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const tpl = h.heroId ? HERO_TEMPLATES[h.heroId] : HERO_TEMPLATES.kaelen;
    ctx.globalAlpha = h.hp > 0 ? 1 : 0.35;
    drawHumanoidSprite(ctx, x + lunge, y, {
      bodyColor: tpl.accentColor,
      cloakColor: '#273854',
      hairColor:
        h.heroId === 'lyra'
          ? '#e6c280'
          : h.heroId === 'bram'
            ? '#4f3a2e'
            : h.heroId === 'sera'
              ? '#1f1b2e'
              : '#4a3022',
      dir: 'right',
      walkPhase: isActive ? timeSec * 4 : 0,
      heroId: h.heroId,
    });
    ctx.globalAlpha = 1;
  });

  // Draw Enemies (Right arc)
  enemies.forEach((e, idx) => {
    const x = viewW * (enemies.length === 1 ? 0.72 : 0.68 + (idx % 2) * 0.11);
    const y = viewH * (enemies.length === 1 ? 0.46 : 0.38 + idx * 0.14);
    unitPositions[e.uid] = { x, y };
    if (e.hp <= 0) return;

    const scale = e.rank === 'superboss' ? 3.1 : e.rank === 'boss' ? 2.5 : e.rank === 'elite' ? 1.85 : 1.45;
    const bob = e.isBroken ? 0 : Math.sin(timeSec * 3.2 + idx) * 4;

    if (selectedTargetUid === e.uid) {
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(x, y + 18 * scale * 0.6, 26 * scale * 0.6, 10 * scale * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (e.isBroken) {
      ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, 24 * scale * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    drawEnemySprite(
      ctx,
      x,
      y,
      e.archetype ?? 'construct',
      e.primaryColor ?? '#7a5a4a',
      e.accentColor ?? '#ffd98a',
      scale,
      bob
    );
  });

  // Render elemental spell/slash/break VFX bursts
  for (const vfx of activeVfxList) {
    const pos = vfx.log.targetUid
      ? unitPositions[vfx.log.targetUid]
      : { x: viewW * 0.7, y: viewH * 0.46 };
    if (pos) {
      drawVfxBurst(ctx, vfx, pos.x, pos.y, now);
    }
  }

  // Render floating damage popups
  for (const pop of popups) {
    const pos = unitPositions[pop.targetUid];
    if (!pos) continue;
    const age = (now - pop.createdAt) / 1000;
    if (age > 1.1) continue;
    const alpha = Math.max(0, 1 - age / 1.1);
    ctx.globalAlpha = alpha;
    ctx.font = '800 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090b10';
    ctx.fillText(pop.text, pos.x + 1, pos.y - 38 - age * 28);
    ctx.fillStyle = pop.color || ELEMENT_COLORS.blade;
    ctx.fillText(pop.text, pos.x, pos.y - 40 - age * 28);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}
