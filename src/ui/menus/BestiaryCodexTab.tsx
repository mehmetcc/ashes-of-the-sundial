import React, { useState } from 'react';
import { CODEX_ENTRIES } from '../../data/codex';
import { ENEMIES } from '../../data/enemies';
import { audioEngine } from '../../engine/audioEngine';
import { MusicTrackId } from '../../types/core';
import { GameState } from '../../types/save';

interface Props {
  state: GameState;
}

const JUKEBOX_TRACKS: Array<{ id: MusicTrackId; label: string }> = [
  { id: 'title', label: 'Ashes of the Sundial (Main Theme)' },
  { id: 'town', label: 'Oakhaven Hearth' },
  { id: 'overworld', label: 'Roads of Vaeloria' },
  { id: 'dungeon', label: 'Sanctum of Brass & Frost' },
  { id: 'battle', label: 'Edge of the Hour' },
  { id: 'boss', label: 'Warden Collision' },
  { id: 'final_boss', label: 'Chronos Unchained' },
  { id: 'campfire', label: 'Rest Beneath Noonlight' },
];

export const BestiaryCodexTab: React.FC<Props> = ({ state }) => {
  const [sub, setSub] = useState<'bestiary' | 'codex' | 'jukebox'>('bestiary');
  const enemyList = Object.values(ENEMIES);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className={sub === 'bestiary' ? 'btn-primary' : ''} onClick={() => setSub('bestiary')} style={{ padding: '6px 14px', fontSize: 12 }}>
          Bestiary ({Object.keys(state.bestiaryDiscovered).length}/{enemyList.length})
        </button>
        <button className={sub === 'codex' ? 'btn-primary' : ''} onClick={() => setSub('codex')} style={{ padding: '6px 14px', fontSize: 12 }}>
          Codex ({state.unlockedCodex.length}/{CODEX_ENTRIES.length})
        </button>
        <button className={sub === 'jukebox' ? 'btn-primary' : ''} onClick={() => setSub('jukebox')} style={{ padding: '6px 14px', fontSize: 12 }}>
          Chrono-Chime Jukebox
        </button>
      </div>

      <div className="scrollbar-thin" style={{ overflowY: 'auto', flex: 1 }}>
        {sub === 'bestiary' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {enemyList.map((e) => {
              const seen = Boolean(state.bestiaryDiscovered[e.id]);
              const knownWeaks = state.bestiaryDiscovered[e.id] ?? [];
              const kills = state.bestiaryKills[e.id] ?? 0;
              return (
                <div
                  key={e.id}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    opacity: seen ? 1 : 0.55,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{seen ? e.name : '??? Unknown Foe'}</span>
                    <span style={{ fontSize: 11, color: 'var(--gold)' }}>Lv {e.level}</span>
                  </div>
                  {seen ? (
                    <>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {e.region} • HP {e.stats.maxHp} • Shields {e.maxShields} • Slain: {kills}
                      </div>
                      <div style={{ display: 'flex', gap: 4, marginTop: 5, flexWrap: 'wrap' }}>
                        {e.weaknesses.map((w) => (
                          <span key={w} className={`elem-badge elem-${w}`}>
                            {knownWeaks.includes(w) ? w : '?'}
                          </span>
                        ))}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 6 }}>{e.bestiaryLore}</div>
                    </>
                  ) : (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Region: {e.region}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {sub === 'codex' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {CODEX_ENTRIES.map((c) => {
              const unlocked = state.unlockedCodex.includes(c.id);
              return (
                <div
                  key={c.id}
                  style={{
                    padding: 12,
                    borderRadius: 8,
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    opacity: unlocked ? 1 : 0.45,
                  }}
                >
                  <div className="font-display" style={{ fontSize: 15, color: 'var(--gold-bright)' }}>
                    {unlocked ? c.title : 'Locked Chronicle'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.subtitle}</div>
                  {unlocked && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>{c.body}</div>}
                </div>
              );
            })}
          </div>
        )}

        {sub === 'jukebox' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Listen to any procedural Sundial theme synthesized in real time via Web Audio.
            </div>
            {JUKEBOX_TRACKS.map((t) => (
              <div
                key={t.id}
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: 'var(--bg-card)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 13 }}>{t.label}</span>
                <button className="btn-primary" onClick={() => audioEngine.playTrack(t.id)} style={{ padding: '5px 14px', fontSize: 11 }}>
                  Play Theme
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
