import { describe, expect, it } from 'vitest';
import { CODEX_ENTRIES } from '../src/data/codex';
import { DIALOGUES } from '../src/data/dialogues';
import { ENCOUNTERS, ENEMIES } from '../src/data/enemies';
import { DUAL_TECHS, HERO_TEMPLATES, SKILL_TREE_NODES, SKILLS } from '../src/data/heroes';
import { ITEMS } from '../src/data/items';
import { MAPS } from '../src/data/maps';
import { QUESTS } from '../src/data/quests';
import { RECIPES, SHOPS } from '../src/data/recipes';
import { DialogueEffect } from '../src/types/dialogue';

describe('Data & Reference Integrity', () => {
  it('has 14 handcrafted maps, 8 main story chapters, 22 side quests, 48 skill nodes, and 16+ codex entries', () => {
    expect(Object.keys(MAPS).length).toBe(14);
    const quests = Object.values(QUESTS);
    const mainQuests = quests.filter((q) => q.category === 'main');
    const sideQuests = quests.filter((q) => q.category !== 'main');
    expect(mainQuests.length).toBe(8);
    expect(sideQuests.length).toBe(22);
    expect(SKILL_TREE_NODES.length).toBe(48);
    expect(CODEX_ENTRIES.length).toBeGreaterThanOrEqual(16);
    expect(Object.keys(ITEMS).length).toBeGreaterThanOrEqual(65);
    expect(RECIPES.length).toBeGreaterThanOrEqual(24);
    expect(Object.keys(SHOPS).length).toBe(8);
  });

  it('validates all hero starting skills, starting gear, and skill tree references', () => {
    for (const hero of Object.values(HERO_TEMPLATES)) {
      for (const skId of hero.startingSkillIds) {
        expect(SKILLS[skId]).toBeDefined();
      }
      for (const eqId of Object.values(hero.startingEquipment)) {
        if (eqId) expect(ITEMS[eqId]).toBeDefined();
      }
    }
    for (const node of SKILL_TREE_NODES) {
      if (node.requires) {
        expect(SKILL_TREE_NODES.some((n) => n.id === node.requires)).toBe(true);
      }
      if (node.unlockSkillId) {
        expect(SKILLS[node.unlockSkillId]).toBeDefined();
      }
    }
    for (const dt of Object.values(DUAL_TECHS)) {
      expect(HERO_TEMPLATES[dt.heroes[0]]).toBeDefined();
      expect(HERO_TEMPLATES[dt.heroes[1]]).toBeDefined();
    }
  });

  it('validates all recipes, shops, enemy drops, and encounter enemy IDs', () => {
    for (const rec of RECIPES) {
      expect(ITEMS[rec.resultItemId]).toBeDefined();
      for (const ing of rec.ingredients) {
        expect(ITEMS[ing.itemId]).toBeDefined();
      }
    }
    for (const shop of Object.values(SHOPS)) {
      for (const id of shop.itemIds) {
        expect(ITEMS[id]).toBeDefined();
      }
      for (const ci of shop.conditionalItems ?? []) {
        expect(ITEMS[ci.itemId]).toBeDefined();
      }
    }
    for (const enemy of Object.values(ENEMIES)) {
      for (const drop of enemy.drops) {
        expect(ITEMS[drop.itemId]).toBeDefined();
      }
      if (enemy.phase2TemplateId) {
        expect(ENEMIES[enemy.phase2TemplateId]).toBeDefined();
      }
    }
    for (const enc of Object.values(ENCOUNTERS)) {
      expect(enc.enemyIds.length).toBeGreaterThan(0);
      for (const eid of enc.enemyIds) {
        expect(ENEMIES[eid]).toBeDefined();
      }
    }
  });

  it('validates all map references: portals, NPCs, chests, gather nodes, puzzles, campfires, roaming enemies', () => {
    for (const map of Object.values(MAPS)) {
      for (const p of map.portals) {
        expect(MAPS[p.targetMapId]).toBeDefined();
        expect(p.targetX).toBeGreaterThanOrEqual(0);
        expect(p.targetY).toBeGreaterThanOrEqual(0);
      }
      for (const npc of map.npcs) {
        expect(DIALOGUES[npc.dialogueId]).toBeDefined();
      }
      for (const ch of map.chests) {
        for (const drop of ch.itemIds) {
          expect(ITEMS[drop.itemId]).toBeDefined();
        }
      }
      for (const gn of map.gatherNodes) {
        expect(ITEMS[gn.itemId]).toBeDefined();
      }
      for (const puz of map.puzzleNodes) {
        if (puz.dialogueId) expect(DIALOGUES[puz.dialogueId]).toBeDefined();
      }
      for (const camp of map.campfires) {
        if (camp.banterDialogueId) expect(DIALOGUES[camp.banterDialogueId]).toBeDefined();
      }
      for (const en of map.roamingEnemies) {
        expect(ENCOUNTERS[en.encounterId]).toBeDefined();
        if (en.triggerDialogueId) expect(DIALOGUES[en.triggerDialogueId]).toBeDefined();
      }
    }
  });

  it('validates all dialogue graphs, node links, and effect targets', () => {
    const checkEffects = (effects?: DialogueEffect[]) => {
      for (const eff of effects ?? []) {
        if (eff.type === 'startQuest' || eff.type === 'advanceQuest' || eff.type === 'completeQuest') {
          expect(QUESTS[eff.questId]).toBeDefined();
        } else if (eff.type === 'giveItem' || eff.type === 'removeItem') {
          expect(ITEMS[eff.itemId]).toBeDefined();
        } else if (eff.type === 'startBattle') {
          expect(ENCOUNTERS[eff.encounterId]).toBeDefined();
          if (eff.onVictoryDialogueId) expect(DIALOGUES[eff.onVictoryDialogueId]).toBeDefined();
        } else if (eff.type === 'openShop') {
          expect(SHOPS[eff.shopId]).toBeDefined();
        } else if (eff.type === 'unlockCodex') {
          expect(CODEX_ENTRIES.some((c) => c.id === eff.codexId)).toBe(true);
        } else if (eff.type === 'unlockDualTech') {
          expect(DUAL_TECHS[eff.dualTechId]).toBeDefined();
        } else if (eff.type === 'teleport') {
          expect(MAPS[eff.mapId]).toBeDefined();
        }
      }
    };

    for (const graph of Object.values(DIALOGUES)) {
      expect(graph.nodes[graph.entryNodeId]).toBeDefined();
      for (const ce of graph.conditionalEntries ?? []) {
        expect(graph.nodes[ce.nodeId]).toBeDefined();
      }
      for (const node of Object.values(graph.nodes)) {
        if (node.nextNodeId) {
          expect(graph.nodes[node.nextNodeId]).toBeDefined();
        }
        checkEffects(node.onEnterEffects);
        checkEffects(node.effects);
        for (const ch of node.choices ?? []) {
          if (ch.nextNodeId) {
            expect(graph.nodes[ch.nextNodeId]).toBeDefined();
          }
          checkEffects(ch.effects);
        }
      }
    }
  });

  it('validates all quest rewards and objective waypoints', () => {
    for (const q of Object.values(QUESTS)) {
      for (const item of q.reward.items ?? []) {
        expect(ITEMS[item.itemId]).toBeDefined();
      }
      if (q.reward.unlockCodexId) {
        expect(CODEX_ENTRIES.some((c) => c.id === q.reward.unlockCodexId)).toBe(true);
      }
      for (const st of q.stages) {
        for (const obj of st.objectives) {
          if (obj.waypoint) {
            const m = MAPS[obj.waypoint.mapId];
            expect(m).toBeDefined();
            expect(obj.waypoint.x).toBeGreaterThanOrEqual(0);
            expect(obj.waypoint.x).toBeLessThan(m.width);
            expect(obj.waypoint.y).toBeGreaterThanOrEqual(0);
            expect(obj.waypoint.y).toBeLessThan(m.height);
          }
        }
      }
    }
  });
});
