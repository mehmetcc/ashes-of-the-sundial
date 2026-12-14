import React, { useState } from 'react';
import { QUESTS } from '../../data/quests';
import { GameState } from '../../types/save';

interface Props {
  state: GameState;
  onUpdateState: (next: GameState) => void;
}

export const QuestJournalTab: React.FC<Props> = ({ state, onUpdateState }) => {
  const [filter, setFilter] = useState<'active' | 'completed' | 'all'>('active');

  const entries = Object.values(QUESTS).filter((q) => {
    const st = state.quests[q.id]?.status ?? 'locked';
    if (filter === 'active') return st === 'active';
    if (filter === 'completed') return st === 'completed';
    return st !== 'locked';
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        {(['active', 'completed', 'all'] as const).map((tab) => (
          <button
            key={tab}
            className={filter === tab ? 'btn-primary' : ''}
            onClick={() => setFilter(tab)}
            style={{ padding: '6px 14px', fontSize: 12, textTransform: 'capitalize' }}
          >
            {tab} Quests
          </button>
        ))}
      </div>

      <div className="scrollbar-thin" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {entries.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', padding: 16 }}>No quests match this filter yet.</div>
        ) : (
          entries.map((q) => {
            const prog = state.quests[q.id];
            const isTracked = state.activeTrackedQuestId === q.id;
            const curStage = q.stages[prog?.stageIndex ?? 0];

            return (
              <div
                key={q.id}
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: 'var(--bg-card)',
                  border: isTracked ? '1px solid var(--gold-bright)' : '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <span
                      className={`elem-badge ${q.category === 'main' ? 'elem-volt' : q.category === 'bounty' ? 'elem-flame' : q.category === 'character' ? 'elem-astral' : 'elem-support'}`}
                      style={{ marginRight: 8 }}
                    >
                      {q.category.toUpperCase()}
                    </span>
                    <span className="font-display" style={{ fontSize: 15, fontWeight: 700 }}>
                      {q.title}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>
                      {q.region} • Rec Lv {q.recommendedLevel}
                    </span>
                  </div>
                  {prog?.status === 'active' ? (
                    <button
                      className={isTracked ? 'btn-primary' : ''}
                      onClick={() => onUpdateState({ ...state, activeTrackedQuestId: q.id })}
                      style={{ padding: '4px 10px', fontSize: 11 }}
                    >
                      {isTracked ? 'Tracked' : 'Track'}
                    </button>
                  ) : (
                    <span style={{ fontSize: 11, color: 'var(--hp-green)', fontWeight: 700 }}>COMPLETED</span>
                  )}
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>{q.description}</div>

                {prog?.status === 'active' && curStage && (
                  <div style={{ marginTop: 8, padding: 8, borderRadius: 6, background: 'rgba(10, 13, 20, 0.6)' }}>
                    <div style={{ fontSize: 11, color: 'var(--gold)', marginBottom: 4 }}>{curStage.summary}</div>
                    {curStage.objectives.map((obj) => {
                      const count = prog.objectiveCounts[obj.id] ?? 0;
                      const done = count >= obj.requiredCount;
                      return (
                        <div
                          key={obj.id}
                          style={{
                            fontSize: 12,
                            color: done ? 'var(--hp-green)' : 'var(--text-primary)',
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>{done ? '✓' : '○'} {obj.description}</span>
                          <span>
                            {Math.min(count, obj.requiredCount)}/{obj.requiredCount}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                  Reward: {q.reward.xp} XP • {q.reward.gold} Gold
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
