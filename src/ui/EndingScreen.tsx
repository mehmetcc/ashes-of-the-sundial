import React from 'react';
import { QUESTS } from '../data/quests';
import { formatPlayTime } from '../engine/saveSystem';
import { GameState } from '../types/save';

interface Props {
  state: GameState;
  endingId: 'dawn_restored' | 'unbound_horizon';
  onContinuePostgame: () => void;
  onReturnTitle: () => void;
}

export const EndingScreen: React.FC<Props> = ({
  state,
  endingId,
  onContinuePostgame,
  onReturnTitle,
}) => {
  const completedQuests = Object.values(state.quests).filter((q) => q.status === 'completed').length;
  const totalQuests = Object.keys(QUESTS).length;
  const totalKills = Object.values(state.bestiaryKills).reduce((a, b) => a + b, 0);
  const avgLevel = Math.round(
    state.partyOrder.reduce((acc, id) => acc + state.heroes[id].level, 0) / state.partyOrder.length
  );

  const isRestored = endingId === 'dawn_restored';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        background: isRestored
          ? 'radial-gradient(circle at 50% 25%, #4a2e1d 0%, #171a2b 52%, #090b10 100%)'
          : 'radial-gradient(circle at 50% 25%, #2a1d3d 0%, #14182a 52%, #090b10 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        className="panel-ornate fade-in-up"
        style={{
          width: 'min(720px, 95vw)',
          padding: 34,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          textAlign: 'center',
          boxShadow: isRestored
            ? '0 24px 64px rgba(0, 0, 0, 0.8), 0 0 46px rgba(234, 184, 92, 0.22), inset 0 1px 0 rgba(255, 224, 158, 0.24)'
            : '0 24px 64px rgba(0, 0, 0, 0.8), 0 0 46px rgba(180, 138, 255, 0.22), inset 0 1px 0 rgba(216, 194, 255, 0.22)',
        }}
      >
        <div style={{ fontSize: 12, letterSpacing: '0.24em', color: isRestored ? 'var(--gold)' : 'var(--astral)', textTransform: 'uppercase' }}>
          Chronicle Complete
        </div>
        <h1
          className="font-display"
          style={{
            margin: 0,
            fontSize: 36,
            color: isRestored ? 'var(--gold-bright)' : '#e6d7ff',
            textShadow: isRestored ? '0 4px 18px rgba(234, 184, 92, 0.35)' : '0 4px 18px rgba(180, 138, 255, 0.35)',
          }}
        >
          {isRestored ? 'Ending I: Dawn Restored' : 'Ending II: Unbound Horizon'}
        </h1>
        <div className="gilded-divider" />

        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: 'var(--text-primary)' }}>
          {isRestored
            ? 'Kaelen placed the four Sundial Shards into the Heart atop the Crown. Across Vaeloria, frozen shadows swept past noon at last—Oakhaven’s mills roared awake, crops ripened beneath golden rain, and Lyra, Bram, and Sera stood beside the First Keeper as a new era began.'
            : 'With a single swing of Dawnbreaker, Kaelen scattered the Sundial Heart into starlit ash. No clockwork fate or Archon’s decree would ever bind Vaeloria again. Beneath an open, unpredictable sky, mortals stepped forward to write their own tomorrow.'}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 10,
            textAlign: 'left',
            padding: 14,
            borderRadius: 8,
            background: 'rgba(10, 13, 20, 0.72)',
            border: '1px solid var(--border-subtle)',
            fontSize: 13,
          }}
        >
          <div>Playtime: <b>{formatPlayTime(state.playTimeSeconds)}</b></div>
          <div>Average Party Level: <b>Lv {avgLevel}</b></div>
          <div>Quests Completed: <b>{completedQuests} / {totalQuests}</b></div>
          <div>Enemies Defeated: <b>{totalKills}</b></div>
          <div>Maps Explored: <b>{state.visitedMaps.length} / 14</b></div>
          <div>
            Garren’s Orchard Crew:{' '}
            <b>{state.flags.garren_recruited ? 'Recruited as Oakhaven Watch' : 'Disbanded'}</b>
          </div>
          <div>
            Inquisitor Vaelis:{' '}
            <b>{state.flags.vaelis_spared ? 'Aided Valley Reconstruction' : 'Stood Trial at Millbrook'}</b>
          </div>
          <div>
            Obsidian Vault Superboss:{' '}
            <b>{state.flags.superboss_chronophage_defeated ? 'Vanquished' : 'Unchallenged'}</b>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 8 }}>
          <button className="btn-primary" onClick={onContinuePostgame} style={{ padding: '10px 20px', fontSize: 14 }}>
            Continue Free-Roam & Side Quests
          </button>
          <button onClick={onReturnTitle} style={{ padding: '10px 20px', fontSize: 14 }}>
            Return to Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};
