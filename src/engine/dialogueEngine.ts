import { DIALOGUES } from '../data/dialogues';
import { ITEMS } from '../data/items';
import { DialogueCondition, DialogueEffect, DialogueGraph } from '../types/dialogue';
import { ChapterNumber } from '../types/core';
import { GameState } from '../types/save';
import {
  addHeroToParty,
  addItem,
  getItemCount,
  grantXpToParty,
  healPartyFull,
  removeItem,
} from './stateManager';
import { completeQuestImmediate, startQuest, syncAllQuests } from './questEngine';

export function evaluateConditions(state: GameState, conditions?: DialogueCondition[]): boolean {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((cond) => {
    switch (cond.type) {
      case 'flag':
        return Boolean(state.flags[cond.flag]) === (cond.value ?? true);
      case 'notFlag':
        return !state.flags[cond.flag];
      case 'quest':
        return state.quests[cond.questId]?.status === cond.status;
      case 'questStage':
        return (
          state.quests[cond.questId]?.status === 'active' &&
          state.quests[cond.questId]?.stageIndex === cond.stageIndex
        );
      case 'hasItem':
        return getItemCount(state, cond.itemId) >= (cond.qty ?? 1);
      case 'partyHas':
        return state.partyOrder.includes(cond.heroId);
      case 'minLevel':
        return state.heroes[state.partyOrder[0]].level >= cond.level;
      case 'minGold':
        return state.gold >= cond.amount;
    }
  });
}

export function resolveDialogueEntryNode(state: GameState, graph: DialogueGraph): string {
  if (graph.conditionalEntries) {
    for (const entry of graph.conditionalEntries) {
      if (evaluateConditions(state, entry.conditions) && graph.nodes[entry.nodeId]) {
        return entry.nodeId;
      }
    }
  }
  return graph.entryNodeId;
}

export interface AppliedEffectsResult {
  state: GameState;
  toasts: string[];
  pendingBattle?: {
    encounterId: string;
    onVictoryDialogueId?: string;
    victoryFlag?: string;
  };
  pendingShopId?: string;
  pendingCraftStation?: 'blacksmith' | 'alchemy';
  pendingEnding?: 'dawn_restored' | 'unbound_horizon';
  chapterChangedTo?: ChapterNumber;
}

export function applyDialogueEffects(
  state: GameState,
  effects?: DialogueEffect[]
): AppliedEffectsResult {
  if (!effects || effects.length === 0) {
    return { state, toasts: [] };
  }

  let next = state;
  const toasts: string[] = [];
  let pendingBattle: AppliedEffectsResult['pendingBattle'];
  let pendingShopId: string | undefined;
  let pendingCraftStation: 'blacksmith' | 'alchemy' | undefined;
  let pendingEnding: 'dawn_restored' | 'unbound_horizon' | undefined;
  let chapterChangedTo: ChapterNumber | undefined;

  for (const eff of effects) {
    switch (eff.type) {
      case 'setFlag': {
        const val = eff.value ?? true;
        next = { ...next, flags: { ...next.flags, [eff.flag]: val } };
        const synced = syncAllQuests(next, { kind: 'set_flag', targetId: eff.flag });
        next = synced.state;
        for (const cq of synced.completedQuests) {
          toasts.push(`Quest Completed: ${cq.title}!`);
        }
        break;
      }
      case 'startQuest': {
        next = startQuest(next, eff.questId);
        break;
      }
      case 'advanceQuest': {
        const prev = next.quests[eff.questId];
        if (prev && prev.status === 'active') {
          next = {
            ...next,
            quests: {
              ...next.quests,
              [eff.questId]: {
                ...prev,
                stageIndex: eff.stageIndex ?? prev.stageIndex + 1,
              },
            },
          };
        }
        break;
      }
      case 'completeQuest': {
        const res = completeQuestImmediate(next, eff.questId);
        next = res.state;
        for (const cq of res.completedQuests) {
          toasts.push(`Quest Completed: ${cq.title}!`);
        }
        break;
      }
      case 'giveItem': {
        const qty = eff.qty ?? 1;
        next = addItem(next, eff.itemId, qty);
        const item = ITEMS[eff.itemId];
        if (item) toasts.push(`Received ${item.name} x${qty}`);
        const synced = syncAllQuests(next, { kind: 'collect_item', targetId: eff.itemId });
        next = synced.state;
        break;
      }
      case 'removeItem': {
        next = removeItem(next, eff.itemId, eff.qty ?? 1);
        break;
      }
      case 'giveGold': {
        next = { ...next, gold: next.gold + eff.amount };
        toasts.push(`Received ${eff.amount} Gold`);
        break;
      }
      case 'giveXp': {
        const xpRes = grantXpToParty(next, eff.amount);
        next = xpRes.state;
        toasts.push(`Party gained ${eff.amount} XP`);
        break;
      }
      case 'healParty': {
        next = healPartyFull(next);
        break;
      }
      case 'addHero': {
        if (!next.partyOrder.includes(eff.heroId)) {
          next = addHeroToParty(next, eff.heroId);
          toasts.push(`${next.heroes[eff.heroId].id.toUpperCase()} joined the party!`);
        }
        break;
      }
      case 'unlockDualTech': {
        if (!next.unlockedDualTechs.includes(eff.dualTechId)) {
          next = { ...next, unlockedDualTechs: [...next.unlockedDualTechs, eff.dualTechId] };
          toasts.push('Unlocked new Dual Tech!');
        }
        break;
      }
      case 'unlockCodex': {
        if (!next.unlockedCodex.includes(eff.codexId)) {
          next = { ...next, unlockedCodex: [...next.unlockedCodex, eff.codexId] };
          toasts.push('New Codex Entry unlocked');
        }
        break;
      }
      case 'startBattle': {
        pendingBattle = {
          encounterId: eff.encounterId,
          onVictoryDialogueId: eff.onVictoryDialogueId,
          victoryFlag: eff.victoryFlag,
        };
        break;
      }
      case 'openShop': {
        pendingShopId = eff.shopId;
        break;
      }
      case 'openCraft': {
        pendingCraftStation = eff.station;
        break;
      }
      case 'teleport': {
        next = {
          ...next,
          mapId: eff.mapId,
          playerX: eff.x,
          playerY: eff.y,
        };
        break;
      }
      case 'setChapter': {
        next = { ...next, chapter: eff.chapter };
        chapterChangedTo = eff.chapter;
        break;
      }
      case 'triggerEnding': {
        next = { ...next, endingReached: eff.endingId };
        pendingEnding = eff.endingId;
        break;
      }
    }
  }

  return {
    state: next,
    toasts,
    pendingBattle,
    pendingShopId,
    pendingCraftStation,
    pendingEnding,
    chapterChangedTo,
  };
}

export function getDialogueGraph(dialogueId: string): DialogueGraph | undefined {
  return DIALOGUES[dialogueId];
}
