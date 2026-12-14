import React from 'react';
import { MAP_LIST, MAPS, WAYSTONES } from '../../data/maps';
import { GameState } from '../../types/save';

interface Props {
  state: GameState;
  onFastTravel: (mapId: string, x: number, y: number) => void;
}

export const WorldMapTab: React.FC<Props> = ({ state, onFastTravel }) => {
  const curMap = MAPS[state.mapId];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 270px', gap: 14, height: '100%' }}>
      {/* Interactive Node Graph of Vaeloria */}
      <div
        style={{
          position: 'relative',
          borderRadius: 10,
          background: 'radial-gradient(circle at 55% 40%, #242e47 0%, #101521 100%)',
          border: '1px solid var(--border-gold)',
          overflow: 'hidden',
        }}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          {MAP_LIST.map((m) =>
            m.connectedMapIds.map((targetId) => {
              const t = MAPS[targetId];
              if (!t || m.id > targetId) return null;
              return (
                <line
                  key={`${m.id}_${targetId}`}
                  x1={m.worldMapPos.x}
                  y1={m.worldMapPos.y}
                  x2={t.worldMapPos.x}
                  y2={t.worldMapPos.y}
                  stroke="rgba(234, 184, 92, 0.35)"
                  strokeWidth="0.6"
                  strokeDasharray="1.4 1"
                />
              );
            })
          )}
        </svg>

        {MAP_LIST.map((m) => {
          const visited = state.visitedMaps.includes(m.id);
          const isCurrent = state.mapId === m.id;
          return (
            <div
              key={m.id}
              style={{
                position: 'absolute',
                left: `${m.worldMapPos.x}%`,
                top: `${m.worldMapPos.y}%`,
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  width: isCurrent ? 16 : 12,
                  height: isCurrent ? 16 : 12,
                  margin: '0 auto',
                  borderRadius: '50%',
                  background: isCurrent ? '#ffd98a' : visited ? '#62c5f2' : '#4a5366',
                  border: '2px solid #0d1017',
                  boxShadow: isCurrent ? '0 0 12px #ffd98a' : 'none',
                }}
              />
              <div
                style={{
                  marginTop: 2,
                  fontSize: 10,
                  fontWeight: isCurrent ? 800 : 600,
                  color: isCurrent ? '#ffd98a' : visited ? '#f3eee2' : '#7d879f',
                  textShadow: '0 1px 4px #000',
                  whiteSpace: 'nowrap',
                }}
              >
                {m.name} {visited ? `(Lv ${m.recommendedLevel})` : '(Uncharted)'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Waystone Fast Travel Panel */}
      <div
        className="scrollbar-thin"
        style={{
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          padding: 10,
          borderRadius: 10,
          background: 'rgba(13, 17, 26, 0.72)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="font-display" style={{ fontSize: 15, color: 'var(--gold)' }}>
          Waystone Fast Travel
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
          Current Region: <b>{curMap?.name}</b>
        </div>

        {WAYSTONES.map((ws) => {
          const unlocked = state.unlockedWaystones.includes(ws.id);
          return (
            <button
              key={ws.id}
              disabled={!unlocked}
              onClick={() => onFastTravel(ws.mapId, ws.x, ws.y + 1)}
              style={{
                padding: 9,
                textAlign: 'left',
                borderColor: unlocked ? 'var(--border-gold)' : 'var(--border-subtle)',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 12, color: unlocked ? 'var(--frost)' : 'var(--text-muted)' }}>
                ◆ {ws.mapName}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                {unlocked ? ws.name : 'Undiscovered Waystone'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
