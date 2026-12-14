import { DialogueGraph } from '../../types/dialogue';
import { MAIN_STORY_DIALOGUES } from './mainStory';
import { TOWN_NPC_DIALOGUES } from './townsAndNpcs';
import { SIDE_QUEST_DIALOGUES } from './sideQuests';

export const DIALOGUES: Record<string, DialogueGraph> = {
  ...MAIN_STORY_DIALOGUES,
  ...TOWN_NPC_DIALOGUES,
  ...SIDE_QUEST_DIALOGUES,
};
