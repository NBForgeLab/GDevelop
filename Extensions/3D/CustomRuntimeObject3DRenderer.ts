namespace gdjs {
  export interface PixiImageManager {
    _pixi3DAnimationFrameTextureManager: Pixi3DAnimationFrameTextureManager;
  }
  /**
   * The renderer for a {@link gdjs.CustomRuntimeObject3D} using `@pixi/3d`.
   * @category Renderers > Custom Object 3D
   */
  export class CustomRuntimeObject3DRenderer
    implements gdjs.RuntimeInstanceContainerRenderer
  {
    _object: gdjs.CustomRuntimeObject3D;
    _instanceContainer: gdjs.CustomRuntimeObjectInstanceContainer;
    _isContainerDirty: boolean = true;
    _container3D: PIXI3D.Container3D;
    private _basis: Basis | null = null;
    private static matrix4: PIXI3D.Matrix4 | null = null;
    private static tempPosition: PIXI3D.Vector3 | null = null;

    constructor(
      object: gdjs.CustomRuntimeObject3D,
      instanceContainer: gdjs.CustomRuntimeObjectInstanceContainer,
      parent: gdjs.RuntimeInstanceContainer
    ) {
      this._object = object;
      this._instanceContainer = instanceContainer;

      this._container3D = new PIXI3D.Container3D();
      (
        this._container3D as Container3DWithRuntimeObject
      ).gdjsRuntimeObject = object;

      const layer = parent.getLayer('');
      if (layer) {
        layer.getRenderer().add3DRendererObject(this._container3D);
      }
    }

    get3DRendererObject(): PIXI3D.Container3D {
      return this._container3D;
    }

    getRendererObject() {
      return null;
    }

    reinitialize(
      object: gdjs.CustomRuntimeObject3D,
      parent: gdjs.RuntimeInstanceContainer
    ) {
      this._object = object;
      this._isContainerDirty = true;
      this._container3D.removeChildren();
    }

    _updateContainer3D() {
      const container3D = this.get3DRendererObject();

      const scaleX = this._object.getScaleX();
      const scaleY = this._object.getScaleY();
      const scaleZ = this._object.getScaleZ();
      const pivotX = this._object.getUnscaledCenterX() * scaleX;
      const pivotY = this._object.getUnscaledCenterY() * scaleY;
      const pivotZ = this._object.getUnscaledCenterZ() * scaleZ;

      const rx = gdjs.toRad(this._object.getRotationX());
      const ry = gdjs.toRad(this._object.getRotationY());
      const rz = gdjs.toRad(this._object.angle);
      gdjs.Pixi3DTools.setNodeRotationZYX(container3D, rx, ry, rz);

      if (!gdjs.CustomRuntimeObject3DRenderer.tempPosition) {
        gdjs.CustomRuntimeObject3DRenderer.tempPosition = new PIXI3D.Vector3();
      }
      const pos = gdjs.CustomRuntimeObject3DRenderer.tempPosition;
      pos
        .set(
          this._object.isFlippedX() ? pivotX : -pivotX,
          this._object.isFlippedY() ? pivotY : -pivotY,
          this._object.isFlippedZ() ? pivotZ : -pivotZ
        )
        .applyQuaternion(container3D.quaternion);
      pos.x += this._object.getX() + pivotX;
      pos.y += this._object.getY() + pivotY;
      pos.z += this._object.getZ() + pivotZ;
      container3D.position.copyFrom(pos);

      container3D.scale.set(
        this._object.isFlippedX() ? -scaleX : scaleX,
        this._object.isFlippedY() ? -scaleY : scaleY,
        this._object.isFlippedZ() ? -scaleZ : scaleZ
      );

      container3D.visible = !this._object.hidden;

      this._isContainerDirty = false;
    }

    /**
     * Call this to make sure the object is ready to be rendered.
     */
    ensureUpToDate() {
      if (this._isContainerDirty) {
        this._updateContainer3D();
      }
    }

    update(): void {
      this._isContainerDirty = true;
    }

    updateX(): void {
      this._isContainerDirty = true;
    }

    updateY(): void {
      this._isContainerDirty = true;
    }

    updateAngle(): void {
      this._isContainerDirty = true;
      if (this._basis) {
        this._basis.isDirty = true;
      }
    }

    updatePosition() {
      this._isContainerDirty = true;
    }

    updateRotation() {
      this._isContainerDirty = true;
      if (this._basis) {
        this._basis.isDirty = true;
      }
    }

    updateSize() {
      this._isContainerDirty = true;
    }

    updateVisibility(): void {
      this._container3D.visible = !this._object.hidden;
    }

    updateOpacity(): void {
      // Opacity is not handled by 3D custom objects.
    }

    setLayerIndex(_layer: gdjs.RuntimeLayer, _index: float): void {
      // Layers are not handled for 3D custom objects.
    }

    getForwardX(): float {
      return this.getBasis().forwardX;
    }

    getForwardY(): float {
      return this.getBasis().forwardY;
    }

    getForwardZ(): float {
      return this.getBasis().forwardZ;
    }

    getUpX(): float {
      return this.getBasis().upX;
    }

    getUpY(): float {
      return this.getBasis().upY;
    }

    getUpZ(): float {
      return this.getBasis().upZ;
    }

    getRightX(): float {
      return this.getBasis().rightX;
    }

    getRightY(): float {
      return this.getBasis().rightY;
    }

    getRightZ(): float {
      return this.getBasis().rightZ;
    }

    private getBasis(): Basis {
      if (!this._basis) {
        this._basis = new Basis();
      }
      if (!this._basis.isDirty) {
        return this._basis;
      }

      if (!gdjs.CustomRuntimeObject3DRenderer.matrix4) {
        gdjs.CustomRuntimeObject3DRenderer.matrix4 = new PIXI3D.Matrix4();
      }
      const matrix4 = gdjs.CustomRuntimeObject3DRenderer.matrix4;
      const rotationMatrix = gdjs.Pixi3DTools.makeRotationMatrixFromEulerZYX(
        gdjs.toRad(this._object.getRotationX()),
        gdjs.toRad(this._object.getRotationY()),
        gdjs.toRad(this._object.angle),
        matrix4
      );
      const elements = rotationMatrix.elements;

      this._basis.forwardX = elements[0];
      this._basis.forwardY = elements[1];
      this._basis.forwardZ = elements[2];

      this._basis.rightX = -elements[4];
      this._basis.rightY = -elements[5];
      this._basis.rightZ = -elements[6];

      this._basis.upX = elements[8];
      this._basis.upY = elements[9];
      this._basis.upZ = elements[10];

      this._basis.isDirty = false;
      return this._basis;
    }

    static getAnimationFrameTextureManager(
      imageManager: gdjs.PixiImageManager
    ): Pixi3DAnimationFrameTextureManager {
      if (!imageManager._pixi3DAnimationFrameTextureManager) {
        imageManager._pixi3DAnimationFrameTextureManager =
          new Pixi3DAnimationFrameTextureManager(imageManager);
      }
      return imageManager._pixi3DAnimationFrameTextureManager;
    }
  }

  class Pixi3DAnimationFrameTextureManager
    implements gdjs.AnimationFrameTextureManager<PIXI3D.BaseMaterial3D>
  {
    private _imageManager: gdjs.PixiImageManager;

    constructor(imageManager: gdjs.PixiImageManager) {
      this._imageManager = imageManager;
    }

    getAnimationFrameTexture(imageName: string) {
      return this._imageManager.getMaterial3D(imageName, {
        useTransparentTexture: true,
        forceBasicMaterial: true,
        vertexColors: false,
      });
    }

    getAnimationFrameWidth(material: PIXI3D.BaseMaterial3D) {
      const map = material.textures.baseColor;
      return map ? map.width : 0;
    }

    getAnimationFrameHeight(material: PIXI3D.BaseMaterial3D) {
      const map = material.textures.baseColor;
      return map ? map.height : 0;
    }
  }

  class Basis {
    isDirty = true;
    forwardX: float = 0;
    forwardY: float = 0;
    forwardZ: float = 0;
    upX: float = 0;
    upY: float = 0;
    upZ: float = 0;
    rightX: float = 0;
    rightY: float = 0;
    rightZ: float = 0;
  }
}
