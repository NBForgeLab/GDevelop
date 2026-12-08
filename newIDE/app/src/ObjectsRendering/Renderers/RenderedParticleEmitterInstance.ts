import RenderedInstance from './RenderedInstance';
import PixiResourcesLoader from '../../ObjectsRendering/PixiResourcesLoader';
import ResourcesLoader from '../../ResourcesLoader';
import * as PIXI from 'pixi.js';
import { rgbOrHexToHexNumber } from '../../Utils/ColorTransformer';
const gd: libGDevelop = global.gd;

/**
 * Renderer for an ParticleEmitter object.
 */
export default class RenderedParticleEmitterInstance extends RenderedInstance<
  PIXI.Graphics,
  gdObjectConfiguration
> {
  private _lastConeSprayAngle: number | null = null;
  private _lastColor1: number | null = null;
  private _lastColor2: number | null = null;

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

    this._pixiObject = new PIXI.Graphics();
    this._pixiObject.angle = this._instance.getAngle();
    this._pixiContainer.addChild(this._pixiObject);
    this.updateGraphics();
  }

  onRemovedFromScene(): void {
    super.onRemovedFromScene();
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
    return 'CppPlatform/Extensions/particleSystemicon.png';
  }

  update() {
    if (!this._pixiObject) return;
    this._pixiObject.position.x = this._instance.getX();
    this._pixiObject.position.y = this._instance.getY();
    this._pixiObject.angle = this._instance.getAngle();
    // Do not hide completely an object so it can still be manipulated
    const alphaForDisplay = Math.max(this._instance.getOpacity() / 255, 0.5);
    this._pixiObject.alpha = alphaForDisplay;

    this.updateGraphics();
  }

  /**
   * Render the preview of the particle emitter according to the setup of the object
   */
  updateGraphics() {
    if (!this._pixiObject) return;
    const particleEmitterConfiguration = gd.asParticleEmitterConfiguration(
      this._associatedObjectConfiguration
    );

    const sprayConeAngle = particleEmitterConfiguration.getConeSprayAngle();
    const color1 = rgbOrHexToHexNumber(
      particleEmitterConfiguration.getParticleColor1()
    );
    const color2 = rgbOrHexToHexNumber(
      particleEmitterConfiguration.getParticleColor2()
    );
    if (
      Object.is(this._lastConeSprayAngle, sprayConeAngle) &&
      Object.is(this._lastColor1, color1) &&
      Object.is(this._lastColor2, color2)
    ) {
      return;
    }
    this._lastConeSprayAngle = sprayConeAngle;
    this._lastColor1 = color1;
    this._lastColor2 = color2;

    this._pixiObject.clear();

    const halfConeRad = (sprayConeAngle / 2.0 / 180.0) * Math.PI;
    const length = 64;

    this._pixiObject
      .moveTo(0, 0)
      .lineTo(Math.cos(-halfConeRad) * length, Math.sin(-halfConeRad) * length)
      .moveTo(0, 0)
      .lineTo(Math.cos(halfConeRad) * length, Math.sin(halfConeRad) * length)
      .stroke({
        width: 3,
        color: color2,
        alpha: 1,
      });

    this._pixiObject.circle(0, 0, 8).fill({
      color: color1,
    });
  }

  getDefaultWidth(): number {
    return 128;
  }

  getDefaultHeight(): number {
    return 128;
  }

  getOriginX(): number {
    return 64;
  }

  getOriginY(): number {
    return 64;
  }
}
