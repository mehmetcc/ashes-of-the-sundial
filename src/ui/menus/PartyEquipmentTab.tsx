import React, { useState } from 'react';
import { HERO_TEMPLATES } from '../../data/heroes';
import { ITEMS } from '../../data/items';
import {
  equipItemToHero,
  getHeroDerivedStats,
  unequipSlotFromHero,
  useConsumableOutOfBattle,
  xpToNextLevel,
} from '../../engine/stateManager';
import { renderPortraitSvg } from '../../renderer/portraitRenderer';
import { HeroId, Stats } from '../../types/core';
import { EquipmentSlot, ItemDef } from '../../types/items';
import { GameState } from '../../types/save';

interface Props {
  state: GameState;
  onUpdateState: (next: GameState) => void;
}

const SLOTS: Array<{ key: EquipmentSlot; label: string }> = [
  { key: 'weapon', label: 'Weapon' },
  { key: 'armor', label: 'Armor' },
  { key: 'helm', label: 'Helm' },
  { key: 'relic', label: 'Relic' },
];

const STAT_LABELS: Array<{ key: keyof Stats; label: string }> = [
  { key: 'atk', label: 'ATK' },
  { key: 'mag', label: 'MAG' },
  { key: 'def', label: 'DEF' },
  { key: 'res', label: 'RES' },
  { key: 'spd', label: 'SPD' },
  { key: 'maxHp', label: 'HP' },
  { key: 'maxMp', label: 'MP' },
  { key: 'crit', label: 'CRIT' },
];

function computeStatDiffs(
  candidate: Partial<Stats> | undefined,
  current: Partial<Stats> | undefined
): Array<{ key: keyof Stats; label: string; delta: number }> {
  const diffs: Array<{ key: keyof Stats; label: string; delta: number }> = [];
  for (const { key, label } of STAT_LABELS) {
    const delta = (candidate?.[key] ?? 0) - (current?.[key] ?? 0);
    if (delta !== 0) {
      diffs.push({ key, label, delta });
    }
  }
  return diffs;
}

function formatItemStats(item: ItemDef): string {
  if (!item.stats) return '';
  return STAT_LABELS.filter(({ key }) => (item.stats?.[key] ?? 0) !== 0)
    .map(({ key, label }) => {
      const val = item.stats![key] ?? 0;
      return `${label} ${val > 0 ? `+${val}` : val}${key === 'crit' ? '%' : ''}`;
    })
    .join(' • ');
}

export const PartyEquipmentTab: React.FC<Props> = ({ state, onUpdateState }) => {
  const [selectedHero, setSelectedHero] = useState<HeroId>(state.partyOrder[0]);
  const [subTab, setSubTab] = useState<'gear' | 'bag'>('gear');

  const hero = state.heroes[selectedHero] ?? state.heroes[state.partyOrder[0]];
  const tpl = HERO_TEMPLATES[hero.id];
  const derived = getHeroDerivedStats(hero);
  const nextXp = xpToNextLevel(hero.level);

  const equippableItems = state.inventory.filter((entry) => {
    const item = ITEMS[entry.itemId];
    if (!item || !item.slot) return false;
    return !item.equippableBy || item.equippableBy.includes(hero.id);
  });

  const consumables = state.inventory.filter((e) => ITEMS[e.itemId]?.category === 'consumable');
  const materialsAndKeys = state.inventory.filter((e) => {
    const c = ITEMS[e.itemId]?.category;
    return c === 'material' || c === 'key';
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 16, height: '100%' }}>
      {/* Hero Selector */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {state.partyOrder.map((id) => {
          const h = state.heroes[id];
          const ht = HERO_TEMPLATES[id];
          const d = getHeroDerivedStats(h);
          const active = id === hero.id;
          return (
            <button
              key={id}
              onClick={() => setSelectedHero(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 10,
                textAlign: 'left',
                borderColor: active ? 'var(--gold-bright)' : 'var(--border-subtle)',
                background: active ? 'rgba(234, 184, 92, 0.14)' : 'var(--bg-card)',
              }}
            >
              {renderPortraitSvg(id, 'neutral', 46)}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{ht.name}</div>
                <div style={{ fontSize: 11, color: 'var(--gold)' }}>
                  Lv {h.level} • SP {h.sp}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  HP {h.hp}/{d.maxHp} • MP {h.mp}/{d.maxMp}
                </div>
              </div>
            </button>
          );
        })}

        <div style={{ marginTop: 'auto', padding: 10, borderRadius: 8, background: 'rgba(10,13,20,0.6)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Party Treasury</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--gold)' }}>{state.gold} Gold</div>
        </div>
      </div>

      {/* Main Hero Detail + Gear/Inventory */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 12,
            borderRadius: 8,
            background: 'rgba(13, 17, 26, 0.7)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <div className="font-display" style={{ fontSize: 18, color: 'var(--gold-bright)' }}>
              {tpl.name} — {tpl.title}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{tpl.bio}</div>
            <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: 12, flexWrap: 'wrap' }}>
              <span>ATK: <b>{derived.atk}</b></span>
              <span>MAG: <b>{derived.mag}</b></span>
              <span>DEF: <b>{derived.def}</b></span>
              <span>RES: <b>{derived.res}</b></span>
              <span>SPD: <b>{derived.spd}</b></span>
              <span>CRIT: <b>{derived.crit}%</b></span>
              <span>XP: <b>{hero.xp}/{nextXp}</b></span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={subTab === 'gear' ? 'btn-primary' : ''}
              onClick={() => setSubTab('gear')}
              style={{ padding: '7px 14px', fontSize: 12 }}
            >
              Equipment
            </button>
            <button
              className={subTab === 'bag' ? 'btn-primary' : ''}
              onClick={() => setSubTab('bag')}
              style={{ padding: '7px 14px', fontSize: 12 }}
            >
              Bag ({state.inventory.length})
            </button>
          </div>
        </div>

        {subTab === 'gear' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, flex: 1, overflow: 'hidden' }}>
            {/* Equipped Slots */}
            <div className="scrollbar-thin" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>EQUIPPED SLOTS</div>
              {SLOTS.map(({ key, label }) => {
                const eqId = hero.equipment[key];
                const item = eqId ? ITEMS[eqId] : null;
                const statLine = item ? formatItemStats(item) : '';
                return (
                  <div
                    key={key}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 10, color: 'var(--gold)', textTransform: 'uppercase' }}>{label}</div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{item ? item.name : '— Empty —'}</div>
                      {statLine && (
                        <div style={{ fontSize: 11, color: 'var(--frost)', marginTop: 2 }}>{statLine}</div>
                      )}
                      {item && (
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 1 }}>{item.description}</div>
                      )}
                    </div>
                    {item && (
                      <button
                        onClick={() => onUpdateState(unequipSlotFromHero(state, hero.id, key))}
                        style={{ padding: '5px 10px', fontSize: 11 }}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Available Gear */}
            <div className="scrollbar-thin" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                EQUIPPABLE INVENTORY
              </div>
              {equippableItems.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: 12 }}>
                  No unequipped gear for {tpl.name} in bag.
                </div>
              ) : (
                equippableItems.map((entry) => {
                  const item = ITEMS[entry.itemId];
                  const equippedId = item.slot ? hero.equipment[item.slot] : null;
                  const equippedItem = equippedId ? ITEMS[equippedId] : null;
                  const diffs = computeStatDiffs(item.stats, equippedItem?.stats);
                  const isSameItem = equippedId === item.id;
                  return (
                    <div
                      key={entry.itemId}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>
                          {item.name} <span style={{ color: 'var(--text-muted)' }}>x{entry.qty}</span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          Tier {item.tier} {item.slot?.toUpperCase()} • {item.description}
                        </div>
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 5, alignItems: 'center' }}>
                          {isSameItem ? (
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Same as equipped</span>
                          ) : diffs.length === 0 ? (
                            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>No stat change</span>
                          ) : (
                            diffs.map((d) => (
                              <span
                                key={d.key}
                                className={d.delta > 0 ? 'stat-diff-pos' : 'stat-diff-neg'}
                              >
                                {d.label} {d.delta > 0 ? `+${d.delta}` : d.delta}
                                {d.key === 'crit' ? '%' : ''}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                      <button
                        className="btn-primary"
                        onClick={() => onUpdateState(equipItemToHero(state, hero.id, entry.itemId))}
                        style={{ padding: '5px 12px', fontSize: 11 }}
                      >
                        Equip
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="scrollbar-thin" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>CONSUMABLES (Use on {tpl.name})</div>
            {consumables.map((entry) => {
              const item = ITEMS[entry.itemId];
              const canOutOfBattle = Boolean(item.consumableEffect && !item.consumableEffect.damage);
              return (
                <div
                  key={entry.itemId}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    background: 'var(--bg-card)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>
                      {item.name} <span style={{ color: 'var(--gold)' }}>x{entry.qty}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.description}</div>
                  </div>
                  {canOutOfBattle && (
                    <button
                      className="btn-primary"
                      onClick={() => onUpdateState(useConsumableOutOfBattle(state, entry.itemId, hero.id))}
                      style={{ padding: '5px 12px', fontSize: 11 }}
                    >
                      Use
                    </button>
                  )}
                </div>
              );
            })}

            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginTop: 8 }}>
              MATERIALS & KEY ITEMS
            </div>
            {materialsAndKeys.map((entry) => {
              const item = ITEMS[entry.itemId];
              return (
                <div
                  key={entry.itemId}
                  style={{
                    padding: 9,
                    borderRadius: 8,
                    background: 'rgba(18, 22, 33, 0.7)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13 }}>
                    {item.name} <span style={{ color: 'var(--text-muted)' }}>x{entry.qty}</span>{' '}
                    {item.category === 'key' && <span className="elem-badge elem-astral">KEY</span>}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.description}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
