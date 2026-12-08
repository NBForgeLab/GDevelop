import * as PIXI from 'pixi.js';
import getObjectByName from '../Utils/GetObjectByName';
import InstancesSelection from './InstancesSelection';
import PixiResourcesLoader, {
  createPixiTextureFromUrl,
} from '../ObjectsRendering/PixiResourcesLoader';
import ViewPosition from './ViewPosition';
import RenderedInstance from '../ObjectsRendering/Renderers/RenderedInstance';
import Rendered3DInstance from '../ObjectsRendering/Renderers/Rendered3DInstance';
import {
  type TileMapTileSelection,
  getTileMapPaintingSelection,
} from './TileSetVisualizer';
import { AffineTransformation } from '../Utils/AffineTransformation';
import {
  getTileSet,
  getTilesGridCoordinatesFromPointerSceneCoordinates,
  isTileSetBadlyConfigured,
  type TileSet,
} from '../Utils/TileMap';

export type EditableTileMap = {
  getWidth: () => number;
  getHeight: () => number;
  getDimensionX: () => number;
  getDimensionY: () => number;
  getTileLayer: (id: number) => {
    getTileId: (x: number, y: number) => number;
  } | null;
  getTileDefinition: (tileId: number) => unknown | undefined;
  isEmpty: () => boolean;
  setTile: (x: number, y: number, layerId: number, tileId: number) => void;
  flipTileOnX: (x: number, y: number, layerId: number, flip: boolean) => void;
  flipTileOnY: (x: number, y: number, layerId: number, flip: boolean) => void;
  removeTile: (x: number, y: number, layerId: number) => void;
  increaseDimensions: (
    columnsToAppend: number,
    columnsToUnshift: number,
    rowsToAppend: number,
    rowsToUnshift: number
  ) => void;
  trimEmptyColumnsAndRowToFitLayer: (layerId: number) =>
    | {
        poppedRows: number;
        poppedColumns: number;
        shiftedRows: number;
        shiftedColumns: number;
      }
    | undefined;
  toJSObject: () => Record<string, unknown>;
};

export type EditableTileMapRenderedInstance = (
  RenderedInstance | Rendered3DInstance
) & {
  getEditableTileMap: () => EditableTileMap | null | undefined;
  updatePixiTileMap?: () => void;
};

export const isEditableTileMapRenderedInstance = (
  candidate: RenderedInstance | Rendered3DInstance | null
): candidate is EditableTileMapRenderedInstance =>
  !!candidate &&
  'getEditableTileMap' in candidate &&
  typeof candidate.getEditableTileMap === 'function';

export const updateSceneToTileMapTransformation = (
  instance: gdInitialInstance,
  renderedInstance: {
    readonly getEditableTileMap: () => EditableTileMap | null | undefined;
    readonly getCenterX: () => number;
    readonly getCenterY: () => number;
  },
  sceneToTileMapTransformation: AffineTransformation,
  tileMapToSceneTransformation: AffineTransformation
):
  | {
      scaleX: number;
      scaleY: number;
    }
  | null
  | undefined => {
  // TODO: Do not re-calculate if instance angle, position, dimensions and ptr are the same?
  let scaleX = 1,
    scaleY = 1;
  if (instance.hasCustomSize()) {
    const editableTileMap = renderedInstance.getEditableTileMap();
    if (editableTileMap) {
      scaleX = instance.getCustomWidth() / editableTileMap.getWidth();
      scaleY = instance.getCustomHeight() / editableTileMap.getHeight();
    } else {
      console.error(
        `Could not find the editable tile map for instance of object ${instance.getObjectName()}. Make sure the tile map object is correctly configured.`
      );
      // Do not early return on error to make the preview still working to not give
      // a sense of something broken.
    }
  }
  const absScaleX = Math.abs(scaleX);
  const absScaleY = Math.abs(scaleY);

  tileMapToSceneTransformation.setToIdentity();

  // Translation
  tileMapToSceneTransformation.translate(instance.getX(), instance.getY());

  // Rotation
  const angleInRadians = (instance.getAngle() * Math.PI) / 180;
  if (angleInRadians) {
    tileMapToSceneTransformation.rotateAround(
      angleInRadians,
      renderedInstance.getCenterX(),
      renderedInstance.getCenterY()
    );
  }

  // Scale
  tileMapToSceneTransformation.scale(absScaleX, absScaleY);

  sceneToTileMapTransformation.copyFrom(tileMapToSceneTransformation);
  sceneToTileMapTransformation.invert();
  return { scaleX, scaleY };
};

type Props = {
  project: gdProject;
  globalObjectsContainer: gdObjectsContainer | null;
  objectsContainer: gdObjectsContainer | null;
  instancesSelection: InstancesSelection;
  getCoordinatesToRender: () => {
    x: number;
    y: number;
  }[];
  getTileMapTileSelection: () => TileMapTileSelection | null | undefined;
  getRendererOfInstance: (
    initialInstance: gdInitialInstance
  ) => RenderedInstance | Rendered3DInstance | null;
  viewPosition: ViewPosition;
};

class TileMapPaintingPreview {
  project: gdProject;
  globalObjectsContainer: gdObjectsContainer | null;
  objectsContainer: gdObjectsContainer | null;
  instancesSelection: InstancesSelection;
  getCoordinatesToRender: () => {
    x: number;
    y: number;
  }[];
  getTileMapTileSelection: () => TileMapTileSelection | null | undefined;
  getRendererOfInstance: (
    initialInstance: gdInitialInstance
  ) => RenderedInstance | Rendered3DInstance | null;
  viewPosition: ViewPosition;
  cache: Map<string, PIXI.Texture>;
  sceneToTileMapTransformation: AffineTransformation;
  tileMapToSceneTransformation: AffineTransformation;
  _eraseTexture: PIXI.Texture | null = null;

  preview: PIXI.Container;

  constructor({
    instancesSelection,
    getCoordinatesToRender,
    project,
    globalObjectsContainer,
    objectsContainer,
    getTileMapTileSelection,
    getRendererOfInstance,
    viewPosition,
  }: Props) {
    this.project = project;
    this.globalObjectsContainer = globalObjectsContainer;
    this.objectsContainer = objectsContainer;
    this.instancesSelection = instancesSelection;
    this.getCoordinatesToRender = getCoordinatesToRender;
    this.getTileMapTileSelection = getTileMapTileSelection;
    this.getRendererOfInstance = getRendererOfInstance;
    this.viewPosition = viewPosition;
    this.preview = new PIXI.Container();
    this.cache = new Map();
    this.sceneToTileMapTransformation = new AffineTransformation();
    this.tileMapToSceneTransformation = new AffineTransformation();
  }

  getPixiObject(): PIXI.Container {
    return this.preview;
  }

  _getTextureInAtlas({
    tileSet,
    x,
    y,
  }: {
    tileSet: TileSet;
    x: number;
    y: number;
  }): PIXI.Texture | null | undefined {
    const { atlasImage, tileSize } = tileSet;
    if (!atlasImage) return;
    const cacheKey = `${atlasImage}-${tileSize}-${x}-${y}`;
    const cachedTexture = this.cache.get(cacheKey);
    if (cachedTexture) return cachedTexture;

    const atlasTexture = PixiResourcesLoader.getPIXITexture(
      this.project,
      atlasImage
    );

    const rect = new PIXI.Rectangle(
      x * tileSize,
      y * tileSize,
      tileSize,
      tileSize
    );

    try {
      const texture = new PIXI.Texture({
        source: atlasTexture.source,
        frame: rect,
      });
      this.cache.set(cacheKey, texture);
      return texture;
    } catch (error) {
      console.error(`Tile could not be extracted from atlas texture:`, error);
      return PixiResourcesLoader.getInvalidPIXITexture();
    }
  }

  _getTilingSpriteForRectangle({
    bottomRightCorner,
    topLeftCorner,
    texture,
    scaleX,
    scaleY,
    flipHorizontally,
    flipVertically,
    tileSize,
    angle,
  }: {
    bottomRightCorner: {
      x: number;
      y: number;
    };
    topLeftCorner: {
      x: number;
      y: number;
    };
    scaleX: number;
    scaleY: number;
    tileSize: number;
    flipHorizontally: boolean;
    flipVertically: boolean;
    angle: number;
    texture: PIXI.Texture;
  }): PIXI.TilingSprite {
    const sprite = new PIXI.TilingSprite({ texture });
    const workingPoint: [number, number] = [0, 0];

    sprite.tileScale.x =
      (flipHorizontally ? -1 : +1) * this.viewPosition.toCanvasScale(scaleX);
    sprite.tileScale.y =
      (flipVertically ? -1 : +1) * this.viewPosition.toCanvasScale(scaleY);

    this.tileMapToSceneTransformation.transform(
      [topLeftCorner.x * tileSize, topLeftCorner.y * tileSize],
      workingPoint
    );
    const tileSizeInCanvas = this.viewPosition.toCanvasScale(tileSize);

    sprite.x = this.viewPosition.toCanvasScale(workingPoint[0]);
    sprite.y = this.viewPosition.toCanvasScale(workingPoint[1]);
    sprite.width =
      (bottomRightCorner.x - topLeftCorner.x + 1) * tileSizeInCanvas * scaleX;
    sprite.height =
      (bottomRightCorner.y - topLeftCorner.y + 1) * tileSizeInCanvas * scaleY;

    sprite.angle = angle;

    return sprite;
  }

  _getPreviewSprites({
    instance,
    tileSet,
    isBadlyConfigured,
    tileMapTileSelection,
  }: {
    instance: gdInitialInstance;
    tileSet: TileSet;
    isBadlyConfigured: boolean;
    tileMapTileSelection: TileMapTileSelection;
  }): PIXI.Container | null | undefined {
    const renderedInstance = this.getRendererOfInstance(instance);
    if (!isEditableTileMapRenderedInstance(renderedInstance)) {
      console.error(
        `Instance of ${instance.getObjectName()} seems to not be a RenderedSimpleTileMapInstance (method getEditableTileMap does not exist).`
      );
      return null;
    }

    const scales = updateSceneToTileMapTransformation(
      instance,
      renderedInstance,
      this.sceneToTileMapTransformation,
      this.tileMapToSceneTransformation
    );
    if (!scales) return null;
    const { scaleX, scaleY } = scales;
    const coordinates = this.getCoordinatesToRender();
    if (coordinates.length === 0) return null;
    const { tileSize } = tileSet;

    const tilesCoordinatesInTileMapGrid =
      getTilesGridCoordinatesFromPointerSceneCoordinates({
        tileMapTileSelection,
        coordinates,
        tileSize,
        sceneToTileMapTransformation: this.sceneToTileMapTransformation,
      });
    if (tilesCoordinatesInTileMapGrid.length === 0) {
      console.warn("Could't get coordinates to render in tile map grid.");
      return null;
    }
    const container = new PIXI.Container();
    const paintingSelection = getTileMapPaintingSelection(tileMapTileSelection);
    tilesCoordinatesInTileMapGrid.forEach((tilesCoordinates) => {
      const { bottomRightCorner, topLeftCorner, tileCoordinates } =
        tilesCoordinates;
      let texture: PIXI.Texture | null | undefined;
      if (isBadlyConfigured) {
        texture = PixiResourcesLoader.getInvalidPIXITexture();
      } else {
        if (paintingSelection && tileCoordinates) {
          texture = this._getTextureInAtlas({
            tileSet,
            ...tileCoordinates,
          });
        } else if (tileMapTileSelection.kind === 'erase') {
          if (!this._eraseTexture) {
            this._eraseTexture = createPixiTextureFromUrl(
              'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAARSURBVHgBY7h58+Z/BhgAcQA/VAcVLiw46wAAAABJRU5ErkJggg==',
              { scaleMode: 'nearest' }
            );
          }
          texture = this._eraseTexture;
        }
      }
      if (!texture) return;
      const sprite = this._getTilingSpriteForRectangle({
        bottomRightCorner,
        topLeftCorner,
        texture,
        scaleX,
        scaleY,
        flipHorizontally: paintingSelection
          ? paintingSelection.flipHorizontally
          : false,
        flipVertically: paintingSelection
          ? paintingSelection.flipVertically
          : false,
        tileSize,
        angle: instance.getAngle(),
      });
      container.addChild(sprite);
    });

    return container;
  }

  render() {
    for (const child of this.preview.removeChildren(0)) {
      if (!child.destroyed) {
        child.destroy({
          children: true,
          texture: false,
          textureSource: false,
        });
      }
    }
    const tileMapTileSelection = this.getTileMapTileSelection();
    if (!tileMapTileSelection) {
      return;
    }
    const selection = this.instancesSelection.getSelectedInstances();
    if (selection.length !== 1) return;
    const instance = selection[0];
    const associatedObjectName = instance.getObjectName();
    const object = getObjectByName(
      this.globalObjectsContainer,
      this.objectsContainer,
      associatedObjectName
    );
    if (!object || object.getType() !== 'TileMap::SimpleTileMap') return;
    const tileSet = getTileSet(object);
    const isBadlyConfigured = isTileSetBadlyConfigured(tileSet);
    const paintingSelection = getTileMapPaintingSelection(tileMapTileSelection);

    if (
      isBadlyConfigured ||
      paintingSelection ||
      tileMapTileSelection.kind === 'erase'
    ) {
      const container = this._getPreviewSprites({
        instance,
        tileSet,
        tileMapTileSelection,
        isBadlyConfigured,
      });
      if (container) this.preview.addChild(container);
    }

    const canvasCoordinates = this.viewPosition.toCanvasCoordinates(0, 0);
    this.preview.position.x = canvasCoordinates[0];
    this.preview.position.y = canvasCoordinates[1];
  }

  delete() {
    if (!this.preview.destroyed) {
      this.preview.destroy({
        children: true,
        texture: false,
        textureSource: false,
      });
    }
    this.cache.forEach((texture) => {
      if (
        !texture.destroyed &&
        texture !== PixiResourcesLoader.getInvalidPIXITexture()
      ) {
        texture.destroy(false);
      }
    });
    this.cache.clear();
    if (this._eraseTexture) {
      if (!this._eraseTexture.destroyed) {
        this._eraseTexture.destroy(true);
      }
      this._eraseTexture = null;
    }
  }
}

export default TileMapPaintingPreview;
