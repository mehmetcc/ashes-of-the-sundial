import React, { useState } from 'react';
import {
  exportSaveJson,
  formatPlayTime,
  importSaveJson,
  listSaveSlots,
  loadGameFromSlot,
  saveGameToSlot,
  SaveSlotId,
} from '../../engine/saveSystem';
import { GameState } from '../../types/save';

interface Props {
  state: GameState;
  onUpdateState: (next: GameState) => void;
  onLoadState: (loaded: GameState) => void;
  onReturnTitle: () => void;
}

export const SaveSettingsTab: React.FC<Props> = ({ state, onUpdateState, onLoadState, onReturnTitle }) => {
  const [slots, setSlots] = useState(() => listSaveSlots());
  const [statusMsg, setStatusMsg] = useState('');
  const [importText, setImportText] = useState('');

  const handleSave = (slotId: SaveSlotId) => {
    saveGameToSlot(state, slotId);
    setSlots(listSaveSlots());
    setStatusMsg(`Saved to ${slotId}!`);
  };

  const handleLoad = (slotId: SaveSlotId) => {
    const payload = loadGameFromSlot(slotId);
    if (payload) {
      onLoadState(payload.state);
      setStatusMsg(`Loaded ${slotId}!`);
    }
  };

  const handleExport = () => {
    const json = exportSaveJson(state);
    setImportText(json);
    setStatusMsg('Exported Save JSON below — copy to back up.');
  };

  const handleImport = () => {
    const parsed = importSaveJson(importText);
    if (!parsed) {
      setStatusMsg('Invalid Save JSON.');
      return;
    }
    onLoadState(parsed);
    setStatusMsg('Imported Save State!');
  };

  return (
    <div className="scrollbar-thin" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, height: '100%', overflowY: 'auto' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="font-display" style={{ fontSize: 16, color: 'var(--gold)' }}>Save & Load Slots</div>
        {slots.map(({ slotId, meta }) => (
          <div key={slotId} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, textTransform: 'uppercase' }}>{slotId.replace('_', ' ')}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {meta
                    ? `Ch ${meta.chapter} • ${meta.mapName} • Avg Lv ${meta.partyLevelAvg} • ${formatPlayTime(meta.playTimeSeconds)}`
                    : 'Empty Slot'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {slotId !== 'autosave' && (
                  <button className="btn-primary" onClick={() => handleSave(slotId)} style={{ padding: '5px 10px', fontSize: 11 }}>
                    Save
                  </button>
                )}
                <button disabled={!meta} onClick={() => handleLoad(slotId)} style={{ padding: '5px 10px', fontSize: 11 }}>
                  Load
                </button>
              </div>
            </div>
          </div>
        ))}

        {statusMsg && <div style={{ fontSize: 12, color: 'var(--hp-green)' }}>{statusMsg}</div>}

        <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <button onClick={handleExport} style={{ padding: '6px 12px', fontSize: 11 }}>Export JSON</button>
          <button onClick={handleImport} style={{ padding: '6px 12px', fontSize: 11 }}>Import JSON</button>
          <button onClick={onReturnTitle} style={{ padding: '6px 12px', fontSize: 11, marginLeft: 'auto' }}>Title Screen</button>
        </div>

        <textarea
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder="Paste exported JSON save here to import..."
          rows={4}
          style={{
            width: '100%',
            background: '#0a0d14',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 6,
            padding: 8,
            fontSize: 11,
            fontFamily: 'var(--font-mono)',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="font-display" style={{ fontSize: 16, color: 'var(--gold)' }}>Settings & Accessibility</div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
          <span>Music Volume: {Math.round(state.settings.musicVolume * 100)}%</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(state.settings.musicVolume * 100)}
            onChange={(e) =>
              onUpdateState({
                ...state,
                settings: { ...state.settings, musicVolume: Number(e.target.value) / 100 },
              })
            }
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
          <span>SFX Volume: {Math.round(state.settings.sfxVolume * 100)}%</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(state.settings.sfxVolume * 100)}
            onChange={(e) =>
              onUpdateState({
                ...state,
                settings: { ...state.settings, sfxVolume: Number(e.target.value) / 100 },
              })
            }
          />
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
          <input
            type="checkbox"
            checked={state.settings.autoTimingAssist}
            onChange={(e) =>
              onUpdateState({
                ...state,
                settings: { ...state.settings, autoTimingAssist: e.target.checked },
              })
            }
          />
          Auto-Timing Assist (steady 1.1x Timed-Hit bonus without Spacebar prompt)
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
          <input
            type="checkbox"
            checked={state.settings.showMinimap}
            onChange={(e) =>
              onUpdateState({
                ...state,
                settings: { ...state.settings, showMinimap: e.target.checked },
              })
            }
          />
          Show Corner Minimap
        </label>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
          <span>Battle Speed:</span>
          {([1, 2] as const).map((spd) => (
            <button
              key={spd}
              className={state.settings.battleSpeed === spd ? 'btn-primary' : ''}
              onClick={() => onUpdateState({ ...state, settings: { ...state.settings, battleSpeed: spd } })}
              style={{ padding: '4px 12px', fontSize: 11 }}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
