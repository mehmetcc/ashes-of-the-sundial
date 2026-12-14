import React, { useEffect, useState } from 'react';
import { evaluateConditions } from '../engine/dialogueEngine';
import { renderPortraitSvg } from '../renderer/portraitRenderer';
import { DialogueChoice, DialogueGraph } from '../types/dialogue';
import { GameState } from '../types/save';

interface Props {
  state: GameState;
  graph: DialogueGraph;
  currentNodeId: string;
  onAdvance: (nextNodeId: string | null, choice?: DialogueChoice) => void;
}

export const DialogueBox: React.FC<Props> = ({ state, graph, currentNodeId, onAdvance }) => {
  const node = graph.nodes[currentNodeId];
  const [shownChars, setShownChars] = useState(0);

  useEffect(() => {
    if (!node) return;
    if (state.settings.textSpeed === 'instant') {
      setShownChars(node.text.length);
      return;
    }
    setShownChars(0);
    const speed = state.settings.textSpeed === 'fast' ? 14 : 26;
    const timer = window.setInterval(() => {
      setShownChars((c) => {
        if (c >= node.text.length) {
          window.clearInterval(timer);
          return c;
        }
        return c + 2;
      });
    }, speed);
    return () => window.clearInterval(timer);
  }, [currentNodeId, node, state.settings.textSpeed]);

  const fullyRevealed = node ? shownChars >= node.text.length : true;
  const visibleChoices = node
    ? (node.choices ?? []).filter((ch) => evaluateConditions(state, ch.conditions))
    : [];

  const handleContinue = () => {
    if (!node) return;
    if (!fullyRevealed) {
      setShownChars(node.text.length);
      return;
    }
    if (visibleChoices.length > 0) return;
    onAdvance(node.nextNodeId ?? null);
  };

  useEffect(() => {
    if (!node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (fullyRevealed && visibleChoices.length > 0) {
        const idx = Number(k) - 1;
        if (idx >= 0 && idx < visibleChoices.length && /^[1-9]$/.test(k)) {
          e.preventDefault();
          onAdvance(visibleChoices[idx].nextNodeId, visibleChoices[idx]);
          return;
        }
      }
      if (k === 'e' || k === ' ' || k === 'enter') {
        e.preventDefault();
        handleContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!node) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: '24px 36px',
        background: 'linear-gradient(to top, rgba(7, 9, 14, 0.72) 0%, rgba(7, 9, 14, 0.1) 50%, transparent 100%)',
      }}
      onClick={handleContinue}
    >
      <div
        className="panel-ornate fade-in-up"
        style={{
          maxWidth: 880,
          width: '100%',
          margin: '0 auto',
          padding: 18,
          display: 'flex',
          gap: 16,
          alignItems: 'flex-start',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {renderPortraitSvg(node.portraitId ?? 'kaelen', node.mood ?? 'neutral', 82)}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="font-display" style={{ fontSize: 16, fontWeight: 700, color: 'var(--gold-bright)' }}>
              {node.speaker}
            </div>
            {visibleChoices.length === 0 && (
              <button className="btn-primary" onClick={handleContinue} style={{ padding: '4px 12px', fontSize: 11 }}>
                {fullyRevealed ? (node.nextNodeId ? 'Continue [E]' : 'Close [E]') : 'Skip'}
              </button>
            )}
          </div>

          <div style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--text-primary)', minHeight: 44 }}>
            {node.text.slice(0, shownChars)}
          </div>

          {fullyRevealed && visibleChoices.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
              {visibleChoices.map((ch, idx) => (
                <button
                  key={ch.id}
                  onClick={() => onAdvance(ch.nextNodeId, ch)}
                  style={{
                    padding: '8px 14px',
                    textAlign: 'left',
                    fontSize: 13,
                    borderColor: 'var(--border-gold)',
                  }}
                >
                  <span style={{ color: 'var(--gold)', marginRight: 8 }}>{idx + 1}.</span>
                  {ch.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
