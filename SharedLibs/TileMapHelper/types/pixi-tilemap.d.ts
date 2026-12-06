import * as TilemapNamespace from '@pixi/tilemap';

declare global {
  namespace PIXI {
    export import tilemap = TilemapNamespace;
  }
}
