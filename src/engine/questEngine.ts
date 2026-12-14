import { ENCOUNTERS } from '../data/enemies';
import { MAPS } from '../data/maps';
import { QUESTS } from '../data/quests';
import { QuestDef } from '../types/quest';
import { GameState } from '../types/save';
import { addItem, getItemCount, grantXpToParty } from './stateManager';

export type QuestEvent =
  | { kind: 'talk_npc'; targetId: string }
  | { kind: 'kill_enemy'; targetId: string; count?: number }
  | { kind: 'collect_item'; targetId: string }
  | { kind: 'visit_map'; targetId: string }
  | { kind: 'set_flag'; targetId: string }
  | { kind: 'solve_puzzle'; targetId: string }
  | { kind: 'defeat_boss'; targetId: string };

export interface QuestSyncResult {
  state: GameState;
  completedQuests: QuestDef[];
  advancedQuests: Array<{ quest: QuestDef; newStageSummary: string }>;
  levelUps: Array<{ heroId: string; newLevel: number; spGained: number }>;
}

export function startQuest(state: GameState, questId: string): GameState {
  const q = QUESTS[questId];
  const prev = state.quests[questId];
  if (!q || !prev || prev.status !== 'locked') return state;

  const nextQuests = {
    ...state.quests,
    [questId]: {
      ...prev,
      status: 'active' as const,
      stageIndex: 0,
    },
  };
  const nextTracked =
    q.category === 'main' || !state.activeTrackedQuestId ? questId : state.activeTrackedQuestId;

  const synced = syncAllQuests({
    ...state,
    quests: nextQuests,
    activeTrackedQuestId: nextTracked,
  });
  return synced.state;
}

export function completeQuestImmediate(state: GameState, questId: string): QuestSyncResult {
  const q = QUESTS[questId];
  if (!q) return { state, completedQuests: [], advancedQuests: [], levelUps: [] };
  const prev = state.quests[questId];
  if (prev?.status === 'completed') {
    return { state, completedQuests: [], advancedQuests: [], levelUps: [] };
  }

  let next = {
    ...state,
    quests: {
      ...state.quests,
      [questId]: {
        questId,
        status: 'completed' as const,
        stageIndex: Math.max(0, q.stages.length - 1),
        objectiveCounts: { ...(prev?.objectiveCounts ?? {}) },
      },
    },
  };

  const rewardResult = awardQuestRewards(next, q);
  next = rewardResult.state;

  // Pick next active main quest to track
  if (next.activeTrackedQuestId === questId) {
    const nextMain = Object.values(QUESTS).find(
      (cand) => cand.category === 'main' && next.quests[cand.id]?.status === 'active'
    );
    const nextAny = Object.values(QUESTS).find((cand) => next.quests[cand.id]?.status === 'active');
    next = { ...next, activeTrackedQuestId: nextMain?.id ?? nextAny?.id ?? null };
  }

  return {
    state: next,
    completedQuests: [q],
    advancedQuests: [],
    levelUps: rewardResult.levelUps,
  };
}

function awardQuestRewards(
  state: GameState,
  q: QuestDef
): { state: GameState; levelUps: Array<{ heroId: string; newLevel: number; spGained: number }> } {
  let next = { ...state, gold: state.gold + q.reward.gold };
  if (q.reward.items) {
    for (const drop of q.reward.items) {
      next = addItem(next, drop.itemId, drop.qty);
    }
  }
  if (q.reward.unlockCodexId && !next.unlockedCodex.includes(q.reward.unlockCodexId)) {
    next = { ...next, unlockedCodex: [...next.unlockedCodex, q.reward.unlockCodexId] };
  }
  const xpRes = grantXpToParty(next, q.reward.xp);
  return { state: xpRes.state, levelUps: xpRes.levelUps };
}

export function syncAllQuests(state: GameState, event?: QuestEvent): QuestSyncResult {
  let next = { ...state, quests: { ...state.quests } };
  const completedQuests: QuestDef[] = [];
  const advancedQuests: Array<{ quest: QuestDef; newStageSummary: string }> = [];
  const allLevelUps: Array<{ heroId: string; newLevel: number; spGained: number }> = [];

  for (const q of Object.values(QUESTS)) {
    const prog = next.quests[q.id];
    if (!prog || prog.status !== 'active') continue;

    let updatedProg = {
      ...prog,
      objectiveCounts: { ...prog.objectiveCounts },
    };

    // Reconcile stages iteratively in case multiple stages are already satisfied by flags/items
    let keepChecking = true;
    while (keepChecking && updatedProg.status === 'active') {
      keepChecking = false;
      const stage = q.stages[updatedProg.stageIndex];
      if (!stage) break;

      for (const obj of stage.objectives) {
        const cur = updatedProg.objectiveCounts[obj.id] ?? 0;
        let nextCount = cur;

        // Implicit state reconciliation
        if (obj.kind === 'set_flag' && next.flags[obj.targetId]) {
          nextCount = obj.requiredCount;
        } else if (obj.kind === 'visit_map' && next.visitedMaps.includes(obj.targetId)) {
          nextCount = obj.requiredCount;
        } else if (obj.kind === 'collect_item') {
          nextCount = Math.min(obj.requiredCount, getItemCount(next, obj.targetId));
        } else if (
          obj.kind === 'defeat_boss' &&
          (next.flags[obj.targetId] ||
            (ENCOUNTERS[obj.targetId]?.victoryFlag &&
              next.flags[ENCOUNTERS[obj.targetId].victoryFlag!]))
        ) {
          nextCount = obj.requiredCount;
        }

        // Event matching
        if (event && event.kind === obj.kind && event.targetId === obj.targetId) {
          if (event.kind === 'kill_enemy') {
            nextCount = Math.min(obj.requiredCount, nextCount + (event.count ?? 1));
          } else {
            nextCount = obj.requiredCount;
          }
        }

        updatedProg.objectiveCounts[obj.id] = nextCount;
      }

      const stageComplete = stage.objectives.every(
        (obj) => (updatedProg.objectiveCounts[obj.id] ?? 0) >= obj.requiredCount
      );

      if (stageComplete) {
        if (stage.onCompleteFlags) {
          const nextFlags = { ...next.flags };
          for (const fl of stage.onCompleteFlags) nextFlags[fl] = true;
          next = { ...next, flags: nextFlags };
        }
        if (updatedProg.stageIndex + 1 < q.stages.length) {
          updatedProg = {
            ...updatedProg,
            stageIndex: updatedProg.stageIndex + 1,
          };
          advancedQuests.push({
            quest: q,
            newStageSummary: q.stages[updatedProg.stageIndex].summary,
          });
          keepChecking = true;
        } else {
          updatedProg = {
            ...updatedProg,
            status: 'completed',
          };
          completedQuests.push(q);
          const rewardRes = awardQuestRewards(next, q);
          next = rewardRes.state;
          allLevelUps.push(...rewardRes.levelUps);
        }
      }
    }

    next.quests[q.id] = updatedProg;
  }

  // Update active tracked quest if current one completed
  if (next.activeTrackedQuestId && next.quests[next.activeTrackedQuestId]?.status === 'completed') {
    const nextMain = Object.values(QUESTS).find(
      (q) => q.category === 'main' && next.quests[q.id]?.status === 'active'
    );
    const nextAny = Object.values(QUESTS).find((q) => next.quests[q.id]?.status === 'active');
    next = { ...next, activeTrackedQuestId: nextMain?.id ?? nextAny?.id ?? null };
  }

  return {
    state: next,
    completedQuests,
    advancedQuests,
    levelUps: allLevelUps,
  };
}

export interface WaypointHint {
  questId: string;
  questTitle: string;
  mapId: string;
  mapName: string;
  x: number;
  y: number;
  label: string;
  isSameMap: boolean;
}

export function getActiveQuestWaypoint(state: GameState): WaypointHint | null {
  const qId =
    state.activeTrackedQuestId ??
    Object.values(QUESTS).find(
      (q) => q.category === 'main' && state.quests[q.id]?.status === 'active'
    )?.id;
  if (!qId) return null;

  const q = QUESTS[qId];
  const prog = state.quests[qId];
  if (!q || !prog || prog.status !== 'active') return null;

  const stage = q.stages[prog.stageIndex];
  if (!stage) return null;

  const nextObj = stage.objectives.find(
    (obj) => (prog.objectiveCounts[obj.id] ?? 0) < obj.requiredCount && obj.waypoint
  );
  if (!nextObj?.waypoint) return null;

  const targetMap = MAPS[nextObj.waypoint.mapId];
  if (!targetMap) return null;

  // If waypoint is on another map, also check if there's a direct portal from current map leading toward it
  if (nextObj.waypoint.mapId === state.mapId) {
    return {
      questId: q.id,
      questTitle: q.title,
      mapId: targetMap.id,
      mapName: targetMap.name,
      x: nextObj.waypoint.x,
      y: nextObj.waypoint.y,
      label: nextObj.waypoint.label,
      isSameMap: true,
    };
  }

  const curMap = MAPS[state.mapId];
  const directPortal = curMap?.portals.find((p) => p.targetMapId === nextObj.waypoint!.mapId);
  if (directPortal) {
    return {
      questId: q.id,
      questTitle: q.title,
      mapId: targetMap.id,
      mapName: targetMap.name,
      x: directPortal.x + Math.floor(directPortal.w / 2),
      y: directPortal.y + Math.floor(directPortal.h / 2),
      label: `Go to ${targetMap.name} (${nextObj.waypoint.label})`,
      isSameMap: false,
    };
  }

  return {
    questId: q.id,
    questTitle: q.title,
    mapId: targetMap.id,
    mapName: targetMap.name,
    x: nextObj.waypoint.x,
    y: nextObj.waypoint.y,
    label: `${targetMap.name}: ${nextObj.waypoint.label}`,
    isSameMap: false,
  };
}
