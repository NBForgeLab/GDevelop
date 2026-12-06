import RenderedInstance from './RenderedInstance';
import PixiResourcesLoader from '../../ObjectsRendering/PixiResourcesLoader';
import ResourcesLoader from '../../ResourcesLoader';
import * as PIXI from 'pixi.js';
const gd: libGDevelop = global.gd;

/**
 * Renderer for gd.TiledSpriteObject
 */
export default class RenderedTiledSpriteInstance extends RenderedInstance<
  PIXI.TilingSprite,
  gdObjectConfiguration
> {
  _texture: string;

  constructor(
    project: gdProject,
    instance: gdInitialInstance,
    associatedObjectConfiguration: gdObjectConfiguration,
    pixiContainer: PIXI.Container,
    pixiResourcesLoader: typeof PixiResourcesLoader
  ) {
    super(
      project,
      instance,
      associatedObjectConfiguration,
      pixiContainer,
      pixiResourcesLoader
    );

    //Setup the PIXI object:
    const tiledSprite = gd.asTiledSpriteConfiguration(
      associatedObjectConfiguration
    );
    this._texture = tiledSprite.getTexture();
    this._pixiObject = new PIXI.TilingSprite({
      texture: PixiResourcesLoader.getPIXITexture(
        project,
        tiledSprite.getTexture()
      ),
      width: tiledSprite.getWidth(),
      height: tiledSprite.getHeight(),
    });
    this._pixiObject.anchor.x = 0.5;
    this._pixiObject.anchor.y = 0.5;
    this._pixiContainer.addChild(this._pixiObject);
  }

  onRemovedFromScene(): void {
    super.onRemovedFromScene();
    // Keep textures because they are shared by all sprites.
    if (this._pixiObject) this._pixiObject.destroy(false);
  }

  /**
   * Return a URL for thumbnail of the specified object.
   */
  static getThumbnail(
    project: gdProject,
    resourcesLoader: typeof ResourcesLoader,
    objectConfiguration: gdObjectConfiguration
  ): string {
    const tiledSprite = gd.asTiledSpriteConfiguration(objectConfiguration);

    return ResourcesLoader.getResourceFullUrl(
      project,
      tiledSprite.getTexture(),
      {}
    );
  }

  update() {
    if (!this._pixiObject) return;
    const tiledSprite = gd.asTiledSpriteConfiguration(
      this._associatedObjectConfiguration
    );
    if (this._instance.hasCustomSize()) {
      this._pixiObject.width = this.getCustomWidth();
      this._pixiObject.height = this.getCustomHeight();
    } else {
      this._pixiObject.width = tiledSprite.getWidth();
      this._pixiObject.height = tiledSprite.getHeight();
    }

    // Extra safety check.
    const currentTexture = this._pixiObject.texture;
    const isCurrentTextureDestroyed =
      !currentTexture ||
      !currentTexture.orig ||
      !currentTexture.source ||
      currentTexture.source.destroyed;
    if (isCurrentTextureDestroyed) {
      console.warn(
        'Current texture for a RenderedSpriteInstance is destroyed. This should never happen - verify how resources are (re)loaded.'
      );
    }

    if (
      this._texture !== tiledSprite.getTexture() ||
      isCurrentTextureDestroyed
    ) {
      this._texture = tiledSprite.getTexture();
      this._pixiObject.texture = PixiResourcesLoader.getPIXITexture(
        this._project,
        tiledSprite.getTexture()
      );
    }

    this._pixiObject.x = this._instance.getX() + this._pixiObject.width / 2;
    this._pixiObject.y = this._instance.getY() + this._pixiObject.height / 2;
    this._pixiObject.rotation = RenderedInstance.toRad(
      this._instance.getAngle()
    );

    // Do not hide completely an object so it can still be manipulated
    const alphaForDisplay = Math.max(this._instance.getOpacity() / 255, 0.5);
    this._pixiObject.alpha = alphaForDisplay;
  }

  getDefaultWidth(): number {
    const tiledSprite = gd.asTiledSpriteConfiguration(
      this._associatedObjectConfiguration
    );
    return tiledSprite.getWidth();
  }

  getDefaultHeight(): number {
    const tiledSprite = gd.asTiledSpriteConfiguration(
      this._associatedObjectConfiguration
    );
    return tiledSprite.getHeight();
  }
}
