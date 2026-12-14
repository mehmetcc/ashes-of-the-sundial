import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ITEMS } from './data/items';
import { MAPS } from './data/maps';
import { audioEngine } from './engine/audioEngine';
import { createBattleState } from './engine/combatEngine';
import { applyDialogueEffects, getDialogueGraph, resolveDialogueEntryNode } from './engine/dialogueEngine';
import { syncAllQuests } from './engine/questEngine';
import { saveGameToSlot } from './engine/saveSystem';
import { addItem, createNewGameState, healPartyFull } from './engine/stateManager';
import {
  checkPortalCrossing,
  findNearestInteractable,
  FollowerSnapshot,
  getActiveRoamingEnemies,
  getEffectiveTiles,
  InteractableTarget,
  RoamingRuntime,
  stepPlayerMovement,
  stepRoamingEnemies,
} from './engine/worldEngine';
import { renderOverworldCanvas } from './renderer/worldRenderer';
import { BattleState } from './types/combat';
import { DialogueChoice } from './types/dialogue';
import { GameState } from './types/save';
import { BattleOverlay } from './ui/BattleOverlay';
import { ChapterBanner } from './ui/ChapterBanner';
import { DialogueBox } from './ui/DialogueBox';
import { EndingScreen } from './ui/EndingScreen';
import { CraftingShopModal } from './ui/menus/CraftingShopModal';
import { OverworldHud } from './ui/OverworldHud';
import { PauseMenu, PauseTabId } from './ui/PauseMenu';
import { TitleScreen } from './ui/TitleScreen';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<'title' | 'playing'>('title');
  const [gameState, setGameState] = useState<GameState>(() => createNewGameState());
  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;

  const [battle, setBattle] = useState<BattleState | null>(null);
  const [dialogueSession, setDialogueSession] = useState<{
    dialogueId: string;
    nodeId: string;
  } | null>(null);
  const [pauseTab, setPauseTab] = useState<PauseTabId | null>(null);
  const [shopCraftMode, setShopCraftMode] = useState<
    { type: 'shop'; shopId: string } | { type: 'craft'; station: 'blacksmith' | 'alchemy' } | null
  >(null);
  const [endingId, setEndingId] = useState<'dawn_restored' | 'unbound_horizon' | null>(null);
  const [banner, setBanner] = useState<{ title: string; subtitle: string } | null>(null);
  const [toasts, setToasts] = useState<Array<{ id: number; text: string }>>([]);
  const [nearestInteractable, setNearestInteractable] = useState<InteractableTarget | null>(null);
  const [isSprinting, setIsSprinting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const followerHistoryRef = useRef<FollowerSnapshot[]>([]);
  const roamingRef = useRef<RoamingRuntime[]>([]);
  const lastMapIdRef = useRef<string>('');
  const toastIdRef = useRef(1);
  const walkPhaseRef = useRef(0);
  const portalCooldownRef = useRef(0);

  const pushToast = useCallback((text: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-3), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const showBanner = useCallback((title: string, subtitle: string) => {
    setBanner({ title, subtitle });
    window.setTimeout(() => {
      setBanner((cur) => (cur?.title === title ? null : cur));
    }, 3200);
  }, []);

  // Sync audio volumes with settings
  useEffect(() => {
    audioEngine.setVolumes(gameState.settings.musicVolume, gameState.settings.sfxVolume);
  }, [gameState.settings.musicVolume, gameState.settings.sfxVolume]);

  // Music switcher
  useEffect(() => {
    if (screen === 'title') {
      audioEngine.playTrack('title');
      return;
    }
    if (battle) {
      audioEngine.playTrack(battle.musicTrack);
      return;
    }
    const map = MAPS[gameState.mapId];
    if (map) {
      audioEngine.playTrack(map.musicTrack);
    }
  }, [screen, battle, gameState.mapId]);

  // Reset roaming enemies & follower trail on map change
  useEffect(() => {
    const map = MAPS[gameState.mapId];
    if (!map) return;
    if (lastMapIdRef.current !== gameState.mapId) {
      lastMapIdRef.current = gameState.mapId;
      followerHistoryRef.current = Array.from({ length: 18 }, () => ({
        x: gameState.playerX,
        y: gameState.playerY,
        dir: gameState.playerDir,
      }));
      roamingRef.current = getActiveRoamingEnemies(map, gameState).map((e) => ({
        id: e.id,
        x: e.x + 0.5,
        y: e.y + 0.5,
        homeX: e.x + 0.5,
        homeY: e.y + 0.5,
        dir: 'down',
        patrolAngle: (e.x + e.y) % 6,
        aggro: false,
      }));
      showBanner(map.name, map.subtitle);
    }
  }, [gameState.mapId, gameState, showBanner]);

  const enterMap = useCallback(
    (state: GameState, targetMapId: string, x: number, y: number, dir = state.playerDir): GameState => {
      let next: GameState = {
        ...state,
        mapId: targetMapId,
        playerX: x + 0.5,
        playerY: y + 0.5,
        playerDir: dir,
        visitedMaps: state.visitedMaps.includes(targetMapId)
          ? state.visitedMaps
          : [...state.visitedMaps, targetMapId],
      };
      const map = MAPS[targetMapId];
      if (map) {
        const newlyUnlocked = map.waystones
          .map((ws) => ws.id)
          .filter((id) => !next.unlockedWaystones.includes(id));
        if (newlyUnlocked.length > 0) {
          next = {
            ...next,
            unlockedWaystones: [...next.unlockedWaystones, ...newlyUnlocked],
          };
          pushToast(`Waystone attuned: ${map.name}`);
        }
      }
      const synced = syncAllQuests(next, { kind: 'visit_map', targetId: targetMapId });
      next = synced.state;
      for (const cq of synced.completedQuests) {
        pushToast(`Quest Completed: ${cq.title}!`);
      }
      saveGameToSlot(next, 'autosave');
      return next;
    },
    [pushToast]
  );

  const openDialogue = useCallback((dialogueId: string, stateOverride?: GameState) => {
    const graph = getDialogueGraph(dialogueId);
    if (!graph) return;
    const st = stateOverride ?? stateRef.current;
    const entryNodeId = resolveDialogueEntryNode(st, graph);
    const entryNode = graph.nodes[entryNodeId];
    if (entryNode?.onEnterEffects) {
      const res = applyDialogueEffects(st, entryNode.onEnterEffects);
      setGameState(res.state);
      res.toasts.forEach(pushToast);
      if (res.chapterChangedTo) showBanner(`Chapter ${res.chapterChangedTo}`, 'Main Story Advances');
    }
    setDialogueSession({ dialogueId, nodeId: entryNodeId });
  }, [pushToast, showBanner]);

  const handleAdvanceDialogue = useCallback(
    (nextNodeId: string | null, choice?: DialogueChoice) => {
      if (!dialogueSession) return;
      const graph = getDialogueGraph(dialogueSession.dialogueId);
      if (!graph) {
        setDialogueSession(null);
        return;
      }

      let curState = stateRef.current;
      let pendingBattle: ReturnType<typeof applyDialogueEffects>['pendingBattle'];
      let pendingShopId: string | undefined;
      let pendingCraft: 'blacksmith' | 'alchemy' | undefined;
      let pendingEnding: 'dawn_restored' | 'unbound_horizon' | undefined;

      const currentNode = graph.nodes[dialogueSession.nodeId];
      const exitEffects = [
        ...(currentNode?.effects ?? []),
        ...(choice?.effects ?? []),
      ];

      if (exitEffects.length > 0) {
        const res = applyDialogueEffects(curState, exitEffects);
        curState = res.state;
        res.toasts.forEach(pushToast);
        if (res.pendingBattle) pendingBattle = res.pendingBattle;
        if (res.pendingShopId) pendingShopId = res.pendingShopId;
        if (res.pendingCraftStation) pendingCraft = res.pendingCraftStation;
        if (res.pendingEnding) pendingEnding = res.pendingEnding;
        if (res.chapterChangedTo) showBanner(`Chapter ${res.chapterChangedTo}`, 'Main Story Advances');
      }

      if (nextNodeId && graph.nodes[nextNodeId]) {
        const targetNode = graph.nodes[nextNodeId];
        if (targetNode.onEnterEffects) {
          const res = applyDialogueEffects(curState, targetNode.onEnterEffects);
          curState = res.state;
          res.toasts.forEach(pushToast);
          if (res.pendingBattle) pendingBattle = res.pendingBattle;
          if (res.pendingShopId) pendingShopId = res.pendingShopId;
          if (res.pendingCraftStation) pendingCraft = res.pendingCraftStation;
          if (res.pendingEnding) pendingEnding = res.pendingEnding;
          if (res.chapterChangedTo) showBanner(`Chapter ${res.chapterChangedTo}`, 'Main Story Advances');
        }
        setGameState(curState);
        setDialogueSession({ dialogueId: dialogueSession.dialogueId, nodeId: nextNodeId });
      } else {
        setGameState(curState);
        setDialogueSession(null);
      }

      if (pendingShopId) setShopCraftMode({ type: 'shop', shopId: pendingShopId });
      if (pendingCraft) setShopCraftMode({ type: 'craft', station: pendingCraft });
      if (pendingEnding) setEndingId(pendingEnding);
      if (pendingBattle) {
        const b = createBattleState(curState, pendingBattle.encounterId, {
          onVictoryDialogueId: pendingBattle.onVictoryDialogueId,
          victoryFlag: pendingBattle.victoryFlag,
        });
        setBattle(b);
      }
    },
    [dialogueSession, pushToast, showBanner]
  );

  const handleInteract = useCallback(() => {
    const st = stateRef.current;
    const target = findNearestInteractable(st);
    if (!target) return;

    if (target.kind === 'npc') {
      audioEngine.playSfx('ui');
      const synced = syncAllQuests(st, { kind: 'talk_npc', targetId: target.npc.id });
      setGameState(synced.state);
      openDialogue(target.npc.dialogueId, synced.state);
    } else if (target.kind === 'chest') {
      audioEngine.playSfx('chest');
      let next = {
        ...st,
        openedChests: [...st.openedChests, target.chest.id],
        gold: st.gold + (target.chest.gold ?? 0),
      };
      const names: string[] = [];
      if (target.chest.gold) names.push(`${target.chest.gold} Gold`);
      for (const drop of target.chest.itemIds) {
        next = addItem(next, drop.itemId, drop.qty);
        names.push(`${ITEMS[drop.itemId]?.name ?? drop.itemId} x${drop.qty}`);
        const sync = syncAllQuests(next, { kind: 'collect_item', targetId: drop.itemId });
        next = sync.state;
      }
      setGameState(next);
      pushToast(`Chest: ${names.join(', ')}`);
      saveGameToSlot(next, 'autosave');
    } else if (target.kind === 'gather') {
      audioEngine.playSfx('puzzle');
      let next = addItem(st, target.node.itemId, target.node.qty);
      next = {
        ...next,
        gatheredCooldowns: {
          ...next.gatheredCooldowns,
          [target.node.id]: next.playTimeSeconds + 120,
        },
      };
      const sync = syncAllQuests(next, { kind: 'collect_item', targetId: target.node.itemId });
      next = sync.state;
      setGameState(next);
      pushToast(`Gathered ${ITEMS[target.node.itemId]?.name ?? target.node.itemId} x${target.node.qty}`);
    } else if (target.kind === 'puzzle') {
      audioEngine.playSfx('puzzle');
      if (target.puzzle.dialogueId) {
        openDialogue(target.puzzle.dialogueId, st);
        return;
      }
      let next: GameState = {
        ...st,
        flags: { ...st.flags, [target.puzzle.flagToSet]: true },
      };
      const sync = syncAllQuests(next, { kind: 'set_flag', targetId: target.puzzle.flagToSet });
      next = sync.state;
      setGameState(next);
      pushToast(target.puzzle.unlockMessage);
      for (const cq of sync.completedQuests) {
        pushToast(`Quest Completed: ${cq.title}!`);
      }
    } else if (target.kind === 'campfire') {
      audioEngine.playSfx('heal');
      const healed = healPartyFull(st);
      setGameState(healed);
      saveGameToSlot(healed, 'autosave');
      pushToast('Party rested at Campfire — HP & MP fully restored!');
      if (target.campfire.banterDialogueId) {
        openDialogue(target.campfire.banterDialogueId, healed);
      }
    } else if (target.kind === 'waystone') {
      audioEngine.playSfx('ui');
      const next = st.unlockedWaystones.includes(target.waystone.id)
        ? st
        : { ...st, unlockedWaystones: [...st.unlockedWaystones, target.waystone.id] };
      setGameState(next);
      setPauseTab('map');
    } else if (target.kind === 'locked_portal') {
      pushToast(target.portal.lockedMessage ?? 'This passage is currently sealed.');
    }
  }, [openDialogue, pushToast]);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current.add(k);
      if (k === 'shift' || e.shiftKey) setIsSprinting(true);

      if (screen !== 'playing' || endingId) return;

      if (battle) {
        return; // BattleOverlay handles its own clicks/buttons
      }

      if (dialogueSession) {
        return; // DialogueBox handles typewriter skip, advance, and 1-9 choice keys
      }

      if (shopCraftMode) {
        if (k === 'escape') setShopCraftMode(null);
        return;
      }

      if (k === 'escape') {
        setPauseTab((p) => (p ? null : 'party'));
      } else if (k === 'i') {
        setPauseTab((p) => (p === 'party' ? null : 'party'));
      } else if (k === 'k') {
        setPauseTab((p) => (p === 'skills' ? null : 'skills'));
      } else if (k === 'j') {
        setPauseTab((p) => (p === 'journal' ? null : 'journal'));
      } else if (k === 'm') {
        setPauseTab((p) => (p === 'map' ? null : 'map'));
      } else if (k === 'c') {
        setPauseTab((p) => (p === 'codex' ? null : 'codex'));
      } else if ((k === 'e' || k === ' ' || k === 'enter') && !pauseTab) {
        e.preventDefault();
        handleInteract();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current.delete(k);
      if (k === 'shift' || !e.shiftKey) setIsSprinting(false);
    };

    const onBlur = () => {
      keysRef.current.clear();
      setIsSprinting(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [screen, battle, dialogueSession, pauseTab, shopCraftMode, endingId, handleInteract, handleAdvanceDialogue]);

  // 60fps Overworld Game Loop
  useEffect(() => {
    if (screen !== 'playing') return;
    let raf = 0;
    let last = performance.now();
    let tickCounter = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = stateRef.current;

      const isPaused = Boolean(battle || dialogueSession || pauseTab || shopCraftMode || endingId);
      if (!isPaused) {
        const keys = keysRef.current;
        let vx = 0;
        let vy = 0;
        if (keys.has('w') || keys.has('arrowup')) vy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) vy += 1;
        if (keys.has('a') || keys.has('arrowleft')) vx -= 1;
        if (keys.has('d') || keys.has('arrowright')) vx += 1;
        const sprinting = keys.has('shift');

        const map = MAPS[st.mapId];
        if (map) {
          const tiles = getEffectiveTiles(map, st.flags);
          const moved = stepPlayerMovement(
            map,
            tiles,
            st.playerX,
            st.playerY,
            st.playerDir,
            vx,
            vy,
            dt,
            sprinting,
            st.flags
          );

          if (moved.moved) {
            walkPhaseRef.current += dt * (sprinting ? 14 : 10);
            followerHistoryRef.current.unshift({ x: moved.x, y: moved.y, dir: moved.dir });
            if (followerHistoryRef.current.length > 40) followerHistoryRef.current.pop();
          }

          let nextState: GameState = {
            ...st,
            playTimeSeconds: st.playTimeSeconds + dt,
            playerX: moved.x,
            playerY: moved.y,
            playerDir: moved.dir,
          };

          // Portal check
          portalCooldownRef.current = Math.max(0, portalCooldownRef.current - dt);
          if (portalCooldownRef.current <= 0) {
            const crossed = checkPortalCrossing(map, moved.x, moved.y, nextState.flags);
            if (crossed) {
              if (crossed.isLocked) {
                portalCooldownRef.current = 1.2;
                pushToast(crossed.portal.lockedMessage ?? 'Passage is locked.');
              } else {
                portalCooldownRef.current = 0.8;
                nextState = enterMap(
                  nextState,
                  crossed.portal.targetMapId,
                  crossed.portal.targetX,
                  crossed.portal.targetY,
                  crossed.portal.targetDir ?? nextState.playerDir
                );
              }
            }
          }

          // Roaming enemy collision check
          const activeDefs = getActiveRoamingEnemies(map, nextState);
          const hitEnemy = stepRoamingEnemies(
            map,
            tiles,
            roamingRef.current,
            activeDefs,
            nextState.playerX,
            nextState.playerY,
            dt,
            nextState.flags
          );

          if (hitEnemy) {
            if (hitEnemy.triggerDialogueId) {
              openDialogue(hitEnemy.triggerDialogueId, nextState);
            } else {
              const b = createBattleState(nextState, hitEnemy.encounterId, {
                preemptiveBonus: sprinting,
                sourceRoamingEnemyId: hitEnemy.id,
              });
              setBattle(b);
            }
          }

          tickCounter++;
          if (moved.moved || tickCounter % 15 === 0) {
            setGameState(nextState);
            setNearestInteractable(findNearestInteractable(nextState));
          }
        }
      }

      if (canvasRef.current && !battle) {
        const followers = [
          followerHistoryRef.current[8] ?? { x: st.playerX, y: st.playerY, dir: st.playerDir },
          followerHistoryRef.current[16] ?? { x: st.playerX, y: st.playerY, dir: st.playerDir },
          followerHistoryRef.current[24] ?? { x: st.playerX, y: st.playerY, dir: st.playerDir },
        ];
        renderOverworldCanvas(
          canvasRef.current,
          st,
          followers,
          roamingRef.current,
          nearestInteractable,
          now / 1000,
          walkPhaseRef.current
        );
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [screen, battle, dialogueSession, pauseTab, shopCraftMode, endingId, enterMap, openDialogue, pushToast, nearestInteractable]);

  const startNewGame = () => {
    const fresh = createNewGameState();
    setGameState(fresh);
    setBattle(null);
    setDialogueSession(null);
    setPauseTab(null);
    setEndingId(null);
    lastMapIdRef.current = '';
    setScreen('playing');
    showBanner('Chapter I: The Stopped Shadow', 'Oakhaven — 11:58');
  };

  const loadExistingGame = (loaded: GameState) => {
    setGameState(loaded);
    setBattle(null);
    setDialogueSession(null);
    setPauseTab(null);
    setEndingId(null);
    lastMapIdRef.current = '';
    setScreen('playing');
  };

  const handleBattleEnd = (
    outcome: 'victory' | 'defeat' | 'fled',
    finalBattle: BattleState,
    finalState: GameState
  ) => {
    setBattle(null);
    if (outcome === 'defeat') {
      const recovered = healPartyFull({
        ...finalState,
        mapId: 'oakhaven',
        playerX: 20.5,
        playerY: 12.5,
      });
      setGameState(recovered);
      pushToast('Recovered at Oakhaven Waystone.');
      return;
    }

    // Refresh roaming enemies on map
    const map = MAPS[finalState.mapId];
    if (map) {
      roamingRef.current = getActiveRoamingEnemies(map, finalState).map((e) => ({
        id: e.id,
        x: e.x + 0.5,
        y: e.y + 0.5,
        homeX: e.x + 0.5,
        homeY: e.y + 0.5,
        dir: 'down',
        patrolAngle: 0,
        aggro: false,
      }));
    }

    setGameState(finalState);
    saveGameToSlot(finalState, 'autosave');

    if (outcome === 'victory' && finalBattle.onVictoryDialogueId) {
      openDialogue(finalBattle.onVictoryDialogueId, finalState);
    }
  };

  if (screen === 'title') {
    return <TitleScreen onNewGame={startNewGame} onLoadGame={loadExistingGame} />;
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <canvas
        ref={canvasRef}
        onClick={() => {
          if (!battle && !dialogueSession && !pauseTab && !shopCraftMode && !endingId && nearestInteractable) {
            handleInteract();
          }
        }}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          cursor: !battle && !dialogueSession && !pauseTab && !shopCraftMode && !endingId && nearestInteractable ? 'pointer' : 'default',
        }}
      />

      {!battle && (
        <OverworldHud
          state={gameState}
          toasts={toasts}
          onOpenTab={(tab) => setPauseTab(tab)}
          onInteract={handleInteract}
          hasInteractable={Boolean(nearestInteractable)}
          isSprinting={isSprinting}
        />
      )}

      {banner && <ChapterBanner title={banner.title} subtitle={banner.subtitle} />}

      {battle && (
        <BattleOverlay
          battle={battle}
          gameState={gameState}
          onUpdateBattle={(b, gs) => {
            setBattle(b);
            setGameState(gs);
          }}
          onBattleEnd={handleBattleEnd}
          onToggleBattleSpeed={() =>
            setGameState((prev) => ({
              ...prev,
              settings: {
                ...prev.settings,
                battleSpeed: prev.settings.battleSpeed === 1 ? 2 : 1,
              },
            }))
          }
        />
      )}

      {dialogueSession && getDialogueGraph(dialogueSession.dialogueId) && (
        <DialogueBox
          state={gameState}
          graph={getDialogueGraph(dialogueSession.dialogueId)!}
          currentNodeId={dialogueSession.nodeId}
          onAdvance={handleAdvanceDialogue}
        />
      )}

      {pauseTab && (
        <PauseMenu
          state={gameState}
          activeTab={pauseTab}
          onChangeTab={setPauseTab}
          onUpdateState={setGameState}
          onFastTravel={(mapId, x, y) => {
            setPauseTab(null);
            setGameState((prev) => enterMap(prev, mapId, x, y));
          }}
          onLoadState={(loaded) => {
            loadExistingGame(loaded);
          }}
          onReturnTitle={() => {
            setPauseTab(null);
            setScreen('title');
          }}
          onClose={() => setPauseTab(null)}
        />
      )}

      {shopCraftMode && (
        <CraftingShopModal
          state={gameState}
          mode={shopCraftMode}
          onUpdateState={setGameState}
          onClose={() => setShopCraftMode(null)}
        />
      )}

      {endingId && (
        <EndingScreen
          state={gameState}
          endingId={endingId}
          onContinuePostgame={() => setEndingId(null)}
          onReturnTitle={() => {
            setEndingId(null);
            setScreen('title');
          }}
        />
      )}
    </div>
  );
};

export default App;
