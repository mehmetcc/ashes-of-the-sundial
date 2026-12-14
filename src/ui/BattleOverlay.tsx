import React, { useEffect, useRef, useState } from 'react';
import { DUAL_TECHS, HERO_TEMPLATES } from '../data/heroes';
import { ITEMS } from '../data/items';
import { executeCombatAction } from '../engine/combatEngine';
import { getHeroSkills, getHeroWeaponElement } from '../engine/stateManager';
import { audioEngine } from '../engine/audioEngine';
import { FloatingDamagePopup, renderBattleCanvas } from '../renderer/battleRenderer';
import { ELEMENT_COLORS, ELEMENT_SHORT } from '../renderer/palette';
import { BattleState, CombatAction } from '../types/combat';
import { ElementType, HeroId } from '../types/core';
import { GameState } from '../types/save';

interface Props {
  battle: BattleState;
  gameState: GameState;
  onUpdateBattle: (battle: BattleState, gameState: GameState) => void;
  onBattleEnd: (outcome: 'victory' | 'defeat' | 'fled', finalBattle: BattleState, finalState: GameState) => void;
  onToggleBattleSpeed: () => void;
}

export const BattleOverlay: React.FC<Props> = ({
  battle,
  gameState,
  onUpdateBattle,
  onBattleEnd,
  onToggleBattleSpeed,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [subMenu, setSubMenu] = useState<'main' | 'skills' | 'dual' | 'items'>('main');
  const [selectedTargetUid, setSelectedTargetUid] = useState<string | null>(null);
  const [popups, setPopups] = useState<FloatingDamagePopup[]>([]);
  const [timingPrompt, setTimingPrompt] = useState<{
    action: CombatAction;
    progress: number;
  } | null>(null);
  const [dualTechCutIn, setDualTechCutIn] = useState<{
    name: string;
    description: string;
    element: ElementType;
    heroes: [HeroId, HeroId];
  } | null>(null);
  const cutInTimerRef = useRef<number | null>(null);

  const livingEnemies = battle.units.filter((u) => !u.isHero && u.hp > 0);
  const activeActor = battle.units.find((u) => u.uid === battle.activeUnitUid) ?? null;

  useEffect(() => {
    return () => {
      if (cutInTimerRef.current !== null) {
        window.clearTimeout(cutInTimerRef.current);
      }
    };
  }, []);

  // Keep valid default target
  useEffect(() => {
    if (!selectedTargetUid || !livingEnemies.some((e) => e.uid === selectedTargetUid)) {
      setSelectedTargetUid(livingEnemies[0]?.uid ?? null);
    }
  }, [battle, selectedTargetUid, livingEnemies]);

  // Animate Canvas
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (canvasRef.current) {
        renderBattleCanvas(
          canvasRef.current,
          battle,
          popups,
          (now - start) / 1000,
          selectedTargetUid
        );
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [battle, popups, selectedTargetUid]);

  // Spawn popups from recent logs
  const lastSeenLogIdRef = useRef<number>(0);
  useEffect(() => {
    const newLogs = battle.logs.filter((l) => l.id > lastSeenLogIdRef.current);
    if (newLogs.length === 0) return;
    lastSeenLogIdRef.current = newLogs[newLogs.length - 1].id;

    const added: FloatingDamagePopup[] = [];
    for (const l of newLogs) {
      if (l.targetUid && l.value) {
        added.push({
          id: l.id,
          targetUid: l.targetUid,
          text: `${l.tone === 'heal' ? '+' : ''}${l.value}${l.isWeak ? '!' : ''}`,
          color: l.tone === 'heal' ? '#45c47c' : l.isWeak ? '#ffd98a' : '#ffffff',
          createdAt: Date.now(),
        });
      } else if (l.targetUid && l.tone === 'break') {
        added.push({
          id: l.id,
          targetUid: l.targetUid,
          text: 'BREAK!',
          color: '#ffd98a',
          createdAt: Date.now(),
        });
        audioEngine.playSfx('break');
      }
    }
    if (added.length > 0) {
      setPopups((prev) => [...prev.slice(-12), ...added]);
    }
  }, [battle.logs]);

  // Timed-action ring progression (pure updater; commit fires in effect when progress >= 1)
  useEffect(() => {
    if (!timingPrompt) return;
    if (timingPrompt.progress >= 1) {
      const expiredAction = timingPrompt.action;
      setTimingPrompt(null);
      commitAction({ ...expiredAction, timingMultiplier: 1.0 });
      return;
    }
    const stepMs = gameState.settings.battleSpeed === 2 ? 12 : 20;
    const timer = window.setInterval(() => {
      setTimingPrompt((prev) => (prev ? { ...prev, progress: prev.progress + 0.04 } : null));
    }, stepMs);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timingPrompt, gameState.settings.battleSpeed]);

  const commitAction = (action: CombatAction) => {
    setSubMenu('main');
    if (action.type === 'dual_tech' && action.dualTechId) {
      const dt = DUAL_TECHS[action.dualTechId];
      if (dt) {
        if (cutInTimerRef.current !== null) {
          window.clearTimeout(cutInTimerRef.current);
        }
        setDualTechCutIn({
          name: dt.name,
          description: dt.description,
          element: dt.element,
          heroes: dt.heroes,
        });
        cutInTimerRef.current = window.setTimeout(() => {
          setDualTechCutIn(null);
          cutInTimerRef.current = null;
        }, 1450);
        audioEngine.playSfx('weak');
      }
    }
    if (action.type === 'attack' || action.type === 'skill' || action.type === 'dual_tech') {
      audioEngine.playSfx('hit');
    } else if (action.type === 'item') {
      audioEngine.playSfx('heal');
    } else {
      audioEngine.playSfx('ui');
    }
    const res = executeCombatAction(battle, action, gameState);
    if (res.battle.phase === 'victory') {
      audioEngine.playSfx('level_up');
    }
    onUpdateBattle(res.battle, res.gameState);
  };

  const initiateAction = (action: CombatAction, useTimedRing = false) => {
    if (useTimedRing && !gameState.settings.autoTimingAssist) {
      setTimingPrompt({ action, progress: 0 });
      return;
    }
    const mult = useTimedRing && gameState.settings.autoTimingAssist ? 1.1 : 1.0;
    commitAction({ ...action, timingMultiplier: mult });
  };

  const triggerTimedPress = () => {
    if (!timingPrompt) return;
    const sweet = timingPrompt.progress >= 0.55 && timingPrompt.progress <= 0.85;
    if (sweet) audioEngine.playSfx('weak');
    commitAction({ ...timingPrompt.action, timingMultiplier: sweet ? 1.2 : 1.0 });
    setTimingPrompt(null);
  };

  const handleAutoTurn = () => {
    if (battle.phase !== 'player_input' || !activeActor || timingPrompt) return;
    const skills =
      activeActor.heroId && gameState.heroes[activeActor.heroId]
        ? getHeroSkills(gameState.heroes[activeActor.heroId])
        : [];
    const allies = battle.units.filter((u) => u.isHero);
    const fallenAlly = allies.find((u) => u.hp === 0);

    // 1. Revive fallen ally if hero has an affordable revive skill
    if (fallenAlly) {
      const reviveSkill = skills.find((sk) => sk.revive && activeActor.mp >= sk.mpCost);
      if (reviveSkill) {
        commitAction({
          type: 'skill',
          actorUid: activeActor.uid,
          skillId: reviveSkill.id,
          targetUid: fallenAlly.uid,
          timingMultiplier: 1.1,
        });
        return;
      }
    }

    // 2. Heal injured allies (< 55% HP) if hero has an affordable heal skill
    const injuredAllies = allies
      .filter((u) => u.hp > 0 && u.hp / u.stats.maxHp < 0.55)
      .sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp);
    if (injuredAllies.length > 0) {
      const aoeHeal =
        injuredAllies.length >= 2
          ? skills.find((sk) => sk.scaling === 'heal' && sk.target === 'all_allies' && activeActor.mp >= sk.mpCost)
          : undefined;
      const singleHeal = skills.find(
        (sk) => sk.scaling === 'heal' && sk.target === 'single_ally' && activeActor.mp >= sk.mpCost
      );
      const chosenHeal = aoeHeal ?? singleHeal ?? skills.find((sk) => sk.scaling === 'heal' && activeActor.mp >= sk.mpCost);
      if (chosenHeal) {
        commitAction({
          type: 'skill',
          actorUid: activeActor.uid,
          skillId: chosenHeal.id,
          targetUid: injuredAllies[0].uid,
          timingMultiplier: 1.1,
        });
        return;
      }
    }

    // 3. Pick best weakness-hitting attack or skill
    if (livingEnemies.length > 0) {
      const weaponElem = activeActor.heroId
        ? getHeroWeaponElement(gameState.heroes[activeActor.heroId])
        : 'blade';

      // Prefer basic attack if an unbroken enemy (or selected enemy) is weak to weapon element
      const weaponWeakEnemy =
        livingEnemies.find((e) => e.uid === selectedTargetUid && e.weaknesses.includes(weaponElem)) ??
        livingEnemies.find((e) => !e.isBroken && e.weaknesses.includes(weaponElem)) ??
        livingEnemies.find((e) => e.weaknesses.includes(weaponElem));

      if (weaponWeakEnemy) {
        commitAction({
          type: 'attack',
          actorUid: activeActor.uid,
          targetUid: weaponWeakEnemy.uid,
          timingMultiplier: 1.1,
        });
        return;
      }

      // Otherwise check affordable offensive skills that hit an enemy's weakness
      const offensiveSkills = skills.filter(
        (sk) =>
          sk.element !== 'support' &&
          (sk.target === 'single_enemy' || sk.target === 'all_enemies') &&
          activeActor.mp >= sk.mpCost
      );

      let bestSkill: { skillId: string; targetUid: string; score: number } | null = null;
      for (const sk of offensiveSkills) {
        const hitEnemies = livingEnemies.filter((e) => e.weaknesses.includes(sk.element as ElementType));
        if (hitEnemies.length === 0) continue;
        const target =
          hitEnemies.find((e) => e.uid === selectedTargetUid) ??
          hitEnemies.find((e) => !e.isBroken && e.shields > 0) ??
          hitEnemies[0];
        const score =
          (sk.target === 'all_enemies' ? hitEnemies.length * 10 : 8) +
          (sk.hits ?? 1) * (sk.shieldDamage ?? 1) * 4 -
          sk.mpCost * 0.15;
        if (!bestSkill || score > bestSkill.score) {
          bestSkill = { skillId: sk.id, targetUid: target.uid, score };
        }
      }

      if (bestSkill) {
        commitAction({
          type: 'skill',
          actorUid: activeActor.uid,
          skillId: bestSkill.skillId,
          targetUid: bestSkill.targetUid,
          timingMultiplier: 1.1,
        });
        return;
      }

      // Fallback: basic attack on selected target or lowest-HP living enemy
      const fallbackTarget =
        livingEnemies.find((e) => e.uid === selectedTargetUid) ??
        [...livingEnemies].sort((a, b) => a.hp - b.hp)[0];
      commitAction({
        type: 'attack',
        actorUid: activeActor.uid,
        targetUid: fallbackTarget?.uid,
        timingMultiplier: 1.1,
      });
    }
  };

  const availableDualTechs = Object.values(DUAL_TECHS).filter((dt) => {
    if (!gameState.unlockedDualTechs.includes(dt.id)) return false;
    if (dt.unlockFlag && !gameState.flags[dt.unlockFlag]) return false;
    return dt.heroes.every((hid) =>
      battle.units.some((u) => u.isHero && u.heroId === hid && u.hp > 0)
    );
  });

  // Keyboard shortcuts for tactical combat
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (timingPrompt) {
        if (k === ' ' || k === 'enter') {
          e.preventDefault();
          triggerTimedPress();
        }
        return;
      }
      if (battle.phase === 'victory' || battle.phase === 'defeat' || battle.phase === 'fled') {
        if (k === 'enter' || k === ' ') {
          e.preventDefault();
          onBattleEnd(battle.phase, battle, gameState);
        }
        return;
      }
      if (battle.phase !== 'player_input' || !activeActor) return;
      if (k === 'escape' && subMenu !== 'main') {
        e.preventDefault();
        setSubMenu('main');
        return;
      }
      if (k === 'tab' && livingEnemies.length > 1) {
        e.preventDefault();
        const curIdx = livingEnemies.findIndex((en) => en.uid === selectedTargetUid);
        const nextEnemy = livingEnemies[(curIdx + 1) % livingEnemies.length];
        if (nextEnemy) setSelectedTargetUid(nextEnemy.uid);
        return;
      }
      if (subMenu === 'main') {
        if (k === '1') {
          initiateAction(
            { type: 'attack', actorUid: activeActor.uid, targetUid: selectedTargetUid ?? undefined },
            true
          );
        } else if (k === '2') {
          setSubMenu('skills');
        } else if (k === '3' && battle.momentum >= 100 && availableDualTechs.length > 0) {
          setSubMenu('dual');
        } else if (k === '4') {
          setSubMenu('items');
        } else if (k === '5') {
          initiateAction({ type: 'guard', actorUid: activeActor.uid });
        } else if (k === 'a') {
          e.preventDefault();
          handleAutoTurn();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const heroSkills =
    activeActor?.heroId && gameState.heroes[activeActor.heroId]
      ? getHeroSkills(gameState.heroes[activeActor.heroId])
      : [];

  const battleConsumables = gameState.inventory.filter((e) => {
    const it = ITEMS[e.itemId];
    return it?.category === 'consumable' && !it.consumableEffect?.permanentStatBoost;
  });

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 40, background: '#090b10', display: 'flex', flexDirection: 'column' }}>
      {/* Top Timeline & Speed Toggle */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 18px',
          background: 'rgba(13, 16, 23, 0.92)',
          borderBottom: '1px solid var(--border-gold)',
          zIndex: 2,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto' }}>
          <span style={{ fontSize: 11, color: 'var(--gold)', fontWeight: 700 }}>TURN {battle.turnNumber} • ORDER:</span>
          {activeActor && (
            <span className="elem-badge elem-volt" style={{ borderColor: '#ffd98a' }}>
              NOW: {activeActor.name.split(' ')[0]}
            </span>
          )}
          {battle.turnQueue.slice(0, 6).map((uid, idx) => {
            const u = battle.units.find((x) => x.uid === uid);
            if (!u || u.hp <= 0) return null;
            return (
              <span
                key={`${uid}_${idx}`}
                className={`elem-badge ${u.isHero ? 'elem-frost' : 'elem-flame'}`}
              >
                {u.name.split(' ')[0]}
              </span>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ fontSize: 12 }}>
            Momentum: <b style={{ color: 'var(--gold-bright)' }}>{battle.momentum}%</b>
          </div>
          <button onClick={onToggleBattleSpeed} style={{ padding: '4px 10px', fontSize: 11 }}>
            Speed: {gameState.settings.battleSpeed}x
          </button>
        </div>
      </div>

      {/* Main Arena Stage */}
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

        {/* Top Arena HUD: Log (Left) | Boss Banner (Center) | Enemy Cards (Right) */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 14,
            right: 14,
            display: 'grid',
            gridTemplateColumns: '280px 1fr 290px',
            gap: 12,
            alignItems: 'start',
            pointerEvents: 'none',
          }}
        >
          {/* Combat Log (Top Left) */}
          <div
            className="panel-ornate scrollbar-thin"
            style={{
              maxHeight: 150,
              overflowY: 'auto',
              padding: '8px 12px',
              fontSize: 11,
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              pointerEvents: 'auto',
            }}
          >
            {battle.logs.slice(-6).map((l) => (
              <div
                key={l.id}
                style={{
                  color:
                    l.tone === 'break' || l.tone === 'boss'
                      ? '#ffd98a'
                      : l.tone === 'weak'
                        ? '#9de2ff'
                        : l.tone === 'heal'
                          ? '#98f2bd'
                          : 'var(--text-secondary)',
                }}
              >
                {l.text}
              </div>
            ))}
          </div>

          {/* Boss HP & Shield Banner (Top Center) */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            {battle.isBoss && (() => {
              const bossUnit =
                livingEnemies.find((u) => u.rank === 'boss' || u.rank === 'superboss') ??
                livingEnemies[0];
              if (!bossUnit) return null;
              const bossHpPct = Math.max(0, Math.min(100, Math.round((bossUnit.hp / bossUnit.stats.maxHp) * 100)));
              const bossKnownWeaks = gameState.bestiaryDiscovered[bossUnit.templateId] ?? [];
              return (
                <div
                  className="boss-banner fade-in-up"
                  style={{
                    width: '100%',
                    maxWidth: 460,
                    padding: '10px 16px',
                    pointerEvents: 'auto',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span
                        className="font-display"
                        style={{
                          fontSize: 16,
                          fontWeight: 700,
                          color: 'var(--gold-bright)',
                          textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {bossUnit.name}
                      </span>
                      {bossUnit.phase === 2 ? (
                        <span
                          className="elem-badge elem-flame"
                          style={{ borderColor: '#ffd98a', color: '#fff2d0' }}
                        >
                          Phase II
                        </span>
                      ) : (
                        <span
                          className="elem-badge elem-astral"
                          style={{ fontSize: 9 }}
                        >
                          {battle.isFinalBoss ? 'Final Boss' : 'Boss'}
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--gold-bright)' }}>
                      {bossUnit.hp} / {bossUnit.stats.maxHp} ({bossHpPct}%)
                    </span>
                  </div>

                  {/* Segmented Boss HP Bar */}
                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: 12,
                      marginTop: 6,
                      borderRadius: 99,
                      overflow: 'hidden',
                      background: 'rgba(8, 10, 16, 0.9)',
                      border: '1px solid rgba(242, 203, 120, 0.5)',
                    }}
                  >
                    <div
                      style={{
                        width: `${bossHpPct}%`,
                        height: '100%',
                        background:
                          bossUnit.phase === 2
                            ? 'linear-gradient(90deg, #b83227 0%, #eb6b40 60%, #ffd98a 100%)'
                            : 'linear-gradient(90deg, #992c2c 0%, #eb6b40 70%, #f5a642 100%)',
                        transition: 'width 0.3s ease',
                      }}
                    />
                    {/* 10 Segment Dividers */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'grid',
                        gridTemplateColumns: 'repeat(10, 1fr)',
                        pointerEvents: 'none',
                      }}
                    >
                      {Array.from({ length: 10 }).map((_, idx) => (
                        <div
                          key={idx}
                          style={{
                            borderRight: idx < 9 ? '1px solid rgba(8, 10, 16, 0.55)' : 'none',
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Shields, Weaknesses & Telegraphed Intent */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: 7,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700 }}>SHIELDS</span>
                      {bossUnit.isBroken ? (
                        <span className="elem-badge elem-volt">BROKEN!</span>
                      ) : (
                        <div style={{ display: 'flex', gap: 3 }}>
                          {Array.from({ length: bossUnit.maxShields }).map((_, i) => (
                            <span
                              key={i}
                              style={{
                                width: 11,
                                height: 11,
                                borderRadius: 2,
                                background: i < bossUnit.shields ? '#ffd98a' : 'rgba(255,255,255,0.12)',
                                border: '1px solid rgba(0,0,0,0.65)',
                                boxShadow: i < bossUnit.shields ? '0 0 6px rgba(255, 217, 138, 0.55)' : undefined,
                              }}
                            />
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 3, marginLeft: 4 }}>
                        {bossUnit.weaknesses.map((w) => (
                          <span key={w} className={`elem-badge elem-${w}`}>
                            {bossKnownWeaks.includes(w) ? ELEMENT_SHORT[w] : '?'}
                          </span>
                        ))}
                      </div>
                    </div>

                    {bossUnit.nextIntentLabel && (
                      <div
                        className={bossUnit.nextIntentIsHeavy ? 'boss-intent-heavy' : ''}
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: bossUnit.nextIntentIsHeavy ? '#ffb199' : 'var(--text-secondary)',
                        }}
                      >
                        {bossUnit.nextIntentIsHeavy ? '⚠ ' : 'Intent: '}
                        {bossUnit.nextIntentLabel}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Enemy Cards Overlay (Top Right) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              pointerEvents: 'auto',
            }}
          >
            {livingEnemies.map((e) => {
              const hpPct = Math.round((e.hp / e.stats.maxHp) * 100);
              const knownWeaks = gameState.bestiaryDiscovered[e.templateId] ?? [];
              const selected = selectedTargetUid === e.uid;
              return (
                <div
                  key={e.uid}
                  className="panel-ornate"
                  onClick={() => setSelectedTargetUid(e.uid)}
                  style={{
                    padding: '9px 12px',
                    cursor: 'pointer',
                    borderColor: selected ? 'var(--gold-bright)' : 'var(--border-subtle)',
                    background: selected ? 'rgba(30, 36, 54, 0.94)' : 'rgba(16, 20, 31, 0.86)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>
                      {selected ? '▶ ' : ''}{e.name}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--gold)' }}>
                      {e.hp}/{e.stats.maxHp}
                    </span>
                  </div>

                  <div className="bar-track" style={{ marginTop: 4 }}>
                    <div className="bar-fill" style={{ width: `${hpPct}%`, background: 'var(--ember)' }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      {e.isBroken ? (
                        <span className="elem-badge elem-volt">BROKEN!</span>
                      ) : (
                        Array.from({ length: e.maxShields }).map((_, i) => (
                          <span
                            key={i}
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: 2,
                              background: i < e.shields ? '#ffd98a' : 'rgba(255,255,255,0.12)',
                              border: '1px solid rgba(0,0,0,0.6)',
                            }}
                          />
                        ))
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 3 }}>
                      {e.weaknesses.map((w) => (
                        <span key={w} className={`elem-badge elem-${w}`}>
                          {knownWeaks.includes(w) ? ELEMENT_SHORT[w] : '?'}
                        </span>
                      ))}
                    </div>
                  </div>

                  {e.nextIntentLabel && (
                    <div
                      style={{
                        marginTop: 5,
                        fontSize: 11,
                        color: e.nextIntentIsHeavy ? '#ff9c7a' : 'var(--text-secondary)',
                        fontWeight: e.nextIntentIsHeavy ? 700 : 500,
                      }}
                    >
                      Intent: {e.nextIntentLabel}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Dual Tech Cut-In Banner */}
        {dualTechCutIn && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 15,
            }}
          >
            <div
              className="dual-cutin-banner"
              style={{
                width: 'min(640px, 90vw)',
                padding: '18px 28px',
                borderRadius: 12,
                background: `linear-gradient(120deg, rgba(16, 20, 34, 0.96) 0%, ${ELEMENT_COLORS[dualTechCutIn.element]}33 50%, rgba(16, 20, 34, 0.96) 100%)`,
                border: `2px solid ${ELEMENT_COLORS[dualTechCutIn.element]}`,
                boxShadow: `0 16px 46px rgba(0,0,0,0.8), 0 0 36px ${ELEMENT_COLORS[dualTechCutIn.element]}55`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 11, letterSpacing: '0.24em', color: 'var(--gold-bright)', textTransform: 'uppercase', fontWeight: 700 }}>
                Dual Tech Unleashed • {dualTechCutIn.heroes.map((hid) => HERO_TEMPLATES[hid].name.split(' ')[0]).join(' × ')}
              </div>
              <div
                className="font-display"
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: '#fff9ea',
                  textShadow: `0 2px 16px ${ELEMENT_COLORS[dualTechCutIn.element]}`,
                  marginTop: 4,
                }}
              >
                {dualTechCutIn.name}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-primary)', marginTop: 4 }}>
                {dualTechCutIn.description}
              </div>
            </div>
          </div>
        )}

        {/* Timed Hit Ring Prompt */}
        {timingPrompt && (
          <div
            onClick={triggerTimedPress}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(8, 10, 16, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10,
            }}
          >
            <div className="panel-ornate" style={{ padding: '20px 32px', textAlign: 'center' }}>
              <div className="font-display" style={{ fontSize: 18, color: 'var(--gold-bright)' }}>
                TIMED STRIKE! Click or Press Space in the Gold Zone!
              </div>
              <div
                style={{
                  marginTop: 12,
                  width: 280,
                  height: 16,
                  background: '#111622',
                  borderRadius: 99,
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1px solid var(--border-gold)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: '55%',
                    width: '30%',
                    top: 0,
                    bottom: 0,
                    background: 'rgba(255, 217, 138, 0.45)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: `${timingPrompt.progress * 100}%`,
                    width: 6,
                    top: 0,
                    bottom: 0,
                    background: '#ffffff',
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Command & Party Strip */}
      <div
        style={{
          background: 'rgba(13, 16, 23, 0.96)',
          borderTop: '1px solid var(--border-gold)',
          padding: '12px 18px',
          display: 'grid',
          gridTemplateColumns: '1.15fr 1fr',
          gap: 14,
          minHeight: 154,
        }}
      >
        {/* Party Status */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 8 }}>
          {battle.units
            .filter((u) => u.isHero)
            .map((h) => {
              const isAct = battle.activeUnitUid === h.uid;
              const tpl = h.heroId ? HERO_TEMPLATES[h.heroId] : null;
              return (
                <div
                  key={h.uid}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: isAct ? 'rgba(234, 184, 92, 0.16)' : 'var(--bg-card)',
                    border: isAct ? '1px solid var(--gold-bright)' : '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700 }}>
                    <span style={{ color: tpl?.accentColor ?? 'var(--text-primary)' }}>{h.name.split(' ')[0]}</span>
                    <span>Lv {h.level}</span>
                  </div>
                  <div style={{ fontSize: 11, marginTop: 4 }}>HP {h.hp}/{h.stats.maxHp}</div>
                  <div className="bar-track" style={{ marginTop: 2 }}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${Math.round((h.hp / h.stats.maxHp) * 100)}%`,
                        background: h.hp > 0 ? 'var(--hp-green)' : 'var(--hp-crit)',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 11, marginTop: 3, color: 'var(--frost)' }}>MP {h.mp}/{h.stats.maxMp}</div>
                  {h.statuses.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, marginTop: 3, flexWrap: 'wrap' }}>
                      {h.statuses.map((s) => (
                        <span key={s.id} className="elem-badge elem-support" style={{ fontSize: 9 }}>
                          {s.id}({s.turns})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
        </div>

        {/* Action Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {battle.phase === 'player_input' && activeActor && !timingPrompt && (
            <>
              {subMenu === 'main' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    <button
                      className="btn-primary"
                      onClick={() =>
                        initiateAction(
                          { type: 'attack', actorUid: activeActor.uid, targetUid: selectedTargetUid ?? undefined },
                          true
                        )
                      }
                      style={{ padding: 9, fontSize: 13 }}
                    >
                      1. Attack
                    </button>
                    <button onClick={() => setSubMenu('skills')} style={{ padding: 9, fontSize: 13 }}>
                      2. Skills ({heroSkills.length})
                    </button>
                    <button
                      disabled={battle.momentum < 100 || availableDualTechs.length === 0}
                      onClick={() => setSubMenu('dual')}
                      style={{ padding: 9, fontSize: 13, borderColor: battle.momentum >= 100 ? 'var(--gold-bright)' : undefined }}
                    >
                      3. Dual Tech ({battle.momentum}%)
                    </button>
                    <button onClick={() => setSubMenu('items')} style={{ padding: 9, fontSize: 13 }}>
                      4. Bag ({battleConsumables.length})
                    </button>
                    <button
                      onClick={() => initiateAction({ type: 'guard', actorUid: activeActor.uid })}
                      style={{ padding: 9, fontSize: 13 }}
                    >
                      5. Guard (+MP)
                    </button>
                    <button
                      disabled={!battle.fleeAllowed}
                      onClick={() => initiateAction({ type: 'flee', actorUid: activeActor.uid })}
                      style={{ padding: 9, fontSize: 13 }}
                    >
                      Flee
                    </button>
                  </div>
                  <button
                    onClick={handleAutoTurn}
                    style={{
                      padding: '6px 12px',
                      fontSize: 12,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: 8,
                      borderColor: 'rgba(98, 197, 242, 0.45)',
                      background: 'rgba(26, 38, 56, 0.85)',
                      color: '#cde9ff',
                      fontWeight: 600,
                    }}
                  >
                    <span>[A] Auto Turn</span>
                    <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 400 }}>
                      (Smart Weakness Attack / Heal)
                    </span>
                  </button>
                </div>
              )}

              {subMenu === 'skills' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--gold)' }}>{activeActor.name}'s Skills</span>
                    <button onClick={() => setSubMenu('main')} style={{ padding: '3px 10px', fontSize: 11 }}>Back</button>
                  </div>
                  <div className="scrollbar-thin" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, maxHeight: 116, overflowY: 'auto' }}>
                    {heroSkills.map((sk) => {
                      const canCast = activeActor.mp >= sk.mpCost;
                      const allyTarget =
                        sk.target === 'single_ally'
                          ? battle.units.find((u) => u.isHero && (sk.revive ? u.hp === 0 : u.hp < u.stats.maxHp))?.uid ??
                            activeActor.uid
                          : selectedTargetUid ?? undefined;
                      const hits = sk.hits ?? 1;
                      const shieldDmg = sk.shieldDamage ?? 0;
                      const totalShieldBreak = shieldDmg * hits;
                      const isDiscoveredWeak =
                        sk.element !== 'support' &&
                        (sk.target === 'all_enemies'
                          ? livingEnemies.some((e) => (gameState.bestiaryDiscovered[e.templateId] ?? []).includes(sk.element as ElementType))
                          : (() => {
                              const tgt = livingEnemies.find((e) => e.uid === selectedTargetUid) ?? livingEnemies[0];
                              return tgt ? (gameState.bestiaryDiscovered[tgt.templateId] ?? []).includes(sk.element as ElementType) : false;
                            })());

                      return (
                        <button
                          key={sk.id}
                          disabled={!canCast}
                          onClick={() =>
                            initiateAction(
                              {
                                type: 'skill',
                                actorUid: activeActor.uid,
                                skillId: sk.id,
                                targetUid: allyTarget,
                              },
                              sk.element !== 'support'
                            )
                          }
                          style={{ padding: '6px 8px', textAlign: 'left', fontSize: 11 }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, gap: 4 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                              <span className={`elem-badge elem-${sk.element}`} style={{ fontSize: 9, padding: '1px 5px' }}>
                                {ELEMENT_SHORT[sk.element]}
                              </span>
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {sk.name}
                              </span>
                            </span>
                            <span style={{ color: 'var(--frost)', whiteSpace: 'nowrap' }}>{sk.mpCost} MP</span>
                          </div>
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4, alignItems: 'center' }}>
                            {hits > 1 && (
                              <span className="elem-badge elem-volt" style={{ fontSize: 9, padding: '1px 5px' }}>
                                {hits}x Hits
                              </span>
                            )}
                            {sk.element !== 'support' && totalShieldBreak > 0 && (
                              <span
                                className="elem-badge"
                                style={{
                                  fontSize: 9,
                                  padding: '1px 5px',
                                  background: sk.ignoreWeaknessForBreak ? 'rgba(255, 217, 138, 0.22)' : 'rgba(148, 163, 194, 0.16)',
                                  color: sk.ignoreWeaknessForBreak ? '#ffd98a' : '#d5deee',
                                }}
                              >
                                {sk.ignoreWeaknessForBreak ? `Any -${totalShieldBreak} Shd` : `-${totalShieldBreak} Shd`}
                              </span>
                            )}
                            {sk.target === 'all_enemies' || sk.target === 'all_allies' ? (
                              <span className="elem-badge" style={{ fontSize: 9, padding: '1px 5px', background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
                                ALL
                              </span>
                            ) : null}
                            {isDiscoveredWeak && (
                              <span className="elem-badge elem-volt" style={{ fontSize: 9, padding: '1px 5px', borderColor: '#ffd98a' }}>
                                WEAK!
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 3 }}>
                            {sk.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {subMenu === 'dual' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--gold)' }}>Dual Techs (Cost: 100% Momentum)</span>
                    <button onClick={() => setSubMenu('main')} style={{ padding: '3px 10px', fontSize: 11 }}>Back</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {availableDualTechs.map((dt) => (
                      <button
                        key={dt.id}
                        className="btn-primary"
                        onClick={() =>
                          initiateAction({
                            type: 'dual_tech',
                            actorUid: activeActor.uid,
                            dualTechId: dt.id,
                            targetUid: selectedTargetUid ?? undefined,
                          })
                        }
                        style={{ padding: '7px 10px', textAlign: 'left', fontSize: 11 }}
                      >
                        <div style={{ fontWeight: 700 }}>{dt.name} ({dt.element.toUpperCase()})</div>
                        <div style={{ fontSize: 10 }}>{dt.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {subMenu === 'items' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--gold)' }}>Battle Supplies</span>
                    <button onClick={() => setSubMenu('main')} style={{ padding: '3px 10px', fontSize: 11 }}>Back</button>
                  </div>
                  <div className="scrollbar-thin" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, maxHeight: 106, overflowY: 'auto' }}>
                    {battleConsumables.map((entry) => {
                      const item = ITEMS[entry.itemId];
                      const isAllyItem =
                        item.consumableEffect?.target === 'single_ally' ||
                        item.consumableEffect?.target === 'all_allies';
                      const allyTarget = isAllyItem
                        ? battle.units.find(
                            (u) =>
                              u.isHero &&
                              (item.consumableEffect?.revive ? u.hp === 0 : u.hp > 0 && u.hp < u.stats.maxHp)
                          )?.uid ?? activeActor.uid
                        : selectedTargetUid ?? undefined;
                      return (
                        <button
                          key={entry.itemId}
                          onClick={() =>
                            initiateAction({
                              type: 'item',
                              actorUid: activeActor.uid,
                              itemId: entry.itemId,
                              targetUid: allyTarget,
                            })
                          }
                          style={{ padding: '6px 8px', textAlign: 'left', fontSize: 11 }}
                        >
                          <div style={{ fontWeight: 700 }}>
                            {item.name} x{entry.qty}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{item.description}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Victory / Defeat / Fled Result Modal */}
      {(battle.phase === 'victory' || battle.phase === 'defeat' || battle.phase === 'fled') && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(7, 9, 14, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 55,
          }}
        >
          <div className="panel-ornate fade-in-up" style={{ width: 'min(480px, 92vw)', padding: 26, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="font-display" style={{ margin: 0, fontSize: 26, color: battle.phase === 'victory' ? 'var(--gold-bright)' : battle.phase === 'defeat' ? 'var(--hp-crit)' : 'var(--frost)' }}>
              {battle.phase === 'victory' ? 'Victory!' : battle.phase === 'defeat' ? 'Party Fallen' : 'Escaped!'}
            </h2>

            {battle.phase === 'victory' && battle.rewards && (
              <div style={{ textAlign: 'left', fontSize: 13, display: 'flex', flexDirection: 'column', gap: 6, background: 'rgba(10, 13, 20, 0.7)', padding: 12, borderRadius: 8 }}>
                <div>XP Earned: <b style={{ color: 'var(--frost)' }}>+{battle.rewards.xpTotal} XP</b></div>
                <div>Gold Found: <b style={{ color: 'var(--gold)' }}>+{battle.rewards.goldTotal} Gold</b></div>
                {battle.rewards.itemsDropped.length > 0 && (
                  <div>
                    Loot:{' '}
                    {battle.rewards.itemsDropped
                      .map((d) => `${ITEMS[d.itemId]?.name ?? d.itemId} x${d.qty}`)
                      .join(', ')}
                  </div>
                )}
                {battle.rewards.levelUps.map((lu) => (
                  <div key={lu.heroId} style={{ color: 'var(--hp-green)', fontWeight: 700 }}>
                    ★ {HERO_TEMPLATES[lu.heroId].name} reached Level {lu.newLevel}! (+{lu.spGained} SP)
                  </div>
                ))}
              </div>
            )}

            {battle.phase === 'defeat' && (
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                The Stopped Shadow claimed the hour. Rise again at Oakhaven’s Waystone with full HP/MP, or load a saved journey.
              </div>
            )}

            <button
              className="btn-primary"
              onClick={() =>
                onBattleEnd(
                  battle.phase === 'victory' ? 'victory' : battle.phase === 'defeat' ? 'defeat' : 'fled',
                  battle,
                  gameState
                )
              }
              style={{ padding: '10px 18px', fontSize: 14 }}
            >
              {battle.phase === 'defeat' ? 'Recover at Last Safe Haven' : 'Continue'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
