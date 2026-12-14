import React, { useMemo, useState } from 'react';
import { HERO_TEMPLATES } from '../../data/heroes';
import { ITEMS } from '../../data/items';
import { RECIPES, SHOPS } from '../../data/recipes';
import { addItem, canCraftRecipe, craftRecipe, getItemCount, removeItem } from '../../engine/stateManager';
import { HeroId, Stats } from '../../types/core';
import { ItemDef } from '../../types/items';
import { GameState } from '../../types/save';

interface Props {
  state: GameState;
  mode: { type: 'shop'; shopId: string } | { type: 'craft'; station: 'blacksmith' | 'alchemy' };
  onUpdateState: (next: GameState) => void;
  onClose: () => void;
}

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

export const CraftingShopModal: React.FC<Props> = ({ state, mode, onUpdateState, onClose }) => {
  const gearItemIds = useMemo(() => {
    if (mode.type === 'shop') {
      const shop = SHOPS[mode.shopId];
      if (!shop) return [];
      return [
        ...shop.itemIds,
        ...(shop.conditionalItems ?? [])
          .filter((ci) => state.flags[ci.requireFlag])
          .map((ci) => ci.itemId),
      ].filter((id) => Boolean(ITEMS[id]?.slot));
    }
    return RECIPES.filter((r) => r.station === mode.station)
      .map((r) => r.resultItemId)
      .filter((id) => Boolean(ITEMS[id]?.slot));
  }, [mode, state.flags]);

  const defaultCompareHero = useMemo<HeroId>(() => {
    const firstEquippable = state.partyOrder.find((hid) =>
      gearItemIds.some((id) => {
        const it = ITEMS[id];
        return it?.slot && (!it.equippableBy || it.equippableBy.includes(hid));
      })
    );
    return firstEquippable ?? state.partyOrder[0];
  }, [gearItemIds, state.partyOrder]);

  const [compareHeroId, setCompareHeroId] = useState<HeroId>(defaultCompareHero);
  const activeCompareHeroId = state.partyOrder.includes(compareHeroId) ? compareHeroId : defaultCompareHero;

  const renderGearDiffs = (item: ItemDef | undefined) => {
    if (!item || !item.slot) return null;

    const canSelectedEquip = !item.equippableBy || item.equippableBy.includes(activeCompareHeroId);
    const fallbackPartyHero = item.equippableBy?.find((hid) => state.partyOrder.includes(hid));
    const targetHeroId = canSelectedEquip ? activeCompareHeroId : fallbackPartyHero;

    if (!targetHeroId) {
      const owners = (item.equippableBy ?? [])
        .map((hid) => HERO_TEMPLATES[hid]?.name.split(' ')[0] ?? hid)
        .join(', ');
      return (
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
          Equippable by {owners} (not in party yet)
        </div>
      );
    }

    const hero = state.heroes[targetHeroId];
    const equippedId = hero.equipment[item.slot];
    const equippedItem = equippedId ? ITEMS[equippedId] : null;
    const diffs = computeStatDiffs(item.stats, equippedItem?.stats);
    const heroShort = HERO_TEMPLATES[targetHeroId].name.split(' ')[0];

    return (
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center', marginTop: 5 }}>
        <span style={{ fontSize: 10, color: canSelectedEquip ? 'var(--text-muted)' : 'var(--gold)' }}>
          {canSelectedEquip ? `vs ${heroShort}:` : `For ${heroShort}:`}
        </span>
        {equippedId === item.id ? (
          <span style={{ fontSize: 10, color: 'var(--gold-bright)', fontWeight: 700 }}>Currently Equipped</span>
        ) : diffs.length === 0 ? (
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>No stat change</span>
        ) : (
          diffs.map((d) => (
            <span key={d.key} className={d.delta > 0 ? 'stat-diff-pos' : 'stat-diff-neg'}>
              {d.label} {d.delta > 0 ? `+${d.delta}` : d.delta}
              {d.key === 'crit' ? '%' : ''}
            </span>
          ))
        )}
      </div>
    );
  };

  const renderHeroCompareBar = () => {
    if (gearItemIds.length === 0) return null;
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          padding: '7px 10px',
          borderRadius: 8,
          background: 'rgba(11, 14, 22, 0.72)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
          Compare Gear For:
        </span>
        {state.partyOrder.map((hid) => {
          const selected = hid === activeCompareHeroId;
          return (
            <button
              key={hid}
              className={selected ? 'btn-primary' : ''}
              onClick={() => setCompareHeroId(hid)}
              style={{ padding: '4px 10px', fontSize: 11 }}
            >
              {HERO_TEMPLATES[hid].name.split(' ')[0]}
            </button>
          );
        })}
      </div>
    );
  };

  if (mode.type === 'shop') {
    const shop = SHOPS[mode.shopId];
    if (!shop) return null;

    const availableIds = [
      ...shop.itemIds,
      ...(shop.conditionalItems ?? [])
        .filter((ci) => state.flags[ci.requireFlag])
        .map((ci) => ci.itemId),
    ];

    const sellable = state.inventory.filter((e) => {
      const it = ITEMS[e.itemId];
      return it && it.category !== 'key' && it.sellPrice > 0;
    });

    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(6, 8, 13, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 60,
          padding: 20,
        }}
      >
        <div className="panel-ornate" style={{ width: 'min(920px, 95vw)', maxHeight: '85vh', display: 'flex', flexDirection: 'column', padding: 20, gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="font-display" style={{ fontSize: 20, color: 'var(--gold-bright)' }}>{shop.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{shop.keeperName}: “{shop.greeting}”</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontWeight: 700, color: 'var(--gold)' }}>{state.gold} Gold</span>
              <button onClick={onClose} style={{ padding: '6px 14px' }}>Close</button>
            </div>
          </div>

          {renderHeroCompareBar()}

          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 14, overflow: 'hidden', flex: 1 }}>
            <div className="scrollbar-thin" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>BUY ITEMS</div>
              {availableIds.map((id) => {
                const item = ITEMS[id];
                if (!item) return null;
                const owned = getItemCount(state, id);
                const canBuy = state.gold >= item.price;
                return (
                  <div key={id} style={{ padding: 10, borderRadius: 8, background: 'var(--bg-card)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>
                        {item.name} {owned > 0 && <span style={{ color: 'var(--text-muted)' }}>(Owned: {owned})</span>}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.description}</div>
                      {renderGearDiffs(item)}
                    </div>
                    <button
                      disabled={!canBuy}
                      className={canBuy ? 'btn-primary' : ''}
                      onClick={() => onUpdateState(addItem({ ...state, gold: state.gold - item.price }, id, 1))}
                      style={{ padding: '5px 12px', fontSize: 12, whiteSpace: 'nowrap' }}
                    >
                      Buy ({item.price}g)
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="scrollbar-thin" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>SELL FROM BAG</div>
              {sellable.map((entry) => {
                const item = ITEMS[entry.itemId];
                return (
                  <div key={entry.itemId} style={{ padding: 9, borderRadius: 8, background: 'rgba(14,18,28,0.8)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 12 }}>{item.name} x{entry.qty}</div>
                    </div>
                    <button
                      onClick={() =>
                        onUpdateState(removeItem({ ...state, gold: state.gold + item.sellPrice }, entry.itemId, 1))
                      }
                      style={{ padding: '4px 10px', fontSize: 11 }}
                    >
                      Sell (+{item.sellPrice}g)
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const recipes = RECIPES.filter((r) => r.station === mode.station);
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 8, 13, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 60,
        padding: 20,
      }}
    >
      <div className="panel-ornate" style={{ width: 'min(780px, 95vw)', maxHeight: '85vh', display: 'flex', flexDirection: 'column', padding: 20, gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="font-display" style={{ fontSize: 20, color: 'var(--gold-bright)' }}>
            {mode.station === 'blacksmith' ? 'Blacksmith Forge' : 'Alchemy Kettle'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontWeight: 700, color: 'var(--gold)' }}>{state.gold} Gold</span>
            <button onClick={onClose} style={{ padding: '6px 14px' }}>Close</button>
          </div>
        </div>

        {renderHeroCompareBar()}

        <div className="scrollbar-thin" style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 9 }}>
          {recipes.map((rec) => {
            const locked = Boolean(rec.unlockFlag && !state.flags[rec.unlockFlag]);
            const craftable = canCraftRecipe(state, rec.id);
            const resultItem = ITEMS[rec.resultItemId];
            return (
              <div key={rec.id} style={{ padding: 11, borderRadius: 8, background: 'var(--bg-card)', opacity: locked ? 0.45 : 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{rec.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{rec.description}</div>
                  <div style={{ fontSize: 11, color: 'var(--gold)', marginTop: 4 }}>
                    Cost: {rec.goldCost}g •{' '}
                    {rec.ingredients
                      .map((ing) => `${ITEMS[ing.itemId]?.name ?? ing.itemId} (${getItemCount(state, ing.itemId)}/${ing.qty})`)
                      .join(' • ')}
                  </div>
                  {renderGearDiffs(resultItem)}
                </div>
                <button
                  disabled={!craftable}
                  className={craftable ? 'btn-primary' : ''}
                  onClick={() => onUpdateState(craftRecipe(state, rec.id))}
                  style={{ padding: '6px 14px', fontSize: 12 }}
                >
                  {locked ? 'Blueprint Locked' : 'Craft'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
