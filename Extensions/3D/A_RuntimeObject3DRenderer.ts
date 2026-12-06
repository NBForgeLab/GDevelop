namespace gdjs {
  export interface Container3DWithRuntimeObject extends PIXI3D.Container3D {
    gdjsRuntimeObject?: gdjs.RuntimeObject;
  }

  /** @category Renderers */
  export abstract class RuntimeObject3DRenderer {
    protected _object: gdjs.RuntimeObject3D;
    private _container3D: PIXI3D.Container3D;
    private _basis: Basis | null = null;
    private static matrix4: PIXI3D.Matrix4 | null = null;

    constructor(
      runtimeObject: gdjs.RuntimeObject3D,
      instanceContainer: gdjs.RuntimeInstanceContainer,
      container3D: PIXI3D.Container3D
    ) {
      this._object = runtimeObject;
      this._container3D = container3D;
      (this._container3D as Container3DWithRuntimeObject).gdjsRuntimeObject =
        runtimeObject;

      instanceContainer
        .getLayer('')
        .getRenderer()
        .add3DRendererObject(this._container3D);
    }

    get3DRendererObject(): PIXI3D.Container3D {
      return this._container3D;
    }

    updatePosition() {
      this._container3D.position.set(
        this._object.getX() + this._object.getWidth() / 2,
        this._object.getY() + this._object.getHeight() / 2,
        this._object.getZ() + this._object.getDepth() / 2
      );
    }

    updateRotation() {
      gdjs.Pixi3DTools.setNodeRotationZYX(
        this._container3D,
        gdjs.toRad(this._object.getRotationX()),
        gdjs.toRad(this._object.getRotationY()),
        gdjs.toRad(this._object.angle)
      );
      this.invalidateRotation();
    }

    updateSize() {
      const object = this._object;
      this._container3D.scale.set(
        object.isFlippedX() ? -object.getWidth() : object.getWidth(),
        object.isFlippedY() ? -object.getHeight() : object.getHeight(),
        object.isFlippedZ() ? -object.getDepth() : object.getDepth()
      );
      this.updatePosition();
    }

    updateVisibility() {
      this._container3D.visible = !this._object.isHidden();
    }

    invalidateRotation(): void {
      if (this._basis) {
        this._basis.isDirty = true;
      }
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

      if (!gdjs.RuntimeObject3DRenderer.matrix4) {
        gdjs.RuntimeObject3DRenderer.matrix4 = new PIXI3D.Matrix4();
      }
      const matrix4 = gdjs.RuntimeObject3DRenderer.matrix4;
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
