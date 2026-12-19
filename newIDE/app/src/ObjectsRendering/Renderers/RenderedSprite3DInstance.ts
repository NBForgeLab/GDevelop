import Rendered3DInstance from './Rendered3DInstance';
import PixiResourcesLoader from '../PixiResourcesLoader';
import ResourcesLoader from '../../ResourcesLoader';
import { setNodeRotationZYX } from '../Pixi3DMath';
import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';

const gd: libGDevelop = global.gd;

let transparentMaterial: PIXI3D.FlatMaterial | null = null;
const getTransparentMaterial = () => {
  if (!transparentMaterial || transparentMaterial.destroyed)
    transparentMaterial = new PIXI3D.FlatMaterial({
      alphaMode: 'mask',
      alpha: 0,
      alphaCutoff: 1,
    });

  return transparentMaterial;
};

/**
 * Renderer for gd.SpriteObject
 */
export default class RenderedSprite3DInstance extends Rendered3DInstance<
  PIXI.Graphics,
  PIXI3D.Mesh3D
> {
  _renderedAnimation: number;
  _renderedDirection: number;
  _centerX: number;
  _centerY: number;
  _originX: number;
  _originY: number;
  _sprite: gdSprite | null | undefined = null;
  _shouldNotRotate: boolean = false;
  _textureWidth = 32;
  _textureHeight = 32;
  private geometryReady: Promise<void> = Promise.resolve();
  private _lastPixiBoundsKey = '';

  constructor(
    project: gdProject,
    instance: gdInitialInstance,
    associatedObjectConfiguration: gdObjectConfiguration,
    pixiContainer: PIXI.Container,
    container3D: PIXI3D.Container3D | null,
    pixiResourcesLoader: typeof PixiResourcesLoader
  ) {
    super(
      project,
      instance,
      associatedObjectConfiguration,
      pixiContainer,
      container3D,
      pixiResourcesLoader
    );

    this._renderedAnimation = 0;
    this._renderedDirection = 0;
    this._centerX = 0;
    this._centerY = 0;
    this._originX = 0;
    this._originY = 0;

    this._pixiObject = new PIXI.Graphics();
    this._pixiContainer.addChild(this._pixiObject);

    // CW winding inside -Y scaled container3D keeps world triangles CCW.
    const geometry = new PIXI3D.Geometry3D({
      positions: new Float32Array([
        -0.5, 0.5, 0, 0.5, 0.5, 0, 0.5, -0.5, 0, -0.5, -0.5, 0,
      ]),
      normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
      uvs: new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]),
      indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
    });

    const object3D = new PIXI3D.Mesh3D({
      geometry,
      material: getTransparentMaterial(),
    });
    if (this._container3D) {
      this._container3D.addChild(object3D);
    }
    this._object3D = object3D;

    this.updateTextureAndSprite();
  }

  onRemovedFromScene(): void {
    super.onRemovedFromScene();
    // Keep shared materials and textures; only destroy per-instance geometry and graphics.
    if (this._object3D) {
      this._object3D.destroy({ geometry: true, material: false });
      this._object3D = null;
    }
    if (this._pixiObject) {
      this._pixiObject.destroy();
      this._pixiObject = null;
    }
  }

  /**
   * Return a URL for thumbnail of the specified object.
   */
  static getThumbnail(
    project: gdProject,
    resourcesLoader: typeof ResourcesLoader,
    objectConfiguration: gdObjectConfiguration
  ): string {
    const customObjectConfiguration =
      gd.asCustomObjectConfiguration(objectConfiguration);
    const animations = customObjectConfiguration.getAnimations();

    if (
      animations.getAnimationsCount() > 0 &&
      animations.getAnimation(0).getDirectionsCount() > 0 &&
      animations.getAnimation(0).getDirection(0).getSpritesCount() > 0
    ) {
      const imageName = animations
        .getAnimation(0)
        .getDirection(0)
        .getSprite(0)
        .getImageName();
      return resourcesLoader.getResourceFullUrl(project, imageName, {});
    }

    return 'res/unknown32.png';
  }

  update3DObject(): void {
    const object3D = this._object3D;
    if (!object3D) {
      return;
    }

    const width = this.getWidth();
    const height = this.getHeight();
    const pivotX = this._centerX - this._textureWidth / 2;
    const pivotY = this._centerY - this._textureHeight / 2;
    const originX = this._originX - this._textureWidth / 2;
    const originY = this._originY - this._textureHeight / 2;

    setNodeRotationZYX(
      object3D,
      Rendered3DInstance.toRad(this._instance.getRotationX()),
      Rendered3DInstance.toRad(this._instance.getRotationY()),
      Rendered3DInstance.toRad(this._instance.getAngle())
    );

    const tempPos = new PIXI3D.Vector3(-pivotX, -pivotY, 0);
    tempPos.applyQuaternion(object3D.quaternion);
    tempPos.x += pivotX - originX;
    tempPos.y += pivotY - originY;
    tempPos.x *= width / this._textureWidth;
    tempPos.y *= height / this._textureHeight;
    tempPos.x += this._instance.getX();
    tempPos.y += this._instance.getY();
    tempPos.z += this._instance.getZ();
    object3D.position.copyFrom(tempPos);

    const scaleX = width * (this._instance.isFlippedX() ? -1 : 1);
    const scaleY = height * (this._instance.isFlippedY() ? -1 : 1);
    const scaleZ = 1 * (this._instance.isFlippedZ() ? -1 : 1);

    object3D.scale.set(scaleX, scaleY, scaleZ);
  }

  updateSprite(): boolean {
    this._sprite = null;
    this._shouldNotRotate = false;

    const customObjectConfiguration = gd.asCustomObjectConfiguration(
      this._associatedObjectConfiguration
    );
    const animations = customObjectConfiguration.getAnimations();
    if (animations.hasNoAnimations()) return false;

    this._renderedAnimation = this._instance.getRawDoubleProperty('animation');
    if (this._renderedAnimation >= animations.getAnimationsCount())
      this._renderedAnimation = 0;

    const animation = animations.getAnimation(this._renderedAnimation);
    if (animation.hasNoDirections()) return false;

    this._renderedDirection = 0;
    if (animation.useMultipleDirections()) {
      let normalizedAngle = Math.floor(this._instance.getAngle()) % 360;
      if (normalizedAngle < 0) normalizedAngle += 360;

      this._renderedDirection = Math.round(normalizedAngle / 45) % 8;
    }

    if (this._renderedDirection >= animation.getDirectionsCount())
      this._renderedDirection = 0;

    const direction = animation.getDirection(this._renderedDirection);

    if (direction.getSpritesCount() === 0) return false;

    this._shouldNotRotate = animation.useMultipleDirections();
    this._sprite = direction.getSprite(0);
    return true;
  }

  waitForGeometry(): Promise<void> {
    return this.geometryReady;
  }

  updateTextureAndSprite(): Promise<void> {
    this.updateSprite();
    const sprite = this._sprite;
    const imageName = sprite ? sprite.getImageName() : '';
    const originX = sprite ? sprite.getOrigin().getX() : 0;
    const originY = sprite ? sprite.getOrigin().getY() : 0;
    const center =
      sprite && !sprite.isDefaultCenterPoint() ? sprite.getCenter() : null;
    const centerX = center?.getX();
    const centerY = center?.getY();

    // The material loader waits for the image. Measure the actual plane texture,
    // never the temporary texture shown while the resource is loading.
    const ready = this._pixiResourcesLoader
      .get3DMaterial(this._project, imageName, {
        useTransparentTexture: true,
        forceBasicMaterial: true,
      })
      .then((material) => {
        if (this._wasDestroyed || this.geometryReady !== ready) return;
        const texture = material.textures.baseColor;
        if (!texture)
          throw new Error(`Missing texture for 3D sprite "${imageName}".`);
        this._textureWidth = texture.width;
        this._textureHeight = texture.height;
        this._originX = originX;
        this._originY = originY;
        this._centerX = centerX ?? texture.width / 2;
        this._centerY = centerY ?? texture.height / 2;
        if (this._object3D) this._object3D.material = material;
        this.update3DObject();
      });
    this.geometryReady = ready;
    // Viewport updates are synchronous. Keep the rejection observable to queries.
    ready.catch((error) =>
      console.error('Unable to load 3D sprite', imageName, error)
    );
    return ready;
  }

  update(): void {
    if (this._wasDestroyed) return;
    const animation = this._instance.getRawDoubleProperty('animation');
    if (this._renderedAnimation !== animation) {
      this.updateTextureAndSprite();
    } else {
      this.update3DObject();
    }
    this.updatePixiObject();
  }

  updatePixiObject() {
    if (!this._pixiObject) return;
    const width = this.getDefaultWidth();
    const height = this.getDefaultHeight();

    const minX = -this._originX;
    const minY = -this._originY;
    const maxX = minX + width;
    const maxY = minY + height;
    const boundsKey = `${minX}|${minY}|${width}|${height}`;

    if (boundsKey !== this._lastPixiBoundsKey) {
      this._lastPixiBoundsKey = boundsKey;
      this._pixiObject.clear();
      this._pixiObject
        .moveTo(minX, minY)
        .lineTo(maxX, minY)
        .lineTo(maxX, maxY)
        .lineTo(minX, maxY)
        .closePath()
        .fill({ color: 0x999999, alpha: 0.2 })
        .stroke({ width: 1, color: 0xffd900, alpha: 0 });
    }

    this._pixiObject.pivot.x = this._centerX - this._originX;
    this._pixiObject.pivot.y = this._centerY - this._originY;
    this._pixiObject.rotation = this._shouldNotRotate
      ? 0
      : Rendered3DInstance.toRad(this._instance.getAngle());
    if (this._instance.hasCustomSize()) {
      this._pixiObject.scale.x = this.getCustomWidth() / width;
      this._pixiObject.scale.y = this.getCustomHeight() / height;
    } else {
      this._pixiObject.scale.x = 1;
      this._pixiObject.scale.y = 1;
    }
    this._pixiObject.position.x =
      this._instance.getX() +
      (this._centerX - this._originX) * Math.abs(this._pixiObject.scale.x);
    this._pixiObject.position.y =
      this._instance.getY() +
      (this._centerY - this._originY) * Math.abs(this._pixiObject.scale.y);
  }

  getOriginX(): number {
    if (!this._sprite || !this._pixiObject) return 0;

    return this._sprite.getOrigin().getX() * this._pixiObject.scale.x;
  }

  getOriginY(): number {
    if (!this._sprite || !this._pixiObject) return 0;

    return this._sprite.getOrigin().getY() * this._pixiObject.scale.y;
  }

  getDefaultWidth(): number {
    return this._textureWidth;
  }

  getDefaultHeight(): number {
    return this._textureHeight;
  }

  getDefaultDepth(): number {
    return 0;
  }

  getCenterX(): number {
    if (!this._sprite || !this._pixiObject) return 0;
    return this._centerX * this._pixiObject.scale.x;
  }

  getCenterY(): number {
    if (!this._sprite || !this._pixiObject) return 0;
    return this._centerY * this._pixiObject.scale.y;
  }
}
