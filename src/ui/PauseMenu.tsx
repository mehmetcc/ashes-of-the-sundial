import React from 'react';
import { GameState } from '../types/save';
import { BestiaryCodexTab } from './menus/BestiaryCodexTab';
import { PartyEquipmentTab } from './menus/PartyEquipmentTab';
import { QuestJournalTab } from './menus/QuestJournalTab';
import { SaveSettingsTab } from './menus/SaveSettingsTab';
import { SkillTreeTab } from './menus/SkillTreeTab';
import { WorldMapTab } from './menus/WorldMapTab';

export type PauseTabId = 'party' | 'skills' | 'journal' | 'map' | 'codex' | 'save';

interface Props {
  state: GameState;
  activeTab: PauseTabId;
  onChangeTab: (tab: PauseTabId) => void;
  onUpdateState: (next: GameState) => void;
  onFastTravel: (mapId: string, x: number, y: number) => void;
  onLoadState: (loaded: GameState) => void;
  onReturnTitle: () => void;
  onClose: () => void;
}

const TABS: Array<{ id: PauseTabId; label: string }> = [
  { id: 'party', label: 'Party & Gear [I]' },
  { id: 'skills', label: 'Skill Trees [K]' },
  { id: 'journal', label: 'Quests [J]' },
  { id: 'map', label: 'World Map [M]' },
  { id: 'codex', label: 'Codex & Bestiary [C]' },
  { id: 'save', label: 'Save & Settings' },
];

export const PauseMenu: React.FC<Props> = ({
  state,
  activeTab,
  onChangeTab,
  onUpdateState,
  onFastTravel,
  onLoadState,
  onReturnTitle,
  onClose,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 45,
        background: 'rgba(7, 9, 15, 0.82)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
      }}
    >
      <div
        className="panel-ornate fade-in-up"
        style={{
          width: 'min(1060px, 96vw)',
          height: 'min(680px, 90vh)',
          display: 'flex',
          flexDirection: 'column',
          padding: 18,
          gap: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 12 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              className={activeTab === t.id ? 'btn-primary' : ''}
              onClick={() => onChangeTab(t.id)}
              style={{ padding: '7px 14px', fontSize: 12 }}
            >
              {t.label}
            </button>
          ))}
          <button onClick={onClose} style={{ marginLeft: 'auto', padding: '7px 14px', fontSize: 12 }}>
            Resume [Esc]
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'hidden' }}>
          {activeTab === 'party' && <PartyEquipmentTab state={state} onUpdateState={onUpdateState} />}
          {activeTab === 'skills' && <SkillTreeTab state={state} onUpdateState={onUpdateState} />}
          {activeTab === 'journal' && <QuestJournalTab state={state} onUpdateState={onUpdateState} />}
          {activeTab === 'map' && <WorldMapTab state={state} onFastTravel={onFastTravel} />}
          {activeTab === 'codex' && <BestiaryCodexTab state={state} />}
          {activeTab === 'save' && (
            <SaveSettingsTab
              state={state}
              onUpdateState={onUpdateState}
              onLoadState={onLoadState}
              onReturnTitle={onReturnTitle}
            />
          )}
        </div>
      </div>
    </div>
  );
};
