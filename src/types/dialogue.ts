import { HeroId } from './core';
import { QuestStatus } from './quest';

export type DialogueCondition =
  | { type: 'flag'; flag: string; value?: boolean }
  | { type: 'notFlag'; flag: string }
  | { type: 'quest'; questId: string; status: QuestStatus }
  | { type: 'questStage'; questId: string; stageIndex: number }
  | { type: 'hasItem'; itemId: string; qty?: number }
  | { type: 'partyHas'; heroId: HeroId }
  | { type: 'minLevel'; level: number }
  | { type: 'minGold'; amount: number };

export type DialogueEffect =
  | { type: 'setFlag'; flag: string; value?: boolean }
  | { type: 'startQuest'; questId: string }
  | { type: 'advanceQuest'; questId: string; stageIndex?: number }
  | { type: 'completeQuest'; questId: string }
  | { type: 'giveItem'; itemId: string; qty?: number }
  | { type: 'removeItem'; itemId: string; qty?: number }
  | { type: 'giveGold'; amount: number }
  | { type: 'giveXp'; amount: number }
  | { type: 'healParty' }
  | { type: 'addHero'; heroId: HeroId }
  | { type: 'unlockDualTech'; dualTechId: string }
  | { type: 'unlockCodex'; codexId: string }
  | { type: 'startBattle'; encounterId: string; onVictoryDialogueId?: string; victoryFlag?: string }
  | { type: 'openShop'; shopId: string }
  | { type: 'openCraft'; station: 'blacksmith' | 'alchemy' }
  | { type: 'teleport'; mapId: string; x: number; y: number }
  | { type: 'setChapter'; chapter: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 }
  | { type: 'triggerEnding'; endingId: 'dawn_restored' | 'unbound_horizon' };

export interface DialogueChoice {
  id: string;
  label: string;
  nextNodeId: string | null;
  conditions?: DialogueCondition[];
  effects?: DialogueEffect[];
}

export interface DialogueNode {
  id: string;
  speaker: string;
  portraitId?: string;
  mood?: 'neutral' | 'happy' | 'angry' | 'sad' | 'determined';
  text: string;
  nextNodeId?: string | null;
  choices?: DialogueChoice[];
  onEnterEffects?: DialogueEffect[];
  effects?: DialogueEffect[];
}

export interface DialogueGraph {
  id: string;
  entryNodeId: string;
  conditionalEntries?: Array<{
    conditions: DialogueCondition[];
    nodeId: string;
  }>;
  nodes: Record<string, DialogueNode>;
}
