import { MapDef } from '../../types/world';
import { buildAct1Maps } from './act1Maps';
import { buildAct2Maps } from './act2Maps';
import { buildAct3Maps } from './act3Maps';
import { buildAct4Maps } from './act4Maps';

export const MAPS: Record<string, MapDef> = {
  ...buildAct1Maps(),
  ...buildAct2Maps(),
  ...buildAct3Maps(),
  ...buildAct4Maps(),
};

export const MAP_LIST: MapDef[] = Object.values(MAPS);

export const WAYSTONES = MAP_LIST.flatMap((m) =>
  m.waystones.map((ws) => ({
    ...ws,
    mapId: m.id,
    mapName: m.name,
    act: m.act,
  }))
);
