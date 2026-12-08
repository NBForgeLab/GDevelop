namespace gdjs {
  type FloatPoint3D = [float, float, float];

  const epsilon = 1 / (1 << 16);

  type CrossfadeState = {
    from: PIXI3D.AnimationState;
    to: PIXI3D.AnimationState;
    elapsed: float;
    duration: float;
  };

  class Model3DRuntimeObject3DRenderer extends gdjs.RuntimeObject3DRenderer {
    private _model3DRuntimeObject: gdjs.Model3DRuntimeObject;
    /** Holds `(scaleX, -scaleY, scaleZ)` fitting the model into a 1x1x1 cube. */
    private _stretchedNode: PIXI3D.Container3D;
    /** Holds the model's base `(rotationX, rotationY, rotationZ)` and origin offset. */
    private _rotatedNode: PIXI3D.Container3D;
    private _model3D: PIXI3D.Model3D | null = null;
    private _originalModel: PIXI3D.Scene3DSource;
    private _ownedMaterials: PIXI3D.BaseMaterial3D[] = [];
    private _winding = new PIXI3D.Model3DWinding(PIXI3D, {
      // The runtime uses Pixi's WebGL shadow pass.
      shadowFrontFaceClockwise: true,
    });
    private _currentState: PIXI3D.AnimationState | null = null;
    private _crossfade: CrossfadeState | null = null;
    private _isAnimationPaused: boolean = false;
    private _animationNames: string[] = [];

    /**
     * The model origin evaluated according to the object configuration.
     * Coordinates are between 0 and 1.
     */
    private _modelOriginPoint: FloatPoint3D;

    constructor(
      runtimeObject: gdjs.Model3DRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      const originalModel = instanceContainer
        .getGame()
        .getModel3DManager()
        .getRequiredModel(runtimeObject._modelResourceName);

      const group = new PIXI3D.Container3D();
      super(runtimeObject, instanceContainer, group);

      this._stretchedNode = new PIXI3D.Container3D();
      this._rotatedNode = new PIXI3D.Container3D();
      this._stretchedNode.addChild(this._rotatedNode);
      group.addChild(this._stretchedNode);

      this._model3DRuntimeObject = runtimeObject;
      this._originalModel = originalModel;
      this._animationNames = Object.keys(originalModel.animations);
      this._modelOriginPoint = [0, 0, 0];

      this.updateSize();
      this.updatePosition();
      this.updateRotation();
    }

    private _disposeCurrentModel(): void {
      if (this._model3D) {
        this._model3D.removeFromParent();
        this._model3D.destroy({
          children: true,
          material: false,
          geometry: false,
        });
        this._model3D = null;
      }
      this._winding.destroy();
      for (const material of this._ownedMaterials) {
        material.destroy();
      }
      this._ownedMaterials = [];
      this._currentState = null;
      this._crossfade = null;
    }

    onDestroy(): void {
      this._disposeCurrentModel();
    }

    updateAnimation(timeDelta: float) {
      if (!this._model3D || !this._model3D.player) {
        return;
      }
      if (this._crossfade && !this._isAnimationPaused) {
        this._crossfade.elapsed += timeDelta;
        const t =
          this._crossfade.duration > 0
            ? Math.min(1, this._crossfade.elapsed / this._crossfade.duration)
            : 1;
        this._crossfade.from.weight = 1 - t;
        this._crossfade.to.weight = t;
        if (t >= 1) {
          this._crossfade.from.stop();
          this._crossfade.to.weight = 1;
          this._crossfade = null;
        }
      }
      this._model3D.player.update({
        deltaMS: timeDelta * 1000,
      } as PIXI.Ticker);
    }

    override updatePosition() {
      const originPoint = this.getOriginPoint();
      const centerPoint = this.getCenterPoint();
      this.get3DRendererObject().position.set(
        this._object.getX() -
          this._object.getWidth() * (originPoint[0] - centerPoint[0]),
        this._object.getY() -
          this._object.getHeight() * (originPoint[1] - centerPoint[1]),
        this._object.getZ() -
          this._object.getDepth() * (originPoint[2] - centerPoint[2])
      );
    }

    getOriginPoint(): FloatPoint3D {
      const point = gdjs.staticArray<float>(
        Model3DRuntimeObject3DRenderer.prototype.getOriginPoint
      ) as FloatPoint3D;
      const originPoint = this._model3DRuntimeObject._originPoint;
      point[0] =
        originPoint[0] === null ? this._modelOriginPoint[0] : originPoint[0];
      point[1] =
        originPoint[1] === null ? this._modelOriginPoint[1] : originPoint[1];
      point[2] =
        originPoint[2] === null ? this._modelOriginPoint[2] : originPoint[2];
      return point;
    }

    getCenterPoint(): FloatPoint3D {
      const point = gdjs.staticArray<float>(
        Model3DRuntimeObject3DRenderer.prototype.getCenterPoint
      ) as FloatPoint3D;
      const centerPoint = this._model3DRuntimeObject._centerPoint;
      point[0] =
        centerPoint[0] === null ? this._modelOriginPoint[0] : centerPoint[0];
      point[1] =
        centerPoint[1] === null ? this._modelOriginPoint[1] : centerPoint[1];
      point[2] =
        centerPoint[2] === null ? this._modelOriginPoint[2] : centerPoint[2];
      return point;
    }

    /**
     * Transform the model subtree to fit in a 1x1x1 cube.
     */
    static stretchNodeIntoUnitaryCube(
      stretchedNode: PIXI3D.Container3D,
      rotatedNode: PIXI3D.Container3D,
      originPoint: Array<float | null>,
      centerPoint: Array<float | null>,
      rotationX: float,
      rotationY: float,
      rotationZ: float
    ): PIXI3D.Box {
      stretchedNode.scale.set(1, 1, 1);
      rotatedNode.position.set(0, 0, 0);
      rotatedNode.scale.set(1, 1, 1);
      gdjs.Pixi3DTools.setNodeRotationZYX(
        rotatedNode,
        gdjs.toRad(rotationX),
        gdjs.toRad(rotationY),
        gdjs.toRad(rotationZ)
      );

      // Measure bounding box in local rotated space (isolated from parent scale/rotation).
      const wasParent = stretchedNode.parent;
      if (wasParent) {
        wasParent.removeChild(stretchedNode);
      }
      const boundingBox = gdjs.Pixi3DTools.computeWorldBoundingBox(
        rotatedNode,
        new PIXI3D.Box(),
        true
      );
      if (wasParent) {
        wasParent.addChild(stretchedNode);
      }

      const shouldKeepModelOrigin =
        originPoint[0] === null ||
        originPoint[1] === null ||
        originPoint[2] === null;
      if (boundingBox.isEmpty()) {
        boundingBox.min.set(0, 0, 0);
        boundingBox.max.set(0, 0, 0);
      } else if (shouldKeepModelOrigin) {
        boundingBox.expandByPoint({
          x: originPoint[0] === null ? 0 : boundingBox.min.x,
          y: originPoint[1] === null ? 0 : boundingBox.min.y,
          z: originPoint[2] === null ? 0 : boundingBox.min.z,
        });
      }

      const modelWidth = boundingBox.max.x - boundingBox.min.x;
      const modelHeight = boundingBox.max.y - boundingBox.min.y;
      const modelDepth = boundingBox.max.z - boundingBox.min.z;

      if (centerPoint[0] !== null) {
        rotatedNode.position.x = -(
          boundingBox.min.x +
          modelWidth * centerPoint[0]
        );
      }
      if (centerPoint[1] !== null) {
        rotatedNode.position.y = -(
          boundingBox.min.y +
          modelHeight * (1 - centerPoint[1])
        );
      }
      if (centerPoint[2] !== null) {
        rotatedNode.position.z = -(
          boundingBox.min.z +
          modelDepth * centerPoint[2]
        );
      }

      const scaleX = modelWidth < epsilon ? 1 : 1 / modelWidth;
      const scaleY = modelHeight < epsilon ? 1 : 1 / modelHeight;
      const scaleZ = modelDepth < epsilon ? 1 : 1 / modelDepth;

      // Double-flip Y (`_world3DContainer` has `-invScale` and `_stretchedNode`
      // has `-scaleY`) so net determinant is positive and glTF CCW winding stays intact.
      stretchedNode.scale.set(scaleX, -scaleY, scaleZ);

      return boundingBox;
    }

    static buildModelInUnitaryCube(
      originalModel: PIXI3D.Scene3DSource,
      model3DRuntimeObject: gdjs.Model3DRuntimeObject,
      rotationX: float,
      rotationY: float,
      rotationZ: float
    ): PIXI3D.Container3D {
      const stretchedNode = new PIXI3D.Container3D();
      const rotatedNode = new PIXI3D.Container3D();
      const model3D = new PIXI3D.Model3D(originalModel);
      rotatedNode.addChild(model3D);
      stretchedNode.addChild(rotatedNode);
      Model3DRuntimeObject3DRenderer.stretchNodeIntoUnitaryCube(
        stretchedNode,
        rotatedNode,
        model3DRuntimeObject._originPoint,
        model3DRuntimeObject._centerPoint,
        rotationX,
        rotationY,
        rotationZ
      );
      return stretchedNode;
    }

    stretchModelIntoUnitaryCube(
      rotationX: float,
      rotationY: float,
      rotationZ: float
    ): PIXI3D.Box {
      return Model3DRuntimeObject3DRenderer.stretchNodeIntoUnitaryCube(
        this._stretchedNode,
        this._rotatedNode,
        this._model3DRuntimeObject._originPoint,
        this._model3DRuntimeObject._centerPoint,
        rotationX,
        rotationY,
        rotationZ
      );
    }

    private _updateDefaultTransformation(
      rotationX: float,
      rotationY: float,
      rotationZ: float,
      originalWidth: float,
      originalHeight: float,
      originalDepth: float,
      keepAspectRatio: boolean
    ) {
      const boundingBox = this.stretchModelIntoUnitaryCube(
        rotationX,
        rotationY,
        rotationZ
      );
      const modelWidth = boundingBox.max.x - boundingBox.min.x;
      const modelHeight = boundingBox.max.y - boundingBox.min.y;
      const modelDepth = boundingBox.max.z - boundingBox.min.z;

      this._modelOriginPoint[0] =
        modelWidth < epsilon ? 0 : -boundingBox.min.x / modelWidth;
      this._modelOriginPoint[1] =
        modelHeight < epsilon ? 0 : -boundingBox.min.y / modelHeight;
      this._modelOriginPoint[2] =
        modelDepth < epsilon ? 0 : -boundingBox.min.z / modelDepth;

      // The model is flipped on Y axis.
      this._modelOriginPoint[1] = 1 - this._modelOriginPoint[1];

      if (keepAspectRatio) {
        const widthRatio =
          modelWidth < epsilon
            ? Number.POSITIVE_INFINITY
            : originalWidth / modelWidth;
        const heightRatio =
          modelHeight < epsilon
            ? Number.POSITIVE_INFINITY
            : originalHeight / modelHeight;
        const depthRatio =
          modelDepth < epsilon
            ? Number.POSITIVE_INFINITY
            : originalDepth / modelDepth;
        let scaleRatio = Math.min(widthRatio, heightRatio, depthRatio);
        if (!Number.isFinite(scaleRatio)) {
          scaleRatio = 1;
        }

        this._object._setOriginalWidth(scaleRatio * modelWidth);
        this._object._setOriginalHeight(scaleRatio * modelHeight);
        this._object._setOriginalDepth(scaleRatio * modelDepth);
      } else {
        this._object._setOriginalWidth(originalWidth);
        this._object._setOriginalHeight(originalHeight);
        this._object._setOriginalDepth(originalDepth);
      }
    }

    _reloadModel(
      runtimeObject: Model3DRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      this._originalModel = instanceContainer
        .getGame()
        .getModel3DManager()
        .getRequiredModel(runtimeObject._modelResourceName);
      this._animationNames = Object.keys(this._originalModel.animations);
    }

    private _createMaterialOverrides(): PIXI3D.MaterialOverrides | undefined {
      const materialType = this._model3DRuntimeObject._materialType;
      if (
        materialType ===
        gdjs.Model3DRuntimeObject.MaterialType.StandardWithoutMetalness
      ) {
        return (material: PIXI3D.BaseMaterial3D) => {
          if (material instanceof PIXI3D.Material3D) {
            const cloned = material.clone({
              metallic: 0,
            } as PIXI3D.Material3DOptions) as PIXI3D.Material3D;
            this._ownedMaterials.push(cloned);
            return cloned;
          }
          return material;
        };
      }
      if (materialType === gdjs.Model3DRuntimeObject.MaterialType.Basic) {
        return (material: PIXI3D.BaseMaterial3D) => {
          const flat = new PIXI3D.FlatMaterial({
            label: material.label,
            baseColor: material.baseColor,
            baseColorTexture: material.textures.baseColor,
            alpha: material.alpha,
            alphaMode: material.alphaMode,
            alphaCutoff: material.alphaCutoff,
            doubleSided: material.doubleSided,
            vertexColors: material.vertexColors,
          });
          this._ownedMaterials.push(flat);
          return flat;
        };
      }
      return undefined;
    }

    updateFaceWinding(): void {
      if (this._model3D) this._winding.update(this._model3D);
    }

    _updateModel(
      rotationX: float,
      rotationY: float,
      rotationZ: float,
      originalWidth: float,
      originalHeight: float,
      originalDepth: float,
      keepAspectRatio: boolean
    ) {
      this._disposeCurrentModel();

      PIXI3D.prepareSkinnedModelSource(this._originalModel, {
        Buffer: PIXI.Buffer,
        Geometry3D: PIXI3D.Geometry3D,
      });

      const model3D = new PIXI3D.Model3D({
        source: this._originalModel,
        autoUpdate: false,
        autoPlay: false,
        castShadow: this._model3DRuntimeObject._isCastingShadow,
        receiveShadow: this._model3DRuntimeObject._isReceivingShadow,
        materials: this._createMaterialOverrides(),
      });
      this._model3D = model3D;
      this._rotatedNode.addChild(model3D);

      this._updateDefaultTransformation(
        rotationX,
        rotationY,
        rotationZ,
        originalWidth,
        originalHeight,
        originalDepth,
        keepAspectRatio
      );
      this.updatePosition();
      this._updateShadow();

      const isAnimationPaused = this._model3DRuntimeObject.isAnimationPaused();
      this._model3DRuntimeObject.setAnimationIndex(
        this._model3DRuntimeObject.getAnimationIndex()
      );
      if (isAnimationPaused) {
        this.pauseAnimation();
      }
    }

    getAnimationCount(): integer {
      return this._animationNames.length;
    }

    getAnimationName(animationIndex: integer): string {
      return this._animationNames[animationIndex] || '';
    }

    _updateShadow() {
      if (!this._model3D) return;
      const castShadow = this._model3DRuntimeObject._isCastingShadow;
      const receiveShadow = this._model3DRuntimeObject._isReceivingShadow;
      this._model3D.traverse((child) => {
        if (child instanceof PIXI3D.Mesh3D) {
          child.castShadow = castShadow;
          child.receiveShadow = receiveShadow;
          child.invalidate();
        }
      });
    }

    hasAnimationEnded(): boolean {
      if (!this._currentState) {
        return true;
      }
      if (this._isAnimationPaused) {
        return false;
      }
      return !this._currentState.playing;
    }

    animationPaused(): boolean | undefined {
      if (!this._currentState) {
        return undefined;
      }
      return this._isAnimationPaused;
    }

    pauseAnimation() {
      if (!this._currentState) {
        return;
      }
      this._isAnimationPaused = true;
      this._currentState.stop();
      if (this._crossfade) {
        this._crossfade.from.stop();
      }
    }

    resumeAnimation() {
      if (!this._currentState) {
        return;
      }
      this._isAnimationPaused = false;
      this._currentState.play();
      if (this._crossfade) {
        this._crossfade.from.play();
      }
    }

    playAnimation(
      animationName: string,
      shouldLoop: boolean,
      ignoreCrossFade: boolean = false
    ) {
      if (!this._model3D || !this._model3D.player) {
        return;
      }
      const player = this._model3D.player;
      const animation = player.getAnimation(animationName);
      if (!animation) {
        console.error(
          `The GLB file: ${this._model3DRuntimeObject._modelResourceName} doesn't have any animation named: ${animationName}`
        );
        return;
      }

      const previousState = this._currentState;
      if (this._crossfade) {
        this._crossfade.from.stop();
        this._crossfade = null;
      }

      const nextState = player.getState(animationName);
      nextState.loop = shouldLoop;
      nextState.animationSpeed =
        this._model3DRuntimeObject.getAnimationSpeedScale();
      this._isAnimationPaused = false;
      nextState.gotoAndPlay(0);

      const fadeDuration = this._model3DRuntimeObject._crossfadeDuration;
      if (
        previousState &&
        previousState !== nextState &&
        !ignoreCrossFade &&
        fadeDuration > 0
      ) {
        previousState.weight = 1;
        previousState.play();
        nextState.weight = 0;
        this._crossfade = {
          from: previousState,
          to: nextState,
          elapsed: 0,
          duration: fadeDuration,
        };
      } else {
        if (previousState && previousState !== nextState) {
          previousState.stop();
        }
        nextState.weight = 1;
      }

      this._currentState = nextState;
      player.update({ deltaMS: 0 } as PIXI.Ticker);
    }

    getAnimationElapsedTime(): float {
      return this._currentState ? this._currentState.time : 0;
    }

    setAnimationElapsedTime(time: float): void {
      if (!this._currentState) return;
      if (this._isAnimationPaused) {
        this._currentState.gotoAndStop(time);
      } else {
        this._currentState.time = time;
        if (this._model3D && this._model3D.player) {
          this._model3D.player.update({ deltaMS: 0 } as PIXI.Ticker);
        }
      }
    }

    setAnimationTimeScale(timeScale: float): void {
      if (this._currentState) {
        this._currentState.animationSpeed = timeScale;
      }
    }

    getAnimationDuration(animationName: string): float {
      const animation = this._originalModel.animations[animationName];
      return animation ? animation.duration : 0;
    }
  }

  /** @category Renderers > 3D Model */
  export const Model3DRuntimeObjectRenderer = Model3DRuntimeObject3DRenderer;
  /** @category Renderers > 3D Model */
  export type Model3DRuntimeObjectRenderer = Model3DRuntimeObject3DRenderer;
}
