import React, { useState } from 'react';
import { HERO_TEMPLATES, SKILL_TREE_NODES, SKILLS } from '../../data/heroes';
import { unlockSkillNode } from '../../engine/stateManager';
import { HeroId } from '../../types/core';
import { GameState } from '../../types/save';
import { SkillBranch } from '../../types/skills';

interface Props {
  state: GameState;
  onUpdateState: (next: GameState) => void;
}

const BRANCHES: SkillBranch[] = ['valor', 'arcana', 'chrono'];

const BRANCH_THEME: Record<
  SkillBranch,
  { accent: string; glow: string; bgTint: string }
> = {
  valor: {
    accent: '#eab85c',
    glow: 'rgba(234, 184, 92, 0.28)',
    bgTint: 'rgba(234, 184, 92, 0.08)',
  },
  arcana: {
    accent: '#62c5f2',
    glow: 'rgba(98, 197, 242, 0.28)',
    bgTint: 'rgba(98, 197, 242, 0.08)',
  },
  chrono: {
    accent: '#b48aff',
    glow: 'rgba(180, 138, 255, 0.28)',
    bgTint: 'rgba(180, 138, 255, 0.08)',
  },
};

export const SkillTreeTab: React.FC<Props> = ({ state, onUpdateState }) => {
  const [selectedHero, setSelectedHero] = useState<HeroId>(state.partyOrder[0]);
  const hero = state.heroes[selectedHero] ?? state.heroes[state.partyOrder[0]];
  const nodes = SKILL_TREE_NODES.filter((n) => n.heroId === hero.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {state.partyOrder.map((id) => (
            <button
              key={id}
              className={id === hero.id ? 'btn-primary' : ''}
              onClick={() => setSelectedHero(id)}
              style={{ padding: '7px 14px', fontSize: 12 }}
            >
              {HERO_TEMPLATES[id].name} (SP: {state.heroes[id].sp})
            </button>
          ))}
        </div>
        <div style={{ fontSize: 13, color: 'var(--gold-bright)', fontWeight: 700 }}>
          Available Skill Points: {hero.sp} SP
        </div>
      </div>

      <div
        className="scrollbar-thin"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 14,
          overflowY: 'auto',
          flex: 1,
        }}
      >
        {BRANCHES.map((branch) => {
          const branchNodes = nodes
            .filter((n) => n.branch === branch)
            .sort((a, b) => a.tier - b.tier);
          const branchTitle = branchNodes[0]?.branchName ?? branch;
          const theme = BRANCH_THEME[branch];
          const unlockedCount = branchNodes.filter((n) => hero.unlockedNodes.includes(n.id)).length;
          const totalCount = branchNodes.length;
          const progressPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

          return (
            <div
              key={branch}
              style={{
                padding: 12,
                borderRadius: 10,
                background: `linear-gradient(180deg, ${theme.bgTint} 0%, rgba(13, 17, 26, 0.8) 28%)`,
                border: `1px solid ${unlockedCount > 0 ? theme.glow : 'var(--border-subtle)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 0,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div className="font-display" style={{ fontSize: 15, color: theme.accent }}>
                  {branchTitle}
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)',
                    padding: '2px 8px',
                    borderRadius: 99,
                    color: theme.accent,
                    background: theme.bgTint,
                    border: `1px solid ${theme.glow}`,
                  }}
                >
                  {unlockedCount}/{totalCount}
                </span>
              </div>

              <div className="bar-track" style={{ height: 4, marginBottom: 10 }}>
                <div
                  className="bar-fill"
                  style={{ width: `${progressPct}%`, background: theme.accent }}
                />
              </div>

              {branchNodes.map((node, idx) => {
                const unlocked = hero.unlockedNodes.includes(node.id);
                const reqMet = !node.requires || hero.unlockedNodes.includes(node.requires);
                const canBuy = !unlocked && reqMet && hero.sp >= node.cost;
                const sk = node.unlockSkillId ? SKILLS[node.unlockSkillId] : null;
                const hasNext = idx < branchNodes.length - 1;

                return (
                  <React.Fragment key={node.id}>
                    <div
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        border: unlocked
                          ? `1px solid ${theme.accent}`
                          : canBuy
                            ? '1px solid var(--gold-bright)'
                            : '1px solid var(--border-subtle)',
                        background: unlocked ? theme.bgTint : 'var(--bg-card)',
                        boxShadow: unlocked ? `0 0 12px ${theme.glow}` : undefined,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 13 }}>
                          <span style={{ color: theme.accent }}>T{node.tier}.</span> {node.name}
                        </span>
                        {unlocked ? (
                          <span style={{ fontSize: 11, color: 'var(--hp-green)', fontWeight: 700 }}>UNLOCKED</span>
                        ) : (
                          <button
                            disabled={!canBuy}
                            className={canBuy ? 'btn-primary' : ''}
                            onClick={() => onUpdateState(unlockSkillNode(state, hero.id, node.id))}
                            style={{ padding: '4px 10px', fontSize: 11 }}
                          >
                            Learn ({node.cost} SP)
                          </button>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                        {node.description}
                      </div>
                      {sk && (
                        <div style={{ fontSize: 11, color: theme.accent, marginTop: 3 }}>
                          Skill: {sk.name} ({sk.mpCost} MP • {sk.element.toUpperCase()})
                        </div>
                      )}
                    </div>

                    {hasNext && (
                      <div
                        aria-hidden="true"
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          padding: '2px 0',
                        }}
                      >
                        <div
                          style={{
                            width: 2,
                            height: 10,
                            background: unlocked ? theme.accent : 'rgba(148, 163, 194, 0.28)',
                            boxShadow: unlocked ? `0 0 6px ${theme.accent}` : undefined,
                          }}
                        />
                        <div
                          style={{
                            fontSize: 10,
                            lineHeight: '10px',
                            color: unlocked ? theme.accent : 'rgba(148, 163, 194, 0.45)',
                            fontWeight: 700,
                          }}
                        >
                          ▼
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
