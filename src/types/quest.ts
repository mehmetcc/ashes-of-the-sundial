import { ChapterNumber } from './core';

export type QuestCategory = 'main' | 'side' | 'character' | 'bounty';
export type QuestStatus = 'locked' | 'active' | 'completed';

export type ObjectiveKind =
  | 'talk_npc'
  | 'kill_enemy'
  | 'collect_item'
  | 'visit_map'
  | 'set_flag'
  | 'solve_puzzle'
  | 'defeat_boss';

export interface QuestObjectiveDef {
  id: string;
  description: string;
  kind: ObjectiveKind;
  targetId: string; // npcId, enemyTemplateId, itemId, mapId, flagName, puzzleId, or encounterId
  requiredCount: number;
  waypoint?: {
    mapId: string;
    x: number;
    y: number;
    label: string;
  };
}

export interface QuestStageDef {
  index: number;
  summary: string;
  objectives: QuestObjectiveDef[];
  onCompleteFlags?: string[];
}

export interface QuestReward {
  xp: number;
  gold: number;
  items?: Array<{ itemId: string; qty: number }>;
  unlockCodexId?: string;
}

export interface QuestDef {
  id: string;
  title: string;
  category: QuestCategory;
  chapter?: ChapterNumber;
  giverName: string;
  region: string;
  recommendedLevel: number;
  description: string;
  stages: QuestStageDef[];
  reward: QuestReward;
  autoStartFlag?: string;
}

export interface QuestProgress {
  questId: string;
  status: QuestStatus;
  stageIndex: number;
  objectiveCounts: Record<string, number>;
}
