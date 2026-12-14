import {
  CampfireDef,
  ChestDef,
  GatherNodeDef,
  MapDef,
  NpcDef,
  PortalDef,
  PropDef,
  PuzzleNodeDef,
  RoamingEnemyDef,
  TileType,
  WaystoneDef,
} from '../../types/world';

export const WALKABLE_TILES = new Set<TileType>([
  'grass',
  'tall_grass',
  'dirt',
  'cobble',
  'stone_floor',
  'wood_floor',
  'sand',
  'ash',
  'snow',
  'ice',
  'swamp',
  'bridge',
  'open_door',
  'crystal_floor',
]);

export function isTileWalkable(tile: TileType): boolean {
  return WALKABLE_TILES.has(tile);
}

export class MapBuilder {
  public readonly width: number;
  public readonly height: number;
  public tiles: TileType[][];
  public portals: PortalDef[] = [];
  public npcs: NpcDef[] = [];
  public chests: ChestDef[] = [];
  public gatherNodes: GatherNodeDef[] = [];
  public puzzleNodes: PuzzleNodeDef[] = [];
  public campfires: CampfireDef[] = [];
  public waystones: WaystoneDef[] = [];
  public roamingEnemies: RoamingEnemyDef[] = [];
  public props: PropDef[] = [];

  constructor(width: number, height: number, fillTile: TileType) {
    this.width = width;
    this.height = height;
    this.tiles = Array.from({ length: height }, () =>
      Array.from({ length: width }, () => fillTile)
    );
  }

  public setTile(x: number, y: number, tile: TileType): this {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.tiles[y][x] = tile;
    }
    return this;
  }

  public fillRect(x: number, y: number, w: number, h: number, tile: TileType): this {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        this.setTile(xx, yy, tile);
      }
    }
    return this;
  }

  public strokeRect(x: number, y: number, w: number, h: number, tile: TileType): this {
    for (let xx = x; xx < x + w; xx++) {
      this.setTile(xx, y, tile);
      this.setTile(xx, y + h - 1, tile);
    }
    for (let yy = y; yy < y + h; yy++) {
      this.setTile(x, yy, tile);
      this.setTile(x + w - 1, yy, tile);
    }
    return this;
  }

  public border(tile: TileType): this {
    return this.strokeRect(0, 0, this.width, this.height, tile);
  }

  public drawPath(points: Array<[number, number]>, tile: TileType, width = 2): this {
    for (let i = 0; i < points.length - 1; i++) {
      let [x0, y0] = points[i];
      const [x1, y1] = points[i + 1];
      while (x0 !== x1 || y0 !== y1) {
        this.fillRect(x0, y0, width, width, tile);
        if (x0 !== x1) x0 += x1 > x0 ? 1 : -1;
        else if (y0 !== y1) y0 += y1 > y0 ? 1 : -1;
      }
      this.fillRect(x1, y1, width, width, tile);
    }
    return this;
  }

  public placeBuilding(
    x: number,
    y: number,
    w: number,
    h: number,
    roofTile: 'roof_red' | 'roof_blue' | 'roof_slate',
    doorXOffset = Math.floor(w / 2)
  ): this {
    const roofH = Math.max(2, Math.floor(h / 2));
    this.fillRect(x, y, w, roofH, roofTile);
    this.fillRect(x, y + roofH, w, h - roofH, 'building_wall');
    this.setTile(x + doorXOffset, y + h - 1, 'open_door');
    return this;
  }

  public placeTreeLine(
    x: number,
    y: number,
    w: number,
    h: number,
    treeTile: 'tree' | 'pine' | 'dead_tree' = 'tree'
  ): this {
    return this.fillRect(x, y, w, h, treeTile);
  }

  public addPortal(portal: PortalDef): this {
    this.portals.push(portal);
    return this;
  }

  public addNpc(npc: NpcDef): this {
    this.npcs.push(npc);
    return this;
  }

  public addChest(chest: ChestDef): this {
    this.chests.push(chest);
    return this;
  }

  public addGather(node: GatherNodeDef): this {
    this.gatherNodes.push(node);
    return this;
  }

  public addPuzzle(puzzle: PuzzleNodeDef): this {
    this.puzzleNodes.push(puzzle);
    return this;
  }

  public addCampfire(camp: CampfireDef): this {
    this.campfires.push(camp);
    return this;
  }

  public addWaystone(ws: WaystoneDef): this {
    this.waystones.push(ws);
    return this;
  }

  public addEnemy(enemy: RoamingEnemyDef): this {
    this.roamingEnemies.push(enemy);
    return this;
  }

  public addProp(prop: PropDef): this {
    this.props.push(prop);
    return this;
  }

  public build(
    meta: Omit<
      MapDef,
      | 'width'
      | 'height'
      | 'tiles'
      | 'portals'
      | 'npcs'
      | 'chests'
      | 'gatherNodes'
      | 'puzzleNodes'
      | 'campfires'
      | 'waystones'
      | 'roamingEnemies'
      | 'props'
    >
  ): MapDef {
    return {
      ...meta,
      width: this.width,
      height: this.height,
      tiles: this.tiles,
      portals: this.portals,
      npcs: this.npcs,
      chests: this.chests,
      gatherNodes: this.gatherNodes,
      puzzleNodes: this.puzzleNodes,
      campfires: this.campfires,
      waystones: this.waystones,
      roamingEnemies: this.roamingEnemies,
      props: this.props,
    };
  }
}
