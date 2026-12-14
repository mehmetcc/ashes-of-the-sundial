import { Direction } from '../types/core';
import { PropDef, TileType } from '../types/world';

export const TILE_SIZE = 32;

function tileHash(tx: number, ty: number, salt = 0): number {
  const h = ((tx * 73856093) ^ (ty * 19349663) ^ (salt * 83492791)) >>> 0;
  return h;
}

function drawNoiseDots(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  seed: number,
  color1: string,
  color2: string
): void {
  const h = ((seed * 73856093) ^ (px * 19349663) ^ (py * 83492791)) >>> 0;
  ctx.fillStyle = color1;
  ctx.fillRect(px + (h % 24) + 2, py + ((h >> 5) % 24) + 2, 2, 2);
  ctx.fillRect(px + ((h >> 19) % 22) + 5, py + ((h >> 23) % 22) + 5, 1.5, 1.5);
  ctx.fillStyle = color2;
  ctx.fillRect(px + ((h >> 10) % 22) + 4, py + ((h >> 15) % 22) + 4, 2, 1.5);
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill?: string,
  stroke?: string,
  lineWidth = 1
): void {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileType,
  tx: number,
  ty: number,
  px: number,
  py: number,
  timeSec: number
): void {
  const s = TILE_SIZE;
  const seed = tx * 31 + ty * 17;
  const h1 = tileHash(tx, ty, 1);
  const h2 = tileHash(tx, ty, 2);

  switch (tile) {
    case 'grass': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#3e6e44' : '#38653e';
      ctx.fillRect(px, py, s, s);
      // Soft meadow patch
      if (h1 % 3 === 0) {
        ctx.fillStyle = 'rgba(92, 152, 86, 0.28)';
        ctx.fillRect(px + (h1 % 12) + 3, py + (h2 % 12) + 3, 12, 10);
      }
      drawNoiseDots(ctx, px, py, seed, '#508a55', '#2c4f31');
      // Crisp layered grass tufts
      if (h1 % 2 === 0) {
        const gx = px + 6 + (h1 % 16);
        const gy = py + 12 + (h2 % 14);
        ctx.fillStyle = '#2b4d30';
        ctx.fillRect(gx - 2, gy + 2, 6, 2);
        ctx.fillStyle = '#5da35e';
        ctx.fillRect(gx - 1, gy - 3, 1.5, 5);
        ctx.fillRect(gx + 1.5, gy - 4, 1.5, 6);
        ctx.fillRect(gx + 3.5, gy - 2, 1.5, 4);
      }
      // Occasional wildflowers
      if (h2 % 7 === 0) {
        const fx = px + 6 + (h2 % 18);
        const fy = py + 7 + (h1 % 18);
        ctx.fillStyle = '#4c874e';
        ctx.fillRect(fx, fy + 2, 1.5, 3);
        ctx.fillStyle = h1 % 2 === 0 ? '#ffd978' : '#ff9eb5';
        ctx.fillRect(fx - 1, fy, 3.5, 2.5);
        ctx.fillStyle = '#fff9d6';
        ctx.fillRect(fx, fy + 0.5, 1.5, 1.5);
      }
      break;
    }

    case 'tall_grass': {
      ctx.fillStyle = '#2d5232';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(18, 38, 22, 0.45)';
      ctx.fillRect(px + 2, py + 18, s - 4, 10);
      for (let i = 0; i < 6; i++) {
        const sway = Math.sin(timeSec * 2.8 + tx * 0.9 + i * 0.65) * 1.8;
        const bx = px + 4 + i * 4.6;
        const by = py + 24;
        const hBlade = 12 + ((h1 + i * 5) % 6);
        drawPolygon(
          ctx,
          [
            [bx - 1.5, by],
            [bx + 1.5, by],
            [bx + sway + 0.6, by - hBlade],
          ],
          i % 2 === 0 ? '#579c59' : '#6ec26b'
        );
        ctx.fillStyle = '#a4e386';
        ctx.fillRect(bx + sway - 0.5, by - hBlade, 1.5, 2);
      }
      break;
    }

    case 'dirt': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#85694b' : '#7c6045';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(165, 134, 96, 0.22)';
      ctx.fillRect(px + (h1 % 10) + 2, py + (h2 % 10) + 4, 14, 8);
      drawNoiseDots(ctx, px, py, seed, '#a38562', '#5e4731');
      // Small pebbles
      if (h1 % 3 === 0) {
        const rx = px + 5 + (h2 % 18);
        const ry = py + 6 + (h1 % 18);
        ctx.fillStyle = '#544334';
        ctx.fillRect(rx, ry + 1, 4, 3);
        ctx.fillStyle = '#9c8b78';
        ctx.fillRect(rx, ry, 3, 2);
      }
      break;
    }

    case 'cobble': {
      ctx.fillStyle = '#3b404b'; // mortar bed
      ctx.fillRect(px, py, s, s);
      const stones: Array<[number, number, number, number, string]> = [
        [1, 1, 14, 13, h1 % 2 === 0 ? '#697080' : '#5f6675'],
        [17, 1, 14, 13, h2 % 2 === 0 ? '#626978' : '#707787'],
        [1, 16, 9, 15, '#5b6270'],
        [12, 16, 11, 15, h1 % 3 === 0 ? '#72798a' : '#636a7a'],
        [25, 16, 6, 15, '#59606e'],
      ];
      for (const [sx, sy, sw, sh, col] of stones) {
        ctx.fillStyle = col;
        ctx.fillRect(px + sx, py + sy, sw, sh);
        // Bevel top/left highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.fillRect(px + sx, py + sy, sw, 2);
        ctx.fillRect(px + sx, py + sy, 2, sh);
        // Bevel bottom/right shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
        ctx.fillRect(px + sx, py + sy + sh - 2, sw, 2);
        ctx.fillRect(px + sx + sw - 2, py + sy, 2, sh);
      }
      break;
    }

    case 'stone_floor': {
      ctx.fillStyle = '#363b47';
      ctx.fillRect(px, py, s, s);
      const base = (tx + ty) % 2 === 0 ? '#525969' : '#4b5161';
      ctx.fillStyle = base;
      ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
      // Inner bevel
      ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.fillRect(px + 1, py + 1, s - 2, 2);
      ctx.fillRect(px + 1, py + 1, 2, s - 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(px + 1, py + s - 3, s - 2, 2);
      // Mortar cracks & moss dots
      if (h1 % 4 === 0) {
        ctx.strokeStyle = '#2d313b';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 6, py + 5);
        ctx.lineTo(px + 13, py + 11);
        ctx.lineTo(px + 11, py + 18);
        ctx.stroke();
      }
      if (h2 % 5 === 0) {
        ctx.fillStyle = '#47704a';
        ctx.fillRect(px + 2, py + s - 6, 5, 3);
        ctx.fillRect(px + 3, py + s - 8, 3, 2);
      }
      break;
    }

    case 'crystal_floor': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#2b3957' : '#26324d';
      ctx.fillRect(px, py, s, s);
      // Faceted crystal geometry
      drawPolygon(
        ctx,
        [
          [px + 2, py + 2],
          [px + 20, py + 2],
          [px + 12, py + 18],
          [px + 2, py + 14],
        ],
        'rgba(110, 195, 255, 0.16)'
      );
      drawPolygon(
        ctx,
        [
          [px + 16, py + 10],
          [px + 30, py + 6],
          [px + 30, py + 28],
          [px + 12, py + 30],
        ],
        'rgba(165, 225, 255, 0.12)'
      );
      const shimmer = 0.12 + 0.1 * Math.sin(timeSec * 2.2 + tx * 0.7 + ty * 0.5);
      ctx.strokeStyle = `rgba(190, 240, 255, ${shimmer + 0.15})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 2, py + 2, s - 4, s - 4);
      ctx.fillStyle = `rgba(230, 250, 255, ${shimmer + 0.25})`;
      ctx.fillRect(px + 6 + (h1 % 14), py + 6 + (h2 % 14), 2, 2);
      break;
    }

    case 'wood_floor': {
      ctx.fillStyle = '#754e30';
      ctx.fillRect(px, py, s, s);
      // Plank seams & alternate plank tones
      ctx.fillStyle = '#805737';
      ctx.fillRect(px, py + 1, s, 9);
      ctx.fillStyle = '#6b462a';
      ctx.fillRect(px, py + 21, s, 10);
      ctx.fillStyle = '#4f321c';
      ctx.fillRect(px, py + 10, s, 1.5);
      ctx.fillRect(px, py + 20, s, 1.5);
      ctx.fillRect(px + ((tx * 11) % 20) + 4, py, 1.5, 10);
      ctx.fillRect(px + ((ty * 13 + 9) % 20) + 4, py + 11, 1.5, 9);
      // Wood grain & nail heads
      ctx.fillStyle = 'rgba(255, 215, 170, 0.1)';
      ctx.fillRect(px + 4, py + 4, 14, 1);
      ctx.fillRect(px + 9, py + 15, 16, 1);
      ctx.fillStyle = '#382313';
      ctx.fillRect(px + 3, py + 3, 1.5, 1.5);
      ctx.fillRect(px + 26, py + 14, 1.5, 1.5);
      break;
    }

    case 'sand': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#c7ac70' : '#bfa367';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(235, 210, 145, 0.35)';
      ctx.fillRect(px + 2, py + 7, 18, 2);
      ctx.fillRect(px + 10, py + 21, 18, 2);
      ctx.fillStyle = 'rgba(148, 120, 68, 0.25)';
      ctx.fillRect(px + 3, py + 9, 16, 1);
      ctx.fillRect(px + 11, py + 23, 16, 1);
      drawNoiseDots(ctx, px, py, seed, '#e3cb8f', '#9e854f');
      break;
    }

    case 'ash': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#4a434a' : '#423b42';
      ctx.fillRect(px, py, s, s);
      drawNoiseDots(ctx, px, py, seed, '#695f68', '#2e292e');
      if (h1 % 9 === 0) {
        const glow = 0.35 + 0.3 * Math.sin(timeSec * 3.5 + tx + ty);
        ctx.fillStyle = `rgba(255, 118, 52, ${glow})`;
        ctx.fillRect(px + (h2 % 20) + 5, py + (h1 % 20) + 5, 2, 2);
      }
      break;
    }

    case 'snow': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#ddebf5' : '#d2e4f2';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(155, 190, 222, 0.35)';
      ctx.fillRect(px + (h1 % 10) + 2, py + 18, 16, 4);
      drawNoiseDots(ctx, px, py, seed, '#ffffff', '#b3cde0');
      if (h2 % 4 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(px + (h1 % 24) + 3, py + (h2 % 24) + 3, 2, 2);
      }
      break;
    }

    case 'ice': {
      ctx.fillStyle = '#7fc0e6';
      ctx.fillRect(px, py, s, s);
      drawPolygon(
        ctx,
        [
          [px + 2, py + 10],
          [px + 14, py + 2],
          [px + 22, py + 2],
          [px + 4, py + 18],
        ],
        'rgba(255, 255, 255, 0.34)'
      );
      drawPolygon(
        ctx,
        [
          [px + 14, py + 28],
          [px + 29, py + 14],
          [px + 29, py + 22],
          [px + 20, py + 28],
        ],
        'rgba(255, 255, 255, 0.25)'
      );
      ctx.strokeStyle = 'rgba(42, 102, 148, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 8);
      ctx.lineTo(px + 17, py + 16);
      ctx.lineTo(px + 14, py + 25);
      ctx.stroke();
      break;
    }

    case 'swamp': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#324f3d' : '#2b4536';
      ctx.fillRect(px, py, s, s);
      drawNoiseDots(ctx, px, py, seed, '#4f7d5d', '#1f3327');
      if (h1 % 3 === 0) {
        ctx.fillStyle = 'rgba(32, 74, 62, 0.6)';
        ctx.beginPath();
        ctx.ellipse(px + 16, py + 17, 9, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#538c5b';
        ctx.beginPath();
        ctx.arc(px + 13, py + 16, 3.5, 0, Math.PI * 1.7);
        ctx.fill();
      }
      break;
    }

    case 'water': {
      const grad = ctx.createLinearGradient(px, py, px, py + s);
      grad.addColorStop(0, '#1e4f78');
      grad.addColorStop(1, '#266191');
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, s, s);
      const wave1 = Math.sin(timeSec * 2.4 + tx * 0.8 + ty * 0.6) * 3.5;
      const wave2 = Math.cos(timeSec * 2.0 + tx * 0.5 + ty * 1.1) * 3;
      ctx.fillStyle = 'rgba(130, 212, 255, 0.34)';
      ctx.fillRect(px + 4 + wave1, py + 8, 14, 2);
      ctx.fillRect(px + 11 - wave2, py + 21, 13, 2);
      // Foam sparkle highlight
      const foamAlpha = 0.25 + 0.3 * Math.sin(timeSec * 3.2 + tx * 1.3 + ty * 0.9);
      ctx.fillStyle = `rgba(225, 248, 255, ${foamAlpha})`;
      ctx.fillRect(px + 8 + wave1, py + 7, 5, 1.5);
      ctx.fillRect(px + 16 - wave2, py + 20, 4, 1.5);
      break;
    }

    case 'lava': {
      ctx.fillStyle = '#381512'; // basalt crust
      ctx.fillRect(px, py, s, s);
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 3.2 + tx * 0.9 + ty * 0.7);
      // Glowing magma veins
      ctx.strokeStyle = `rgba(235, 78, 24, ${0.7 + pulse * 0.25})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, py + 9);
      ctx.lineTo(px + 12, py + 13);
      ctx.lineTo(px + 22, py + 8);
      ctx.lineTo(px + s, py + 14);
      ctx.moveTo(px + 8, py + s);
      ctx.lineTo(px + 16, py + 21);
      ctx.lineTo(px + s, py + 25);
      ctx.stroke();
      // White-gold molten core
      ctx.strokeStyle = `rgba(255, 212, 82, ${0.55 + pulse * 0.4})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 238, 150, ${0.4 + pulse * 0.4})`;
      ctx.fillRect(px + 11, py + 12, 3, 2);
      break;
    }

    case 'void': {
      ctx.fillStyle = '#090612';
      ctx.fillRect(px, py, s, s);
      if (h1 % 3 === 0) {
        const twinkle = 0.25 + 0.45 * Math.sin(timeSec * 2.5 + h1);
        ctx.fillStyle = `rgba(186, 145, 255, ${twinkle})`;
        ctx.fillRect(px + (h1 % 26) + 3, py + (h2 % 26) + 3, 2, 2);
      }
      if (h2 % 7 === 0) {
        ctx.fillStyle = 'rgba(110, 75, 195, 0.16)';
        ctx.beginPath();
        ctx.arc(px + 16, py + 16, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'bridge': {
      // Water beneath
      ctx.fillStyle = '#1f527a';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(130, 210, 255, 0.25)';
      ctx.fillRect(px + 3, py + 4, 10, 1.5);
      // Heavy timber planks
      ctx.fillStyle = '#8d5d36';
      ctx.fillRect(px + 1, py + 2, s - 2, s - 4);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#99673d' : '#825530';
        ctx.fillRect(px + 2, py + 3 + i * 7, s - 4, 6);
        ctx.fillStyle = '#4f3119';
        ctx.fillRect(px + 2, py + 9 + i * 7, s - 4, 1);
      }
      // Side rails & brass nails
      ctx.fillStyle = '#5e3a1e';
      ctx.fillRect(px + 1, py + 1, 3, s - 2);
      ctx.fillRect(px + s - 4, py + 1, 3, s - 2);
      ctx.fillStyle = '#eab85c';
      ctx.fillRect(px + 2, py + 4, 1.5, 1.5);
      ctx.fillRect(px + s - 3.5, py + 4, 1.5, 1.5);
      ctx.fillRect(px + 2, py + 25, 1.5, 1.5);
      ctx.fillRect(px + s - 3.5, py + 25, 1.5, 1.5);
      break;
    }

    case 'wall': {
      // HD-2D beveled dungeon brick wall with mortar cracks & creeping moss
      ctx.fillStyle = '#282d38';
      ctx.fillRect(px, py, s, s);
      // Top cap ledge
      ctx.fillStyle = '#596175';
      ctx.fillRect(px, py, s, 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(px, py, s, 2);
      ctx.fillStyle = '#20242e';
      ctx.fillRect(px, py + 10, s, 2);
      // Brick courses on vertical face
      const brickCols = ['#3c4354', '#434a5e', '#363c4b'];
      ctx.fillStyle = brickCols[h1 % 3];
      ctx.fillRect(px + 1, py + 12, 14, 8);
      ctx.fillStyle = brickCols[(h1 + 1) % 3];
      ctx.fillRect(px + 17, py + 12, 14, 8);
      ctx.fillStyle = brickCols[(h2 + 1) % 3];
      ctx.fillRect(px + 1, py + 21, 9, 8);
      ctx.fillStyle = brickCols[h2 % 3];
      ctx.fillRect(px + 12, py + 21, 19, 8);
      // Brick top highlights
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(px + 1, py + 12, 14, 1.5);
      ctx.fillRect(px + 17, py + 12, 14, 1.5);
      ctx.fillRect(px + 12, py + 21, 19, 1.5);
      // Moss & cracks
      if (h1 % 3 === 0) {
        ctx.fillStyle = '#47784b';
        ctx.fillRect(px + 3, py + 10, 7, 3);
        ctx.fillRect(px + 5, py + 13, 3, 2);
      }
      if (h2 % 4 === 0) {
        ctx.strokeStyle = '#191c24';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 21, py + 13);
        ctx.lineTo(px + 24, py + 19);
        ctx.stroke();
      }
      // Base AO shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(px, py + s - 3, s, 3);
      break;
    }

    case 'cliff': {
      ctx.fillStyle = '#382d29';
      ctx.fillRect(px, py, s, s);
      // Top plateau rim
      ctx.fillStyle = '#6e5b52';
      ctx.fillRect(px, py, s, 11);
      ctx.fillStyle = '#877166';
      ctx.fillRect(px, py, s, 3);
      // Stratified cliff face
      ctx.fillStyle = '#4d3e38';
      ctx.fillRect(px + 1, py + 12, 18, 8);
      ctx.fillRect(px + 20, py + 13, 11, 7);
      ctx.fillStyle = '#40332e';
      ctx.fillRect(px + 2, py + 21, 12, 8);
      ctx.fillRect(px + 16, py + 21, 14, 8);
      ctx.fillStyle = '#241c19';
      ctx.fillRect(px, py + s - 3, s, 3);
      break;
    }

    case 'tree': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#3e6e44' : '#38653e';
      ctx.fillRect(px, py, s, s);
      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(px + 16, py + 27, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bark trunk with root flare
      ctx.fillStyle = '#543723';
      ctx.fillRect(px + 13, py + 18, 6, 11);
      ctx.fillStyle = '#3d2718';
      ctx.fillRect(px + 17, py + 18, 2, 11);
      // Layered foliage clusters
      ctx.fillStyle = '#1f4d27';
      ctx.beginPath();
      ctx.arc(px + 16, py + 15, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b6b35';
      ctx.beginPath();
      ctx.arc(px + 14, py + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#45944b';
      ctx.beginPath();
      ctx.arc(px + 12, py + 9, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6ec26b';
      ctx.fillRect(px + 10, py + 6, 3, 2);
      break;
    }

    case 'pine': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#d5e6f2' : '#cbe0ef';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(20, 40, 62, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px + 16, py + 28, 10, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#473020';
      ctx.fillRect(px + 14, py + 21, 4, 8);
      // Tiered conifer boughs
      drawPolygon(ctx, [[px + 16, py + 8], [px + 28, py + 24], [px + 4, py + 24]], '#1e4739');
      drawPolygon(ctx, [[px + 16, py + 4], [px + 26, py + 18], [px + 6, py + 18]], '#295e4b');
      drawPolygon(ctx, [[px + 16, py + 1], [px + 22, py + 12], [px + 10, py + 12]], '#387a62');
      // Snow frosting on boughs
      drawPolygon(ctx, [[px + 16, py + 1], [px + 20, py + 7], [px + 12, py + 7]], '#eef7ff');
      ctx.fillStyle = '#d9eeff';
      ctx.fillRect(px + 9, py + 16, 4, 2);
      ctx.fillRect(px + 19, py + 16, 4, 2);
      break;
    }

    case 'dead_tree': {
      ctx.fillStyle = (tx + ty) % 2 === 0 ? '#324f3d' : '#2b4536';
      ctx.fillRect(px, py, s, s);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(px + 16, py + 27, 9, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Gnarled trunk & crooked branches
      ctx.strokeStyle = '#4a3f3a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px + 16, py + 28);
      ctx.lineTo(px + 15, py + 14);
      ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px + 15, py + 17);
      ctx.lineTo(px + 7, py + 8);
      ctx.moveTo(px + 15, py + 14);
      ctx.lineTo(px + 24, py + 6);
      ctx.moveTo(px + 15, py + 14);
      ctx.lineTo(px + 17, py + 4);
      ctx.stroke();
      ctx.fillStyle = '#5c785b';
      ctx.fillRect(px + 8, py + 10, 2, 4);
      ctx.fillRect(px + 21, py + 8, 2, 4);
      break;
    }

    case 'roof_red':
    case 'roof_blue':
    case 'roof_slate': {
      const base =
        tile === 'roof_red' ? '#8c352e' : tile === 'roof_blue' ? '#32537a' : '#465063';
      const dark =
        tile === 'roof_red' ? '#63221d' : tile === 'roof_blue' ? '#213a57' : '#303745';
      const hi =
        tile === 'roof_red' ? '#b34b42' : tile === 'roof_blue' ? '#4973a6' : '#63718a';
      ctx.fillStyle = base;
      ctx.fillRect(px, py, s, s);
      // Pitched shingle courses
      for (let row = 0; row < 4; row++) {
        const ry = py + row * 8;
        ctx.fillStyle = dark;
        ctx.fillRect(px, ry + 6, s, 2);
        ctx.fillStyle = hi;
        ctx.fillRect(px, ry + 1, s, 1.5);
        for (let col = 0; col < 4; col++) {
          const offset = (row % 2) * 4;
          ctx.fillStyle = dark;
          ctx.fillRect(px + ((col * 8 + offset) % s), ry, 1, 7);
        }
      }
      // Occasional chimney on deterministic tiles
      if ((tx * 7 + ty * 13) % 11 === 0) {
        ctx.fillStyle = '#5c524d';
        ctx.fillRect(px + 18, py + 2, 9, 12);
        ctx.fillStyle = '#3d3633';
        ctx.fillRect(px + 17, py + 2, 11, 3);
        const puff = (timeSec * 8 + tx) % 10;
        ctx.fillStyle = `rgba(220, 225, 235, ${0.4 - puff * 0.035})`;
        ctx.beginPath();
        ctx.arc(px + 22 + Math.sin(timeSec * 2) * 2, py - puff, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'building_wall': {
      // Timber-framed plaster facade with warm glowing mullioned window
      ctx.fillStyle = '#d4c7af';
      ctx.fillRect(px, py, s, s);
      // Stone foundation plinth
      ctx.fillStyle = '#575b66';
      ctx.fillRect(px, py + s - 6, s, 6);
      ctx.fillStyle = '#3e414a';
      ctx.fillRect(px, py + s - 6, s, 1.5);
      // Timber beams
      ctx.fillStyle = '#59422e';
      ctx.fillRect(px, py, 3, s - 6);
      ctx.fillRect(px + s - 3, py, 3, s - 6);
      ctx.fillRect(px, py, s, 3);
      ctx.fillRect(px, py + s - 8, s, 2);
      // Mullioned glowing window
      ctx.fillStyle = '#423020';
      ctx.fillRect(px + 9, py + 7, 14, 13);
      const winGlow = 0.85 + 0.15 * Math.sin(timeSec * 3 + tx * 2);
      ctx.fillStyle = `rgba(255, 205, 105, ${winGlow})`;
      ctx.fillRect(px + 11, py + 9, 10, 9);
      // Cross mullions
      ctx.fillStyle = '#423020';
      ctx.fillRect(px + 15.5, py + 9, 1.5, 9);
      ctx.fillRect(px + 11, py + 13, 10, 1.5);
      // Window sill
      ctx.fillStyle = '#73563c';
      ctx.fillRect(px + 8, py + 19, 16, 2);
      break;
    }

    case 'locked_door': {
      ctx.fillStyle = '#2d3342';
      ctx.fillRect(px, py, s, s);
      // Stone arch frame
      ctx.fillStyle = '#586073';
      ctx.fillRect(px + 2, py + 2, s - 4, s - 2);
      // Heavy bronze-bound door
      ctx.fillStyle = '#613c24';
      ctx.fillRect(px + 5, py + 5, s - 10, s - 5);
      ctx.strokeStyle = '#eab85c';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 5, py + 5, s - 10, s - 6);
      // Iron crossbars & crimson lock seal
      ctx.fillStyle = '#242936';
      ctx.fillRect(px + 5, py + 12, s - 10, 2);
      ctx.fillRect(px + 5, py + 22, s - 10, 2);
      const ward = 0.65 + 0.35 * Math.sin(timeSec * 4);
      ctx.fillStyle = `rgba(220, 65, 65, ${ward})`;
      ctx.beginPath();
      ctx.arc(px + 16, py + 17, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(px + 15, py + 15, 2, 4);
      break;
    }

    case 'open_door': {
      ctx.fillStyle = '#4a5060';
      ctx.fillRect(px, py, s, s);
      // Threshold shadow
      ctx.fillStyle = '#282c36';
      ctx.fillRect(px + 6, py + 4, s - 12, s - 4);
      // Ornate stone & brass jambs
      ctx.fillStyle = '#6f778c';
      ctx.fillRect(px + 2, py + 2, 4, s - 2);
      ctx.fillRect(px + s - 6, py + 2, 4, s - 2);
      ctx.fillStyle = '#c49b52';
      ctx.fillRect(px + 5, py + 4, 2, s - 6);
      ctx.fillRect(px + s - 7, py + 4, 2, s - 6);
      break;
    }
  }
}

export function drawWorldProp(
  ctx: CanvasRenderingContext2D,
  kind: PropDef['kind'],
  px: number,
  py: number,
  timeSec: number
): void {
  switch (kind) {
    case 'lamp': {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(px, py + 9, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      // Iron pole & bracket
      ctx.fillStyle = '#2d323d';
      ctx.fillRect(px - 2, py - 10, 4, 19);
      ctx.fillRect(px - 5, py + 6, 10, 3);
      // Lantern housing
      ctx.fillStyle = '#454c5c';
      ctx.fillRect(px - 5, py - 17, 10, 9);
      const flick = 0.8 + 0.2 * Math.sin(timeSec * 8 + px);
      ctx.fillStyle = `rgba(255, 214, 110, ${flick})`;
      ctx.fillRect(px - 3, py - 15, 6, 5);
      ctx.fillStyle = '#242833';
      ctx.fillRect(px - 6, py - 18, 12, 2);
      break;
    }

    case 'sundial_monument': {
      // Stone dais shadow & base
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(px, py + 5, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6c6252';
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
      // Engraved brass dial plate
      ctx.fillStyle = '#9c7c46';
      ctx.beginPath();
      ctx.arc(px, py - 1, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Hour ticks
      ctx.fillStyle = '#ffeeb3';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.fillRect(px + Math.cos(a) * 8.5 - 1, py - 1 + Math.sin(a) * 8.5 - 1, 2, 2);
      }
      // Rotating noon shadow sweep
      const sunAngle = timeSec * 0.25;
      ctx.strokeStyle = 'rgba(20, 18, 28, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py - 1);
      ctx.lineTo(px + Math.cos(sunAngle) * 10, py - 1 + Math.sin(sunAngle) * 10);
      ctx.stroke();
      // Golden gnomon blade
      drawPolygon(
        ctx,
        [
          [px - 2, py],
          [px + 2, py],
          [px + 5, py - 12],
        ],
        '#ffd98a',
        '#694b1e',
        1
      );
      break;
    }

    case 'crystal_pillar': {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(px, py + 8, 10, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      drawPolygon(
        ctx,
        [
          [px, py - 18],
          [px + 8, py - 4],
          [px + 6, py + 8],
          [px - 6, py + 8],
          [px - 8, py - 4],
        ],
        '#47a8db',
        '#b8f0ff',
        1.2
      );
      drawPolygon(
        ctx,
        [
          [px, py - 18],
          [px + 4, py - 3],
          [px, py + 7],
          [px - 3, py - 3],
        ],
        'rgba(220, 250, 255, 0.45)'
      );
      break;
    }

    case 'flower': {
      ctx.fillStyle = '#3f7842';
      ctx.fillRect(px - 6, py, 12, 4);
      ctx.fillStyle = '#ffd978';
      ctx.fillRect(px - 6, py - 4, 4, 4);
      ctx.fillStyle = '#ff9c7a';
      ctx.fillRect(px + 2, py - 2, 4, 4);
      ctx.fillStyle = '#a8d1ff';
      ctx.fillRect(px - 1, py + 2, 4, 4);
      break;
    }

    case 'anvil': {
      // Stump + heavy horned anvil
      ctx.fillStyle = '#5c4028';
      ctx.fillRect(px - 7, py + 1, 14, 8);
      ctx.fillStyle = '#3e4454';
      ctx.fillRect(px - 9, py - 5, 16, 7);
      drawPolygon(ctx, [[px - 9, py - 5], [px - 14, py - 3], [px - 9, py - 1]], '#4e5669');
      ctx.fillStyle = '#737d94';
      ctx.fillRect(px - 8, py - 6, 14, 2);
      // Rising forge smoke/spark
      const puff = (timeSec * 12) % 14;
      ctx.fillStyle = `rgba(255, 175, 90, ${Math.max(0, 0.85 - puff / 14)})`;
      ctx.fillRect(px - 1 + Math.sin(timeSec * 5) * 2, py - 8 - puff, 2, 2);
      break;
    }

    case 'cauldron': {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(px, py + 7, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#252a36';
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4c5569';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#45c47c';
      ctx.beginPath();
      ctx.arc(px, py - 2, 6, 0, Math.PI * 2);
      ctx.fill();
      const bY = (timeSec * 10) % 9;
      ctx.fillStyle = '#a8ffcb';
      ctx.beginPath();
      ctx.arc(px - 2 + Math.sin(timeSec * 4) * 2, py - 3 - bY, 1.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'banner': {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(px, py + 10, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5e4028';
      ctx.fillRect(px - 1.5, py - 14, 3, 24);
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(px - 2.5, py - 16, 5, 3);
      const flutter = Math.sin(timeSec * 4 + px * 0.2) * 2.2;
      drawPolygon(
        ctx,
        [
          [px + 1, py - 13],
          [px + 13 + flutter, py - 11],
          [px + 11 + flutter * 1.2, py - 2],
          [px + 1, py - 4],
        ],
        '#9e3434',
        '#eab85c',
        1
      );
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(px + 5 + flutter * 0.5, py - 9, 3, 3);
      break;
    }

    case 'bookshelf': {
      ctx.fillStyle = '#5c3c22';
      ctx.fillRect(px - 11, py - 12, 22, 22);
      ctx.strokeStyle = '#382312';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - 11, py - 12, 22, 22);
      const bookCols = ['#a83c3c', '#3c6ea8', '#4fa85f', '#d9a441', '#8854a8'];
      for (let row = 0; row < 2; row++) {
        const sy = py - 9 + row * 10;
        ctx.fillStyle = '#2e1d0f';
        ctx.fillRect(px - 9, sy, 18, 7);
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = bookCols[(b + row * 2) % bookCols.length];
          ctx.fillRect(px - 8 + b * 3.5, sy + 1, 2.8, 6);
        }
      }
      break;
    }

    case 'barrel': {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(px, py + 8, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7d5432';
      ctx.beginPath();
      ctx.ellipse(px, py, 7.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#996a42';
      ctx.beginPath();
      ctx.ellipse(px, py - 6, 6.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#383d4a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px - 7, py - 2);
      ctx.lineTo(px + 7, py - 2);
      ctx.moveTo(px - 7, py + 4);
      ctx.lineTo(px + 7, py + 4);
      ctx.stroke();
      break;
    }

    case 'crate': {
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.fillRect(px - 8, py + 6, 16, 4);
      ctx.fillStyle = '#875c36';
      ctx.fillRect(px - 8, py - 7, 16, 15);
      ctx.strokeStyle = '#472e19';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - 8, py - 7, 16, 15);
      ctx.beginPath();
      ctx.moveTo(px - 7, py - 6);
      ctx.lineTo(px + 7, py + 7);
      ctx.stroke();
      ctx.fillStyle = '#a8774b';
      ctx.fillRect(px - 7, py - 6, 14, 2);
      break;
    }

    case 'sign': {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(px, py + 9, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4f341e';
      ctx.fillRect(px - 2, py, 4, 9);
      ctx.fillStyle = '#8c6239';
      ctx.fillRect(px - 10, py - 10, 20, 11);
      ctx.strokeStyle = '#422915';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px - 10, py - 10, 20, 11);
      ctx.fillStyle = '#e8d5b0';
      ctx.fillRect(px - 7, py - 7, 14, 1.5);
      ctx.fillRect(px - 7, py - 4, 10, 1.5);
      break;
    }

    case 'statue': {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(px, py + 9, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5c6375';
      ctx.fillRect(px - 8, py + 1, 16, 8);
      ctx.fillStyle = '#7e879c';
      ctx.fillRect(px - 5, py - 9, 10, 10);
      ctx.beginPath();
      ctx.arc(px, py - 13, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eab85c';
      ctx.fillRect(px - 1, py - 19, 2, 3);
      break;
    }
  }
}

export function drawHumanoidSprite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: {
    bodyColor: string;
    cloakColor: string;
    hairColor: string;
    dir: Direction;
    walkPhase: number;
    label?: string;
    questBadge?: boolean;
    heroId?: string;
  }
): void {
  const stride = Math.sin(opts.walkPhase);
  const bob = Math.abs(stride) * 2.2;
  const facingRight = opts.dir === 'right';
  const facingLeft = opts.dir === 'left';
  const facingUp = opts.dir === 'up';

  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 10, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated stepping legs & boots
  const leftLegY = cy + 6 + (stride > 0 ? -stride * 2.5 : 0);
  const rightLegY = cy + 6 + (stride < 0 ? stride * 2.5 : 0);
  ctx.fillStyle = '#252936';
  ctx.fillRect(cx - 5, leftLegY - bob * 0.4, 4, 6);
  ctx.fillRect(cx + 1, rightLegY - bob * 0.4, 4, 6);
  ctx.fillStyle = '#4a3525';
  ctx.fillRect(cx - 5.5, leftLegY + 4 - bob * 0.4, 4.5, 2.5);
  ctx.fillRect(cx + 1, rightLegY + 4 - bob * 0.4, 4.5, 2.5);

  // Flowing cloak tail behind character
  const cloakSway = stride * 2.2;
  drawPolygon(
    ctx,
    [
      [cx - 8, cy - 6 - bob],
      [cx + 8, cy - 6 - bob],
      [cx + 9 + cloakSway, cy + 9 - bob * 0.5],
      [cx - 9 + cloakSway, cy + 9 - bob * 0.5],
    ],
    opts.cloakColor
  );

  // Torso tunic / armor
  ctx.fillStyle = opts.bodyColor;
  ctx.fillRect(cx - 6, cy - 5 - bob, 12, 12);
  // Belt & buckle
  ctx.fillStyle = '#2b2019';
  ctx.fillRect(cx - 6, cy + 2 - bob, 12, 2.5);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(cx - 1.5, cy + 2 - bob, 3, 2.5);

  // Hero-specific signature armor/garment details
  if (opts.heroId === 'bram') {
    // Heavy storm-steel pauldrons
    ctx.fillStyle = '#8aa3bd';
    ctx.fillRect(cx - 9, cy - 7 - bob, 5, 5);
    ctx.fillRect(cx + 4, cy - 7 - bob, 5, 5);
    ctx.fillStyle = '#d4e8ff';
    ctx.fillRect(cx - 9, cy - 7 - bob, 5, 1.5);
    ctx.fillRect(cx + 4, cy - 7 - bob, 5, 1.5);
  } else if (opts.heroId === 'kaelen') {
    // Golden solar scarf
    ctx.fillStyle = '#eab85c';
    ctx.fillRect(cx - 6, cy - 6 - bob, 12, 3);
    drawPolygon(
      ctx,
      [
        [cx - 5, cy - 4 - bob],
        [cx - 10 + cloakSway, cy + 2 - bob],
        [cx - 6 + cloakSway, cy + 4 - bob],
      ],
      '#ffd98a'
    );
  } else if (opts.heroId === 'lyra') {
    // Alchemist coat lapel & hip potion flask
    ctx.fillStyle = '#b53c35';
    ctx.fillRect(cx - 7, cy - 5 - bob, 3, 11);
    ctx.fillRect(cx + 4, cy - 5 - bob, 3, 11);
    ctx.fillStyle = '#62c5f2';
    ctx.fillRect(cx + 5, cy + 2 - bob, 3, 4);
  } else if (opts.heroId === 'sera') {
    // Shadow sash
    ctx.fillStyle = '#6e49a8';
    ctx.fillRect(cx - 6, cy - 5 - bob, 12, 2.5);
  }

  // Animated arms
  const armSwing = stride * 2;
  ctx.fillStyle = opts.cloakColor;
  ctx.fillRect(cx - 8, cy - 4 - bob - armSwing * 0.5, 2.5, 7);
  ctx.fillRect(cx + 5.5, cy - 4 - bob + armSwing * 0.5, 2.5, 7);

  // Signature hero weapons (drawn cleanly on weapon side based on dir)
  const wSide = facingLeft ? -1 : 1;
  if (opts.heroId === 'kaelen') {
    // Solar chrono-blade
    const wx = cx + wSide * 8;
    const wy = cy - 2 - bob;
    ctx.strokeStyle = '#fff0c2';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(wx, wy + 2);
    ctx.lineTo(wx + wSide * 5, wy - 10);
    ctx.stroke();
    ctx.fillStyle = '#eab85c';
    ctx.fillRect(wx - 2, wy, 5, 2);
  } else if (opts.heroId === 'lyra') {
    // Ember-staff
    const wx = cx + wSide * 8;
    ctx.strokeStyle = '#6e4527';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, cy + 7 - bob);
    ctx.lineTo(wx + wSide * 2, cy - 13 - bob);
    ctx.stroke();
    ctx.fillStyle = '#ff7b47';
    ctx.beginPath();
    ctx.arc(wx + wSide * 2, cy - 14 - bob, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe594';
    ctx.beginPath();
    ctx.arc(wx + wSide * 2, cy - 14 - bob, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (opts.heroId === 'bram') {
    // Storm halberd
    const wx = cx + wSide * 9;
    ctx.strokeStyle = '#4f3b2b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(wx, cy + 8 - bob);
    ctx.lineTo(wx, cy - 17 - bob);
    ctx.stroke();
    drawPolygon(
      ctx,
      [
        [wx, cy - 18 - bob],
        [wx + wSide * 5, cy - 13 - bob],
        [wx, cy - 10 - bob],
      ],
      '#9fd9ff'
    );
  } else if (opts.heroId === 'sera') {
    // Twin astral daggers
    ctx.strokeStyle = '#d3b5ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy + 1 - bob);
    ctx.lineTo(cx - 12, cy - 4 - bob);
    ctx.moveTo(cx + 7, cy + 1 - bob);
    ctx.lineTo(cx + 12, cy - 4 - bob);
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = '#f0c8a8';
  ctx.beginPath();
  ctx.arc(cx, cy - 12 - bob, 7, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Hood
  ctx.fillStyle = opts.hairColor;
  if (facingUp) {
    ctx.beginPath();
    ctx.arc(cx, cy - 12.5 - bob, 7.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy - 14 - bob, 7.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 7, cy - 15 - bob, 3, 4);
    ctx.fillRect(cx + 4, cy - 15 - bob, 3, 4);
  }

  if (opts.heroId === 'sera') {
    // Pointed assassin hood
    drawPolygon(
      ctx,
      [
        [cx - 8, cy - 12 - bob],
        [cx, cy - 22 - bob],
        [cx + 8, cy - 12 - bob],
      ],
      '#352452'
    );
  }

  // Directional eyes with highlight
  if (!facingUp) {
    const eyeY = cy - 12 - bob;
    const drawEye = (ex: number) => {
      ctx.fillStyle = '#181a24';
      ctx.fillRect(ex, eyeY, 2.2, 2.4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ex + (facingRight ? 1 : 0), eyeY, 1, 1);
    };
    if (opts.dir === 'down') {
      drawEye(cx - 3.5);
      drawEye(cx + 1.5);
    } else if (facingLeft) {
      drawEye(cx - 4.5);
    } else if (facingRight) {
      drawEye(cx + 2.5);
    }
  }

  // Quest badge
  if (opts.questBadge) {
    const qBob = Math.sin(opts.walkPhase * 0.5 + cx * 0.05) * 1.5;
    ctx.fillStyle = 'rgba(255, 217, 138, 0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy - 27 - bob + qBob, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(cx, cy - 27 - bob + qBob, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1408';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', cx, cy - 24 - bob + qBob);
  }

  if (opts.label) {
    ctx.font = '600 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(12, 15, 23, 0.82)';
    const w = ctx.measureText(opts.label).width + 10;
    ctx.fillRect(cx - w / 2, cy + 16, w, 14);
    ctx.strokeStyle = 'rgba(234, 184, 92, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - w / 2, cy + 16, w, 14);
    ctx.fillStyle = '#f3eee2';
    ctx.fillText(opts.label, cx, cy + 26);
  }
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  archetype: string,
  primaryColor: string,
  accentColor: string,
  scale = 1,
  bob = 0
): void {
  const r = 13 * scale;
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.46)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12 * scale, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  const y = cy - bob;

  switch (archetype) {
    case 'slime': {
      // Translucent bulbous dome + floating core + gloss highlight
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(cx, y + 2 * scale, r * 0.92, Math.PI, 0);
      ctx.lineTo(cx + r * 0.98, y + 8 * scale);
      ctx.lineTo(cx - r * 0.98, y + 8 * scale);
      ctx.closePath();
      ctx.fill();
      // Core nucleus
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(cx, y + 1 * scale, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      // Gloss crescent
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.35, y - r * 0.32, r * 0.28, r * 0.14, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Glowing eyes
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - 4.5 * scale, y - 2.5 * scale, 3 * scale, 3 * scale);
      ctx.fillRect(cx + 1.5 * scale, y - 2.5 * scale, 3 * scale, 3 * scale);
      break;
    }

    case 'wolf': {
      // Prowling beast: haunches, spiky mane, snout, pointed ears, bushy tail
      drawPolygon(
        ctx,
        [
          [cx + r * 0.7, y + 1 * scale],
          [cx + r * 1.25, y - 6 * scale],
          [cx + r * 0.95, y + 4 * scale],
        ],
        primaryColor
      );
      // Body & legs
      ctx.fillStyle = primaryColor;
      ctx.fillRect(cx - r * 0.7, y - 3 * scale, r * 1.45, 8.5 * scale);
      ctx.fillRect(cx - r * 0.65, y + 4 * scale, 3 * scale, 6 * scale);
      ctx.fillRect(cx + r * 0.4, y + 4 * scale, 3 * scale, 6 * scale);
      // Spiky mane & wolf head facing left
      drawPolygon(
        ctx,
        [
          [cx - r * 0.95, y - 6 * scale],
          [cx - r * 0.5, y - 13 * scale],
          [cx - r * 0.15, y - 6 * scale],
          [cx + r * 0.15, y - 10 * scale],
          [cx + r * 0.3, y - 2 * scale],
          [cx - r * 0.9, y + 1 * scale],
        ],
        primaryColor
      );
      // Snout & fang
      drawPolygon(
        ctx,
        [
          [cx - r * 0.85, y - 4 * scale],
          [cx - r * 1.25, y - 1 * scale],
          [cx - r * 0.85, y + 2 * scale],
        ],
        primaryColor
      );
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - r * 1.05, y + 0.5 * scale, 1.8 * scale, 2 * scale);
      // Fierce glowing eye
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - r * 0.78, y - 4.5 * scale, 3 * scale, 2 * scale);
      break;
    }

    case 'bandit': {
      // Hooded rogue with scarf mask and curved scimitar
      drawPolygon(
        ctx,
        [
          [cx - r * 0.7, y + r * 0.75],
          [cx - r * 0.55, y - r * 0.45],
          [cx + r * 0.55, y - r * 0.45],
          [cx + r * 0.7, y + r * 0.75],
        ],
        primaryColor
      );
      // Hood & mask
      ctx.fillStyle = '#252936';
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.6, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - r * 0.38, y - r * 0.55, r * 0.76, 3.5 * scale);
      // Eyes
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(cx - 4 * scale, y - r * 0.72, 2.5 * scale, 2 * scale);
      ctx.fillRect(cx + 1.5 * scale, y - r * 0.72, 2.5 * scale, 2 * scale);
      // Curved scimitar
      ctx.strokeStyle = '#d9e4f5';
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.65, y + 2 * scale);
      ctx.lineTo(cx - r * 1.15, y - 5 * scale);
      ctx.lineTo(cx - r * 0.9, y - 10 * scale);
      ctx.stroke();
      break;
    }

    case 'construct': {
      // Brass/iron clockwork automaton with shoulder gears & arcane core
      ctx.fillStyle = primaryColor;
      ctx.fillRect(cx - r * 0.78, y - r * 0.85, r * 1.56, r * 1.5);
      // Shoulder pistons
      ctx.fillStyle = '#363d4d';
      ctx.fillRect(cx - r * 1.05, y - r * 0.7, r * 0.32, r * 0.9);
      ctx.fillRect(cx + r * 0.73, y - r * 0.7, r * 0.32, r * 0.9);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.6 * scale;
      ctx.strokeRect(cx - r * 0.78, y - r * 0.85, r * 1.56, r * 1.5);
      // Visor slit
      ctx.fillStyle = '#181c26';
      ctx.fillRect(cx - r * 0.5, y - r * 0.65, r, 3.2 * scale);
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - r * 0.35, y - r * 0.6, r * 0.7, 2 * scale);
      // Glowing chest core
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(cx, y + 1 * scale, 4.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, y + 1 * scale, 1.8 * scale, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'elemental': {
      // Swirling vortex aura + floating diamond shards + glowing crystal core
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.8 * scale;
      ctx.beginPath();
      ctx.ellipse(cx, y, r * 1.05, r * 0.48, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, y, r * 1.05, r * 0.48, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      // Core crystal diamond
      drawPolygon(
        ctx,
        [
          [cx, y - r * 1.05],
          [cx + r * 0.68, y],
          [cx, y + r * 0.9],
          [cx - r * 0.68, y],
        ],
        primaryColor,
        accentColor,
        1.5 * scale
      );
      // Floating orbital shards
      for (const sx of [-1, 1]) {
        drawPolygon(
          ctx,
          [
            [cx + sx * r * 0.95, y - r * 0.65],
            [cx + sx * r * 1.15, y - r * 0.3],
            [cx + sx * r * 0.85, y - r * 0.15],
          ],
          accentColor
        );
      }
      // Radiant eyes
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 4 * scale, y - 3 * scale, 2.5 * scale, 2.5 * scale);
      ctx.fillRect(cx + 1.5 * scale, y - 3 * scale, 2.5 * scale, 2.5 * scale);
      break;
    }

    case 'cultist': {
      // Tall robed zealot with pointed cowl, ritual sash, and floating tome/staff
      drawPolygon(
        ctx,
        [
          [cx, y - r * 1.25],
          [cx + r * 0.85, y + r * 0.82],
          [cx - r * 0.85, y + r * 0.82],
        ],
        primaryColor
      );
      // Ritual gold/crimson sash
      drawPolygon(
        ctx,
        [
          [cx - r * 0.25, y - r * 0.2],
          [cx + r * 0.25, y - r * 0.2],
          [cx + r * 0.35, y + r * 0.82],
          [cx - r * 0.35, y + r * 0.82],
        ],
        accentColor
      );
      // Hood shadow & glowing eyes
      ctx.fillStyle = '#120d1a';
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.55, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffdf78';
      ctx.fillRect(cx - 3.5 * scale, y - r * 0.6, 2.2 * scale, 2 * scale);
      ctx.fillRect(cx + 1.3 * scale, y - r * 0.6, 2.2 * scale, 2 * scale);
      // Ritual staff
      ctx.strokeStyle = '#634832';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.82, y + r * 0.75);
      ctx.lineTo(cx + r * 0.82, y - r * 0.95);
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(cx + r * 0.82, y - r * 1.05, 3 * scale, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'golem': {
      // Massive stone/crystal colossus with boulder shoulders, hanging fists, rune cracks
      ctx.fillStyle = primaryColor;
      // Boulder shoulders
      ctx.beginPath();
      ctx.arc(cx - r * 0.78, y - r * 0.38, r * 0.48, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.78, y - r * 0.38, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
      // Heavy torso
      drawPolygon(
        ctx,
        [
          [cx - r * 0.78, y - r * 0.85],
          [cx + r * 0.78, y - r * 0.85],
          [cx + r * 0.55, y + r * 0.75],
          [cx - r * 0.55, y + r * 0.75],
        ],
        primaryColor,
        '#252936',
        1.5 * scale
      );
      // Heavy fists
      ctx.fillStyle = primaryColor;
      ctx.fillRect(cx - r * 1.15, y + 2 * scale, r * 0.42, r * 0.52);
      ctx.fillRect(cx + r * 0.73, y + 2 * scale, r * 0.42, r * 0.52);
      // Rune fissures & glowing core
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.8 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.4, y - r * 0.55);
      ctx.lineTo(cx, y - r * 0.1);
      ctx.lineTo(cx + r * 0.4, y - r * 0.55);
      ctx.stroke();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.1, 4 * scale, 0, Math.PI * 2);
      ctx.fill();
      // Sunken eye-slit
      ctx.fillStyle = '#141720';
      ctx.fillRect(cx - r * 0.35, y - r * 0.72, r * 0.7, 3 * scale);
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - 2.5 * scale, y - r * 0.7, 5 * scale, 2 * scale);
      break;
    }

    case 'wraith': {
      // Tattered floating shroud with spectral wisps, skull mask, and raised claws
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.2, r * 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      drawPolygon(
        ctx,
        [
          [cx, y - r * 1.15],
          [cx + r * 0.78, y - r * 0.2],
          [cx + r * 0.85, y + r * 0.85],
          [cx + r * 0.35, y + r * 0.5],
          [cx, y + r * 0.92],
          [cx - r * 0.35, y + r * 0.5],
          [cx - r * 0.85, y + r * 0.85],
          [cx - r * 0.78, y - r * 0.2],
        ],
        primaryColor
      );
      // Ghostly mask
      ctx.fillStyle = '#e8eef5';
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.45, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#12151f';
      ctx.fillRect(cx - 4 * scale, y - r * 0.52, 2.5 * scale, 3 * scale);
      ctx.fillRect(cx + 1.5 * scale, y - r * 0.52, 2.5 * scale, 3 * scale);
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - 3.3 * scale, y - r * 0.46, 1.4 * scale, 1.4 * scale);
      ctx.fillRect(cx + 2 * scale, y - r * 0.46, 1.4 * scale, 1.4 * scale);
      // Raised spectral claws
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.6, y - 2 * scale);
      ctx.lineTo(cx - r * 1.05, y - 8 * scale);
      ctx.moveTo(cx + r * 0.6, y - 2 * scale);
      ctx.lineTo(cx + r * 1.05, y - 8 * scale);
      ctx.stroke();
      break;
    }

    case 'hydra': {
      // Coiled body + 3 sinuous dragon necks & horned heads
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.ellipse(cx, y + r * 0.32, r * 0.9, r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      const heads: Array<[number, number, number]> = [
        [cx - r * 0.72, y - r * 0.68, 0.82],
        [cx, y - r * 1.05, 1.0],
        [cx + r * 0.72, y - r * 0.68, 0.82],
      ];
      for (const [hx, hy, hs] of heads) {
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 4.2 * scale * hs;
        ctx.beginPath();
        ctx.moveTo(cx, y + r * 0.15);
        ctx.lineTo(hx, hy + 4 * scale);
        ctx.stroke();
        // Horned head
        drawPolygon(
          ctx,
          [
            [hx - 5 * scale * hs, hy + 3 * scale],
            [hx - 7 * scale * hs, hy - 5 * scale * hs],
            [hx, hy - 2 * scale],
            [hx + 7 * scale * hs, hy - 5 * scale * hs],
            [hx + 5 * scale * hs, hy + 3 * scale],
          ],
          primaryColor,
          accentColor,
          1 * scale
        );
        ctx.fillStyle = accentColor;
        ctx.fillRect(hx - 3 * scale * hs, hy - 1 * scale, 2 * scale, 2 * scale);
        ctx.fillRect(hx + 1 * scale * hs, hy - 1 * scale, 2 * scale, 2 * scale);
      }
      break;
    }

    case 'knight': {
      // Heavy armored sentinel with horned greathelm, tower shield, & greatsword
      ctx.fillStyle = primaryColor;
      ctx.fillRect(cx - r * 0.65, y - r * 0.4, r * 1.3, r * 1.15);
      // Pauldrons
      drawPolygon(
        ctx,
        [
          [cx - r * 0.95, y - r * 0.35],
          [cx - r * 0.45, y - r * 0.6],
          [cx - r * 0.45, y - r * 0.05],
        ],
        primaryColor,
        accentColor,
        1.2 * scale
      );
      drawPolygon(
        ctx,
        [
          [cx + r * 0.95, y - r * 0.35],
          [cx + r * 0.45, y - r * 0.6],
          [cx + r * 0.45, y - r * 0.05],
        ],
        primaryColor,
        accentColor,
        1.2 * scale
      );
      // Greathelm + plume/horns
      ctx.fillStyle = primaryColor;
      ctx.fillRect(cx - r * 0.36, y - r * 0.95, r * 0.72, r * 0.55);
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - r * 0.28, y - r * 0.72, r * 0.56, 2.2 * scale);
      drawPolygon(
        ctx,
        [
          [cx - r * 0.15, y - r * 0.95],
          [cx, y - r * 1.32],
          [cx + r * 0.15, y - r * 0.95],
        ],
        accentColor
      );
      // Tower shield & upright greatsword
      ctx.fillStyle = '#2d3547';
      ctx.fillRect(cx - r * 1.05, y - r * 0.2, r * 0.48, r * 0.88);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.4 * scale;
      ctx.strokeRect(cx - r * 1.05, y - r * 0.2, r * 0.48, r * 0.88);
      ctx.strokeStyle = '#e2ecff';
      ctx.lineWidth = 2.6 * scale;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.85, y + r * 0.5);
      ctx.lineTo(cx + r * 0.85, y - r * 1.1);
      ctx.stroke();
      break;
    }

    case 'archon': {
      // Winged celestial/ashen adjudicator with 4 geometric blade-wings & halo
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.8 * scale;
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.65, r * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      for (const sx of [-1, 1]) {
        drawPolygon(
          ctx,
          [
            [cx + sx * r * 0.3, y - r * 0.2],
            [cx + sx * r * 1.45, y - r * 0.95],
            [cx + sx * r * 1.05, y - r * 0.1],
          ],
          accentColor
        );
        drawPolygon(
          ctx,
          [
            [cx + sx * r * 0.3, y + r * 0.1],
            [cx + sx * r * 1.3, y + r * 0.25],
            [cx + sx * r * 0.85, y + r * 0.65],
          ],
          primaryColor
        );
      }
      // Armored torso
      drawPolygon(
        ctx,
        [
          [cx, y - r * 0.9],
          [cx + r * 0.55, y - r * 0.2],
          [cx, y + r * 0.85],
          [cx - r * 0.55, y - r * 0.2],
        ],
        primaryColor,
        accentColor,
        1.5 * scale
      );
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.2, 3.2 * scale, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sovereign': {
      // Majestic boss: floating Sundial sigil behind back, sweeping cape, spiked crown, blazing core
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.28, r * 1.05, 0, Math.PI * 2);
      ctx.stroke();
      // Sweeping royal mantle
      drawPolygon(
        ctx,
        [
          [cx - r * 0.8, y - r * 0.45],
          [cx + r * 0.8, y - r * 0.45],
          [cx + r * 1.1, y + r * 0.85],
          [cx - r * 1.1, y + r * 0.85],
        ],
        primaryColor
      );
      // Shoulder spires & jagged crown
      drawPolygon(
        ctx,
        [
          [cx - r * 0.95, y - r * 0.35],
          [cx - r * 1.15, y - r * 0.95],
          [cx - r * 0.45, y - r * 0.55],
        ],
        accentColor
      );
      drawPolygon(
        ctx,
        [
          [cx + r * 0.95, y - r * 0.35],
          [cx + r * 1.15, y - r * 0.95],
          [cx + r * 0.45, y - r * 0.55],
        ],
        accentColor
      );
      drawPolygon(
        ctx,
        [
          [cx - r * 0.42, y - r * 0.72],
          [cx - r * 0.35, y - r * 1.25],
          [cx - r * 0.1, y - r * 0.95],
          [cx, y - r * 1.4],
          [cx + r * 0.1, y - r * 0.95],
          [cx + r * 0.35, y - r * 1.25],
          [cx + r * 0.42, y - r * 0.72],
        ],
        accentColor
      );
      // Blazing core
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.15, 4.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'chronophage': {
      // Cosmic eldritch entity: concentric counter-rotating clock-rings, 4 scythe limbs, fractured hourglass singularity
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2.2 * scale;
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.15, r * 1.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([5 * scale, 4 * scale]);
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.15, r * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Four skeletal void-scythe appendages
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        drawPolygon(
          ctx,
          [
            [cx + sx * r * 0.4, y + sy * r * 0.2],
            [cx + sx * r * 1.42, y + sy * r * 0.85],
            [cx + sx * r * 1.0, y + sy * r * 0.95],
          ],
          primaryColor,
          accentColor,
          1.2 * scale
        );
      }
      // Hourglass singularity maw
      drawPolygon(
        ctx,
        [
          [cx - r * 0.52, y - r * 0.95],
          [cx + r * 0.52, y - r * 0.95],
          [cx + r * 0.12, y - r * 0.15],
          [cx + r * 0.52, y + r * 0.65],
          [cx - r * 0.52, y + r * 0.65],
          [cx - r * 0.12, y - r * 0.15],
        ],
        primaryColor,
        accentColor,
        1.6 * scale
      );
      // Blinding violet singularity eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.15, 4.8 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(cx, y - r * 0.15, 2.5 * scale, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default: {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.arc(cx, y - 2 * scale, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accentColor;
      ctx.fillRect(cx - 4 * scale, y - 5 * scale, 3 * scale, 3 * scale);
      ctx.fillRect(cx + 2 * scale, y - 5 * scale, 3 * scale, 3 * scale);
      break;
    }
  }
}
