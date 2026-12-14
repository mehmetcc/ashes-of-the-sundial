import { MAPS } from '../data/maps';
import { GameState, SaveFilePayload, SaveSlotMeta } from '../types/save';
import { SAVE_VERSION } from './stateManager';

const STORAGE_PREFIX = 'ashes_sundial_save_v1_';
export const SAVE_SLOTS = ['autosave', 'slot_1', 'slot_2', 'slot_3'] as const;
export type SaveSlotId = (typeof SAVE_SLOTS)[number];

function getStorage(): Storage | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

export function buildSavePayload(state: GameState, slotId: string): SaveFilePayload {
  const avg = Math.round(
    state.partyOrder.reduce((acc, id) => acc + (state.heroes[id]?.level ?? 1), 0) /
      Math.max(1, state.partyOrder.length)
  );
  const meta: SaveSlotMeta = {
    slotId,
    savedAt: new Date().toISOString(),
    chapter: state.chapter,
    mapName: MAPS[state.mapId]?.name ?? state.mapId,
    playTimeSeconds: Math.floor(state.playTimeSeconds),
    partyLevelAvg: avg,
    partyIds: [...state.partyOrder],
  };
  return { meta, state };
}

export function saveGameToSlot(state: GameState, slotId: SaveSlotId): SaveSlotMeta | null {
  const storage = getStorage();
  const payload = buildSavePayload(state, slotId);
  if (!storage) return payload.meta;
  try {
    storage.setItem(STORAGE_PREFIX + slotId, JSON.stringify(payload));
    return payload.meta;
  } catch {
    return null;
  }
}

export function loadGameFromSlot(slotId: SaveSlotId): SaveFilePayload | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_PREFIX + slotId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveFilePayload;
    if (!parsed?.state || parsed.state.version !== SAVE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function listSaveSlots(): Array<{ slotId: SaveSlotId; meta: SaveSlotMeta | null }> {
  return SAVE_SLOTS.map((slotId) => ({
    slotId,
    meta: loadGameFromSlot(slotId)?.meta ?? null,
  }));
}

export function exportSaveJson(state: GameState): string {
  return JSON.stringify(buildSavePayload(state, 'export'), null, 2);
}

export function importSaveJson(rawJson: string): GameState | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<SaveFilePayload> & Partial<GameState>;
    const candidate = parsed.state ?? (parsed as GameState);
    if (!candidate || typeof candidate.mapId !== 'string' || !candidate.heroes || !candidate.partyOrder) {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

export function formatPlayTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
