import React, { useEffect, useRef } from 'react';
import { formatPlayTime, listSaveSlots, loadGameFromSlot, SaveSlotId } from '../engine/saveSystem';
import { GameState } from '../types/save';

interface Props {
  onNewGame: () => void;
  onLoadGame: (state: GameState) => void;
}

export const TitleScreen: React.FC<Props> = ({ onNewGame, onLoadGame }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slots = listSaveSlots();
  const hasAutosave = Boolean(slots.find((s) => s.slotId === 'autosave')?.meta);
  const anySave = slots.find((s) => s.meta !== null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = (canvas.width = canvas.clientWidth || 1024);
          const h = (canvas.height = canvas.clientHeight || 640);
          const t = (now - start) / 1000;

          const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.42, w * 0.65);
          grad.addColorStop(0, '#3d2a1d');
          grad.addColorStop(0.45, '#1a2033');
          grad.addColorStop(1, '#090b10');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          // Rotating golden Sundial Rings & hour ticks
          ctx.save();
          ctx.translate(w * 0.5, h * 0.42);
          const outerR = Math.min(w, h) * 0.31;
          ctx.strokeStyle = 'rgba(234, 184, 92, 0.25)';
          ctx.lineWidth = 2;
          ctx.rotate(t * 0.08);
          ctx.beginPath();
          ctx.arc(0, 0, outerR, 0, Math.PI * 2);
          ctx.stroke();

          for (let tick = 0; tick < 12; tick++) {
            const ang = (tick / 12) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * (outerR - 9), Math.sin(ang) * (outerR - 9));
            ctx.lineTo(Math.cos(ang) * (outerR + 4), Math.sin(ang) * (outerR + 4));
            ctx.stroke();
          }

          ctx.rotate(-t * 0.16);
          ctx.setLineDash([8, 6]);
          ctx.strokeStyle = 'rgba(255, 217, 138, 0.38)';
          ctx.beginPath();
          ctx.arc(0, 0, Math.min(w, h) * 0.22, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = 'rgba(180, 138, 255, 0.2)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, Math.min(w, h) * 0.14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Drifting embers
          ctx.fillStyle = 'rgba(255, 212, 128, 0.55)';
          for (let i = 0; i < 32; i++) {
            const px = ((i * 173 + t * 18) % w + w) % w;
            const py = (((i * 251 - t * (14 + (i % 4) * 5)) % h) + h) % h;
            ctx.beginPath();
            ctx.arc(px, py, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleLoad = (slotId: SaveSlotId) => {
    const payload = loadGameFromSlot(slotId);
    if (payload) onLoadGame(payload.state);
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

      <div
        className="panel-ornate fade-in-up"
        style={{
          position: 'relative',
          zIndex: 2,
          width: 'min(540px, 92vw)',
          padding: '36px 34px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 15,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.78), 0 0 42px rgba(234, 184, 92, 0.16), inset 0 1px 0 rgba(255, 224, 158, 0.22)',
        }}
      >
        <div style={{ fontSize: 11, letterSpacing: '0.24em', color: 'var(--gold)', textTransform: 'uppercase' }}>
          A Tactical HD-2D Chronomancy RPG
        </div>
        <h1
          className="font-display"
          style={{
            margin: 0,
            fontSize: 40,
            color: 'var(--gold-bright)',
            lineHeight: 1.1,
            textShadow: '0 4px 20px rgba(234, 184, 92, 0.35)',
          }}
        >
          Ashes of the Sundial
        </h1>
        <div className="gilded-divider" />
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          Eight chapters across fourteen sunlit ruins, volcanic crucibles, frozen sanctums, and drowned catacombs. Reclaim the four Shards before the twelfth hour freezes forever.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
          <button className="btn-primary" onClick={onNewGame} style={{ padding: '12px 20px', fontSize: 15 }}>
            Begin New Journey
          </button>

          {anySave && (
            <button
              onClick={() => handleLoad(hasAutosave ? 'autosave' : anySave.slotId)}
              style={{ padding: '10px 20px', fontSize: 14, borderColor: 'var(--border-gold)' }}
            >
              Continue ({anySave.meta!.mapName} • Ch {anySave.meta!.chapter})
            </button>
          )}
        </div>

        {slots.some((s) => s.meta) && (
          <div style={{ marginTop: 8, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Saved Journeys</div>
            {slots.map(({ slotId, meta }) =>
              meta ? (
                <button
                  key={slotId}
                  onClick={() => handleLoad(slotId)}
                  style={{
                    padding: '7px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 12,
                  }}
                >
                  <span>
                    <b style={{ color: 'var(--gold)' }}>{slotId.toUpperCase()}</b> — {meta.mapName} (Ch {meta.chapter})
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Lv {meta.partyLevelAvg} • {formatPlayTime(meta.playTimeSeconds)}
                  </span>
                </button>
              ) : null
            )}
          </div>
        )}

        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
          WASD / Arrows Move • E / Space Interact • Shift Sprint • Esc Menu • M Map • J Journal
        </div>
      </div>
    </div>
  );
};
