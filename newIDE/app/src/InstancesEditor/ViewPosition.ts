import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import Rectangle from '../Utils/Rectangle';
import { type InstancesEditorSettings } from './InstancesEditorSettings';
import RenderedInstance from '../ObjectsRendering/Renderers/RenderedInstance';

type Props = {
  initialViewX: number;
  initialViewY: number;
  width: number;
  height: number;
  instancesEditorSettings: InstancesEditorSettings;
};

export default class ViewPosition {
  viewX: number = 0;
  viewY: number = 0;
  _width: number = 0;
  _height: number = 0;
  instancesEditorSettings: InstancesEditorSettings;
  _pixiContainer: PIXI.Container = new PIXI.Container();

  constructor({
    initialViewX,
    initialViewY,
    width,
    height,
    instancesEditorSettings,
  }: Props) {
    this.viewX = initialViewX;
    this.viewY = initialViewY;
    this.instancesEditorSettings = instancesEditorSettings;
    this.resize(width, height);
  }

  setInstancesEditorSettings(instancesEditorSettings: InstancesEditorSettings) {
    this.instancesEditorSettings = instancesEditorSettings;
  }

  resize(width: number, height: number) {
    this._width = width;
    this._height = height;
  }

  getWidth(): number {
    return this._width;
  }

  getHeight(): number {
    return this._height;
  }

  containsPoint(x: number, y: number): boolean {
    const canvasPoint = this.toCanvasCoordinates(x, y);
    return (
      0 <= canvasPoint[0] &&
      canvasPoint[0] <= this._width &&
      0 <= canvasPoint[1] &&
      canvasPoint[1] <= this._height
    );
  }

  /**
   * Convert a point from the canvas coordinates (for example, the mouse position) to the
   * "world" coordinates.
   */
  toSceneCoordinates = (x: number, y: number): [number, number] => {
    x -= this._width / 2;
    y -= this._height / 2;
    x /= Math.abs(this.instancesEditorSettings.zoomFactor);
    y /= Math.abs(this.instancesEditorSettings.zoomFactor);

    var viewRotation = 0;
    var tmp = x;
    x =
      Math.cos((viewRotation / 180) * Math.PI) * x -
      Math.sin((viewRotation / 180) * Math.PI) * y;
    y =
      Math.sin((viewRotation / 180) * Math.PI) * tmp +
      Math.cos((viewRotation / 180) * Math.PI) * y;

    return [x + this.viewX, y + this.viewY];
  };

  /**
   * Convert a length from canvas referential to scene referential.
   */
  toSceneScale = (a: number): number =>
    this.instancesEditorSettings.zoomFactor === 0
      ? a
      : a / Math.abs(this.instancesEditorSettings.zoomFactor);
  /**
   * Convert a length from scene referential to canvas referential.
   */
  toCanvasScale = (a: number): number =>
    a * Math.abs(this.instancesEditorSettings.zoomFactor);

  /**
   * Convert a point from the "world" coordinates (for example, an object position) to the
   * canvas coordinates.
   */
  toCanvasCoordinates = (x: number, y: number): [number, number] => {
    x -= this.viewX;
    y -= this.viewY;

    var viewRotation = -0;
    var tmp = x;
    x =
      Math.cos((viewRotation / 180) * Math.PI) * x -
      Math.sin((viewRotation / 180) * Math.PI) * y;
    y =
      Math.sin((viewRotation / 180) * Math.PI) * tmp +
      Math.cos((viewRotation / 180) * Math.PI) * y;

    x *= Math.abs(this.instancesEditorSettings.zoomFactor);
    y *= Math.abs(this.instancesEditorSettings.zoomFactor);

    return [x + this._width / 2, y + this._height / 2];
  };

  scrollBy(x: number, y: number) {
    this.viewX += x;
    this.viewY += y;
  }

  scrollTo(x: number, y: number) {
    this.viewX = x;
    this.viewY = y;
  }

  /**
   * Moves view to the rectangle center and returns the ideal zoom
   * factor to fit to the rectangle.
   */
  fitToRectangle(rectangle: Rectangle): number {
    this.viewX = rectangle.centerX();
    this.viewY = rectangle.centerY();
    const idealZoomOnX = this._width / rectangle.width();
    const idealZoomOnY = this._height / rectangle.height();

    return Math.min(idealZoomOnX, idealZoomOnY) * 0.95; // Add margin so that the object doesn't feel cut
  }

  getViewX(): number {
    return this.viewX;
  }

  getViewY(): number {
    return this.viewY;
  }

  applyTransformationToPixi(container: PIXI.Container) {
    container.position.x =
      -this.viewX * this.instancesEditorSettings.zoomFactor;
    container.position.y =
      -this.viewY * this.instancesEditorSettings.zoomFactor;
    container.position.x += this._width / 2;
    container.position.y += this._height / 2;
    container.scale.x = this.instancesEditorSettings.zoomFactor;
    container.scale.y = this.instancesEditorSettings.zoomFactor;
  }

  applyTransformationTo3D(
    view3D: PIXI3D.View3D,
    camera3D: PIXI3D.Camera3D,
    fov: number,
    planeMesh3D?: PIXI3D.Mesh3D | null
  ) {
    const safeWidth = Math.max(1, this._width);
    const safeHeight = Math.max(1, this._height);
    view3D.setSize(safeWidth, safeHeight);

    const clampedFov = Number.isFinite(fov)
      ? Math.min(179.9, Math.max(0.1, fov))
      : 45;
    camera3D.fov = clampedFov;

    const rawZoomFactor = this.instancesEditorSettings.zoomFactor;
    const zoomFactor = Number.isFinite(rawZoomFactor)
      ? Math.max(1e-6, rawZoomFactor)
      : 1;

    // Set the camera so that it displays the whole 2D scene at z=0.
    const cameraFovInRadians = RenderedInstance.toRad(clampedFov);
    const cameraZPosition =
      (0.5 * safeHeight) / zoomFactor / Math.tan(0.5 * cameraFovInRadians);
    camera3D.position.set(this.viewX, -this.viewY, cameraZPosition);
    const near = Math.min(3, Math.max(1e-4, cameraZPosition * 0.1));
    camera3D.near = near;
    camera3D.far = Math.max(near + 1, cameraZPosition + 2000);

    if (planeMesh3D) {
      planeMesh3D.scale.set(safeWidth / zoomFactor, safeHeight / zoomFactor, 1);
      planeMesh3D.position.set(this.viewX, this.viewY, 0);
      planeMesh3D.rotation.set(0, 0, 0);
    }
  }
}
