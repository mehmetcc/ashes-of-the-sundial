import React, { useEffect, useRef, useState } from 'react';
import { HERO_TEMPLATES } from '../data/heroes';
import { MAPS } from '../data/maps';
import { getActiveQuestWaypoint } from '../engine/questEngine';
import { formatPlayTime } from '../engine/saveSystem';
import { getHeroDerivedStats } from '../engine/stateManager';
import { renderPortraitSvg } from '../renderer/portraitRenderer';
import { renderMinimapCanvas } from '../renderer/worldRenderer';
import { GameState } from '../types/save';
import { PauseTabId } from './PauseMenu';

interface Props {
  state: GameState;
  toasts: Array<{ id: number; text: string }>;
  onOpenTab: (tab: PauseTabId) => void;
  onInteract: () => void;
  hasInteractable: boolean;
  isSprinting?: boolean;
}

export const OverworldHud: React.FC<Props> = ({
  state,
  toasts,
  onOpenTab,
  onInteract,
  hasInteractable,
  isSprinting = false,
}) => {
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const [showControls, setShowControls] = useState(false);
  const map = MAPS[state.mapId];
  const waypoint = getActiveQuestWaypoint(state);

  useEffect(() => {
    if (minimapRef.current && state.settings.showMinimap) {
      renderMinimapCanvas(minimapRef.current, state);
    }
  }, [state]);

  let arrow = '';
  let distText = '';
  if (waypoint && waypoint.isSameMap) {
    const dx = waypoint.x - state.playerX;
    const dy = waypoint.y - state.playerY;
    const dist = Math.round(Math.hypot(dx, dy));
    distText = `${dist}m`;
    if (Math.abs(dx) > Math.abs(dy)) arrow = dx > 0 ? '→' : '←';
    else arrow = dy > 0 ? '↓' : '↑';
  }

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 20, padding: 14 }}>
      {/* Top Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        {/* Location & Gold */}
        <div
          className="panel-ornate"
          style={{
            padding: '10px 14px',
            pointerEvents: 'auto',
            minWidth: 220,
          }}
        >
          <div style={{ fontSize: 10, color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Chapter {state.chapter} • Rec Lv {map?.recommendedLevel ?? 1}
          </div>
          <div className="font-display" style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>
            {map?.name ?? state.mapId}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 12, marginTop: 3 }}>
            <span style={{ color: 'var(--gold)' }}>{state.gold} Gold</span>
            <span>{formatPlayTime(state.playTimeSeconds)}</span>
            {isSprinting && <span className="sprint-pill">⚡ Sprinting</span>}
          </div>
        </div>

        {/* Active Quest Tracker */}
        {waypoint && (
          <div
            className="panel-ornate"
            style={{
              padding: '9px 16px',
              pointerEvents: 'auto',
              maxWidth: 360,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 10, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Tracked Quest
            </div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{waypoint.questTitle}</div>
            <div style={{ fontSize: 12, color: 'var(--frost)', marginTop: 2 }}>
              {arrow ? `${arrow} ` : '◆ '}
              {waypoint.label} {distText && `(${distText})`}
            </div>
          </div>
        )}

        {/* Right: Quick Bar + Minimap */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, pointerEvents: 'auto' }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button onClick={() => onOpenTab('party')} style={{ padding: '5px 9px', fontSize: 11 }}>Party [I]</button>
            <button onClick={() => onOpenTab('skills')} style={{ padding: '5px 9px', fontSize: 11 }}>Skills [K]</button>
            <button onClick={() => onOpenTab('journal')} style={{ padding: '5px 9px', fontSize: 11 }}>Quests [J]</button>
            <button onClick={() => onOpenTab('map')} style={{ padding: '5px 9px', fontSize: 11 }}>Map [M]</button>
            <button onClick={() => onOpenTab('codex')} style={{ padding: '5px 9px', fontSize: 11 }}>Codex [C]</button>
            <button className="btn-primary" onClick={() => onOpenTab('save')} style={{ padding: '5px 10px', fontSize: 11 }}>
              Menu [Esc]
            </button>
          </div>

          {state.settings.showMinimap && (
            <div
              className="panel-ornate"
              style={{ padding: 4, borderRadius: 8 }}
            >
              <canvas ref={minimapRef} width={156} height={110} style={{ display: 'block', borderRadius: 5 }} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div
        style={{
          position: 'fixed',
          left: 14,
          right: 14,
          bottom: 14,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 12,
        }}
      >
        {/* Party Cards */}
        <div style={{ display: 'flex', gap: 8, pointerEvents: 'auto', flexWrap: 'wrap' }}>
          {state.partyOrder.map((heroId) => {
            const h = state.heroes[heroId];
            const tpl = HERO_TEMPLATES[heroId];
            const d = getHeroDerivedStats(h);
            const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / d.maxHp) * 100)));
            const mpPct = Math.max(0, Math.min(100, Math.round((h.mp / d.maxMp) * 100)));
            return (
              <div
                key={heroId}
                className="panel-ornate"
                onClick={() => onOpenTab('party')}
                style={{
                  padding: '7px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  minWidth: 168,
                  cursor: 'pointer',
                }}
              >
                {renderPortraitSvg(heroId, 'neutral', 38)}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700 }}>
                    <span>{tpl.name.split(' ')[0]}</span>
                    <span style={{ color: 'var(--gold)' }}>Lv {h.level}</span>
                  </div>
                  <div className="bar-track" style={{ marginTop: 3 }}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${hpPct}%`,
                        background: hpPct > 50 ? 'var(--hp-green)' : hpPct > 25 ? 'var(--hp-warn)' : 'var(--hp-crit)',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 1 }}>
                    HP {h.hp}/{d.maxHp}
                  </div>
                  <div className="bar-track" style={{ height: 5, marginTop: 2 }}>
                    <div className="bar-fill" style={{ width: `${mpPct}%`, background: 'var(--mp-blue)' }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Toasts + Touch/Mouse Interact button */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, pointerEvents: 'auto' }}>
          {toasts.map((t) => (
            <div
              key={t.id}
              className="panel-ornate fade-in-up"
              style={{
                padding: '7px 14px',
                fontSize: 12,
                color: 'var(--gold-bright)',
                borderColor: 'var(--gold-bright)',
              }}
            >
              {t.text}
            </div>
          ))}

          {hasInteractable && (
            <button className="btn-primary" onClick={onInteract} style={{ padding: '8px 16px', fontSize: 13 }}>
              Interact [E / Space]
            </button>
          )}

          {showControls && (
            <div
              className="panel-ornate fade-in-up"
              style={{
                padding: '10px 14px',
                fontSize: 11,
                width: 270,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div className="font-display" style={{ fontSize: 12, color: 'var(--gold-bright)', marginBottom: 2 }}>
                Adventurer Controls
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Move</span>
                <b style={{ color: 'var(--text-primary)' }}>WASD / Arrows</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Sprint / Preemptive</span>
                <b style={{ color: 'var(--text-primary)' }}>Hold Shift</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Interact</span>
                <b style={{ color: 'var(--text-primary)' }}>E / Space / Click</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Menus</span>
                <b style={{ color: 'var(--text-primary)' }}>I / K / J / M / C / Esc</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Battle Shortcuts</span>
                <b style={{ color: 'var(--text-primary)' }}>1-5, A (Auto), Tab</b>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowControls((v) => !v)}
            style={{
              padding: '5px 11px',
              fontSize: 11,
              borderRadius: 99,
              borderColor: showControls ? 'var(--gold-bright)' : 'var(--border-gold)',
              color: showControls ? 'var(--gold-bright)' : 'var(--text-secondary)',
            }}
          >
            [?] Controls
          </button>
        </div>
      </div>
    </div>
  );
};
