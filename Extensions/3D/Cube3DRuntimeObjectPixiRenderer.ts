namespace gdjs {
  // Mapping between GDevelop face indices (0..5) and the 6 face quad indices (0..5).
  const faceIndexToMeshIndex: Record<number, number> = {
    3: 0, // right (+X)
    2: 1, // left (-X)
    5: 2, // bottom (+Y local -> -Y world)
    4: 3, // top (-Y local -> +Y world)
    0: 4, // front (+Z)
    1: 5, // back (-Z)
  };
  const meshIndexToFaceIndex: Record<number, number> = {
    0: 3,
    1: 2,
    2: 5,
    3: 4,
    4: 0,
    5: 1,
  };

  const noRepeatTextureVertexIndexToUvMapping: Record<
    number,
    [number, number]
  > = {
    0: [0, 0],
    1: [1, 0],
    2: [0, 1],
    3: [1, 1],
  };

  const noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ: Record<
    number,
    [number, number]
  > = {
    0: [0, 1],
    1: [0, 0],
    2: [1, 1],
    3: [1, 0],
  };

  type CubeFaceSpec = {
    positions: readonly number[];
    normals: readonly number[];
  };

  // Match Three.js BoxGeometry(1, 1, 1) face vertex order so repeat/no-repeat
  // UV formulas produce the exact same orientation, and use CW local indices
  // `[0, 1, 2, 2, 1, 3]` so `_world3DContainer` (`scale.y = -invScale`, det < 0)
  // produces CCW world-space front faces.
  const CUBE_FACE_SPECS: readonly CubeFaceSpec[] = [
    // 0: Right (+X)
    {
      positions: [
        0.5, 0.5, 0.5,
        0.5, 0.5, -0.5,
        0.5, -0.5, 0.5,
        0.5, -0.5, -0.5,
      ],
      normals: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0],
    },
    // 1: Left (-X)
    {
      positions: [
        -0.5, 0.5, -0.5,
        -0.5, 0.5, 0.5,
        -0.5, -0.5, -0.5,
        -0.5, -0.5, 0.5,
      ],
      normals: [-1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0],
    },
    // 2: Bottom (+Y local, becomes -Y in world)
    {
      positions: [
        -0.5, 0.5, -0.5,
        0.5, 0.5, -0.5,
        -0.5, 0.5, 0.5,
        0.5, 0.5, 0.5,
      ],
      normals: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    },
    // 3: Top (-Y local, becomes +Y in world)
    {
      positions: [
        -0.5, -0.5, 0.5,
        0.5, -0.5, 0.5,
        -0.5, -0.5, -0.5,
        0.5, -0.5, -0.5,
      ],
      normals: [0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0],
    },
    // 4: Front (+Z)
    {
      positions: [
        -0.5, 0.5, 0.5,
        0.5, 0.5, 0.5,
        -0.5, -0.5, 0.5,
        0.5, -0.5, 0.5,
      ],
      normals: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    },
    // 5: Back (-Z)
    {
      positions: [
        0.5, 0.5, -0.5,
        -0.5, 0.5, -0.5,
        0.5, -0.5, -0.5,
        -0.5, -0.5, -0.5,
      ],
      normals: [0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1],
    },
  ];

  // CW in local space -> CCW in `_world3DContainer` (`scale.y = -invScale`).
  // Odd negative flips on the cube invert world determinant again, so we swap
  // to CCW_QUAD_INDICES in `updateSize` to preserve front-face culling.
  const CW_QUAD_INDICES = new Uint16Array([0, 1, 2, 2, 1, 3]);
  const CCW_QUAD_INDICES = new Uint16Array([0, 2, 1, 2, 3, 1]);

  const computeNonRepeatingFaceUvs = (
    meshIndex: number,
    shouldOrientateFacesTowardsY: boolean,
    shouldBackFaceBeUpThroughXAxisRotation: boolean
  ): Float32Array => {
    const uvs = new Float32Array(8);
    for (let indexOnFace = 0; indexOnFace < 4; indexOnFace++) {
      let x: float;
      let y: float;
      if (meshIndex === 0) {
        [x, y] = shouldOrientateFacesTowardsY
          ? noRepeatTextureVertexIndexToUvMapping[indexOnFace]
          : noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
              indexOnFace
            ];
      } else if (meshIndex === 1) {
        if (shouldOrientateFacesTowardsY) {
          [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
        } else {
          [x, y] =
            noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
              indexOnFace
            ];
          x = 1 - x;
          y = 1 - y;
        }
      } else if (meshIndex === 3) {
        [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
        if (!shouldOrientateFacesTowardsY) {
          x = 1 - x;
          y = 1 - y;
        }
      } else if (meshIndex === 5) {
        [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
        if (shouldBackFaceBeUpThroughXAxisRotation) {
          x = 1 - x;
          y = 1 - y;
        }
      } else {
        [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
      }
      uvs[indexOnFace * 2] = x;
      uvs[indexOnFace * 2 + 1] = y;
    }
    return uvs;
  };

  // Share immutable static Geometry3D instances across untinted, non-repeating
  // Cube3D faces so @pixi/3d can automatically GPU-instance and frustum-cull them.
  const sharedStaticFaceGeometries = new Map<string, PIXI3D.Geometry3D>();
  const getSharedStaticFaceGeometry = (
    meshIndex: number,
    shouldOrientateFacesTowardsY: boolean,
    shouldBackFaceBeUpThroughXAxisRotation: boolean,
    isInvertedWinding: boolean
  ): PIXI3D.Geometry3D => {
    const orientationVariant =
      meshIndex === 0 || meshIndex === 1 || meshIndex === 3
        ? shouldOrientateFacesTowardsY
          ? 'Y'
          : 'Z'
        : meshIndex === 5
        ? shouldBackFaceBeUpThroughXAxisRotation
          ? 'X'
          : 'Y'
        : 'default';
    const key = `${meshIndex}|${orientationVariant}|${
      isInvertedWinding ? 'ccw' : 'cw'
    }`;
    const cached = sharedStaticFaceGeometries.get(key);
    if (cached && cached.buffers !== null) {
      return cached;
    }
    const spec = CUBE_FACE_SPECS[meshIndex];
    const geometry = new PIXI3D.Geometry3D({
      positions: new Float32Array(spec.positions),
      normals: new Float32Array(spec.normals),
      uvs: computeNonRepeatingFaceUvs(
        meshIndex,
        shouldOrientateFacesTowardsY,
        shouldBackFaceBeUpThroughXAxisRotation
      ),
      colors: new Float32Array(16).fill(1),
      indices: new Uint16Array(
        isInvertedWinding ? CCW_QUAD_INDICES : CW_QUAD_INDICES
      ),
      dynamic: false,
    });
    sharedStaticFaceGeometries.set(key, geometry);
    return geometry;
  };

  const createDynamicFaceGeometry = (
    meshIndex: number,
    isInvertedWinding: boolean
  ): PIXI3D.Geometry3D => {
    const spec = CUBE_FACE_SPECS[meshIndex];
    return new PIXI3D.Geometry3D({
      positions: new Float32Array(spec.positions),
      normals: new Float32Array(spec.normals),
      uvs: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      colors: new Float32Array(16).fill(1),
      indices: new Uint16Array(
        isInvertedWinding ? CCW_QUAD_INDICES : CW_QUAD_INDICES
      ),
      dynamic: true,
    });
  };

  let transparentMaterial: PIXI3D.FlatMaterial | null = null;
  const getTransparentMaterial = (): PIXI3D.FlatMaterial => {
    if (!transparentMaterial || transparentMaterial.destroyed) {
      transparentMaterial = new PIXI3D.FlatMaterial({
        baseColor: [1, 1, 1],
        alpha: 0,
        alphaMode: 'mask',
        alphaCutoff: 1,
      });
    }
    return transparentMaterial;
  };

  const getFaceMaterial = (
    runtimeObject: gdjs.Cube3DRuntimeObject,
    faceIndex: integer
  ): PIXI3D.BaseMaterial3D => {
    if (!runtimeObject.isFaceAtIndexVisible(faceIndex)) {
      return getTransparentMaterial();
    }
    const useRepeat =
      runtimeObject.shouldRepeatTextureOnFaceAtIndex(faceIndex);
    return runtimeObject
      .getInstanceContainer()
      .getGame()
      .getImageManager()
      .getMaterial3D(runtimeObject.getFaceAtIndexResourceName(faceIndex), {
        useTransparentTexture: runtimeObject.shouldUseTransparentTexture(),
        forceBasicMaterial:
          runtimeObject._materialType ===
          gdjs.Cube3DRuntimeObject.MaterialType.Basic,
        vertexColors: true,
        repeat: useRepeat,
      });
  };

  class Cube3DRuntimeObjectPixiRenderer extends gdjs.RuntimeObject3DRenderer {
    private _cube3DRuntimeObject: gdjs.Cube3DRuntimeObject;
    private _cubeContainer: PIXI3D.Container3D;
    private _faceMeshes: PIXI3D.Mesh3D[];
    private _ownedFaceGeometries: Array<PIXI3D.Geometry3D | null> = [
      null,
      null,
      null,
      null,
      null,
      null,
    ];
    private _normalizedTint: [number, number, number] = [1, 1, 1];
    private _isTinted: boolean = false;
    private _isInvertedWinding: boolean = false;

    constructor(
      runtimeObject: gdjs.Cube3DRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      const container = new PIXI3D.Container3D();
      const shouldOrientateFacesTowardsY =
        runtimeObject.getFacesOrientation() === 'Y';
      const shouldBackFaceBeUpThroughXAxisRotation =
        runtimeObject.getBackFaceUpThroughWhichAxisRotation() === 'X';
      const faceMeshes: PIXI3D.Mesh3D[] = CUBE_FACE_SPECS.map((_spec, index) => {
        const faceIndex = meshIndexToFaceIndex[index];
        const geometry = getSharedStaticFaceGeometry(
          index,
          shouldOrientateFacesTowardsY,
          shouldBackFaceBeUpThroughXAxisRotation,
          false
        );
        const mesh = new PIXI3D.Mesh3D({
          geometry,
          material: getFaceMaterial(runtimeObject, faceIndex),
          castShadow: runtimeObject._isCastingShadow,
          receiveShadow: runtimeObject._isReceivingShadow,
        });
        container.addChild(mesh);
        return mesh;
      });

      super(runtimeObject, instanceContainer, container);
      this._cubeContainer = container;
      this._faceMeshes = faceMeshes;
      this._cube3DRuntimeObject = runtimeObject;

      this.updateSize();
      this.updatePosition();
      this.updateRotation();
      this.updateTint();
    }

    destroy(): void {
      this._cubeContainer.removeFromParent();
      this._cubeContainer.destroy({
        children: true,
        geometry: false,
        material: false,
      });
      this._faceMeshes.length = 0;
      for (let i = 0; i < this._ownedFaceGeometries.length; i++) {
        const ownedGeometry = this._ownedFaceGeometries[i];
        if (ownedGeometry) {
          if (ownedGeometry.buffers !== null) {
            ownedGeometry.destroy(true);
          }
          this._ownedFaceGeometries[i] = null;
        }
      }
    }

    private _needsDynamicGeometry(meshIndex: number): boolean {
      return (
        this._isTinted ||
        this._cube3DRuntimeObject.shouldRepeatTextureOnFaceAtIndex(
          meshIndexToFaceIndex[meshIndex]
        )
      );
    }

    private _writeGeometryColor(
      geometry: PIXI3D.Geometry3D,
      normalizedTint: [number, number, number]
    ): void {
      const colorAttr = geometry.attributes.aColor;
      if (!colorAttr) return;
      const data = colorAttr.buffer.data as Float32Array;
      for (let i = 0; i < 4; i++) {
        const offset = i * 4;
        data[offset] = normalizedTint[0];
        data[offset + 1] = normalizedTint[1];
        data[offset + 2] = normalizedTint[2];
        data[offset + 3] = 1;
      }
      colorAttr.buffer.update();
    }

    private _ensureFaceGeometry(meshIndex: number): {
      geometry: PIXI3D.Geometry3D;
      isDynamic: boolean;
      switchedToDynamic: boolean;
    } {
      const faceMesh = this._faceMeshes[meshIndex];
      if (!this._needsDynamicGeometry(meshIndex)) {
        const staticGeometry = getSharedStaticFaceGeometry(
          meshIndex,
          this._cube3DRuntimeObject.getFacesOrientation() === 'Y',
          this._cube3DRuntimeObject.getBackFaceUpThroughWhichAxisRotation() ===
            'X',
          this._isInvertedWinding
        );
        if (faceMesh.geometry !== staticGeometry) {
          faceMesh.geometry = staticGeometry;
        }
        const previousOwned = this._ownedFaceGeometries[meshIndex];
        if (previousOwned) {
          if (previousOwned.buffers !== null) {
            previousOwned.destroy(true);
          }
          this._ownedFaceGeometries[meshIndex] = null;
        }
        return {
          geometry: staticGeometry,
          isDynamic: false,
          switchedToDynamic: false,
        };
      }

      let owned = this._ownedFaceGeometries[meshIndex];
      let switchedToDynamic = false;
      if (!owned || owned.buffers === null) {
        owned = createDynamicFaceGeometry(meshIndex, this._isInvertedWinding);
        this._writeGeometryColor(owned, this._normalizedTint);
        this._ownedFaceGeometries[meshIndex] = owned;
        faceMesh.geometry = owned;
        switchedToDynamic = true;
      } else if (faceMesh.geometry !== owned) {
        faceMesh.geometry = owned;
      }
      return { geometry: owned, isDynamic: true, switchedToDynamic };
    }

    updateTint() {
      const rgb = gdjs.rgbOrHexToRGBColor(this._cube3DRuntimeObject.getColor());
      this._isTinted = rgb[0] !== 255 || rgb[1] !== 255 || rgb[2] !== 255;
      const normalizedTint: [number, number, number] = [
        typeof PIXI3D !== 'undefined'
          ? PIXI3D.srgbToLinear(rgb[0] / 255)
          : rgb[0] / 255,
        typeof PIXI3D !== 'undefined'
          ? PIXI3D.srgbToLinear(rgb[1] / 255)
          : rgb[1] / 255,
        typeof PIXI3D !== 'undefined'
          ? PIXI3D.srgbToLinear(rgb[2] / 255)
          : rgb[2] / 255,
      ];
      this._normalizedTint = normalizedTint;

      for (let meshIndex = 0; meshIndex < 6; meshIndex++) {
        const { geometry, isDynamic, switchedToDynamic } =
          this._ensureFaceGeometry(meshIndex);
        if (isDynamic) {
          this._writeGeometryColor(geometry, normalizedTint);
          if (switchedToDynamic) {
            this.updateTextureUvMapping(meshIndexToFaceIndex[meshIndex]);
          }
        }
      }
    }

    updateShadowCasting() {
      for (const faceMesh of this._faceMeshes) {
        faceMesh.castShadow = this._cube3DRuntimeObject._isCastingShadow;
      }
    }

    updateShadowReceiving() {
      for (const faceMesh of this._faceMeshes) {
        faceMesh.receiveShadow = this._cube3DRuntimeObject._isReceivingShadow;
        faceMesh.invalidate();
      }
    }

    updateFace(faceIndex: integer) {
      const meshIndex = faceIndexToMeshIndex[faceIndex];
      if (meshIndex === undefined) return;

      const faceMesh = this._faceMeshes[meshIndex];
      faceMesh.material = getFaceMaterial(
        this._cube3DRuntimeObject,
        faceIndex
      );
      // Always reconcile geometry/UV state even when hidden so releasing repeat,
      // changing orientation, or flipping back-face rotation does not retain stale geometry.
      this.updateTextureUvMapping(faceIndex);
    }

    private _updateFaceWinding(): void {
      const scale = this._cubeContainer.scale;
      const shouldInvertWinding = scale.x * scale.y * scale.z < 0;
      if (shouldInvertWinding === this._isInvertedWinding) {
        return;
      }
      this._isInvertedWinding = shouldInvertWinding;
      const targetIndices = shouldInvertWinding
        ? CCW_QUAD_INDICES
        : CW_QUAD_INDICES;
      for (let meshIndex = 0; meshIndex < 6; meshIndex++) {
        const ownedGeometry = this._ownedFaceGeometries[meshIndex];
        if (ownedGeometry && ownedGeometry.buffers !== null) {
          ownedGeometry.indexBuffer.data.set(targetIndices);
          ownedGeometry.indexBuffer.update();
        } else {
          this._ensureFaceGeometry(meshIndex);
        }
      }
    }

    updateSize(): void {
      super.updateSize();
      this._updateFaceWinding();
      this.updateTextureUvMapping();
    }

    /**
     * Updates the UV mapping of the geometry in order to repeat a material
     * over the different faces of the cube.
     * @param faceIndex The face index to update. If undefined, updates all the faces.
     */
    updateTextureUvMapping(faceIndex?: number) {
      const firstMeshIndex =
        faceIndex === undefined ? 0 : faceIndexToMeshIndex[faceIndex];
      if (firstMeshIndex === undefined) return;
      const lastMeshIndex = faceIndex === undefined ? 5 : firstMeshIndex;
      const tileScale = this._cube3DRuntimeObject.getTileScale() || 1;
      const shouldOrientateFacesTowardsY =
        this._cube3DRuntimeObject.getFacesOrientation() === 'Y';
      const boxScale = this._cubeContainer.scale;

      for (
        let meshIndex = firstMeshIndex;
        meshIndex <= lastMeshIndex;
        meshIndex++
      ) {
        const { geometry, isDynamic } = this._ensureFaceGeometry(meshIndex);
        if (!isDynamic) {
          continue;
        }

        const faceMesh = this._faceMeshes[meshIndex];
        const currentFaceIndex = meshIndexToFaceIndex[meshIndex];
        const shouldRepeatTexture =
          this._cube3DRuntimeObject.shouldRepeatTextureOnFaceAtIndex(
            currentFaceIndex
          );
        let textureWidth = 1;
        let textureHeight = 1;
        if (shouldRepeatTexture) {
          if (
            !this._cube3DRuntimeObject.isFaceAtIndexVisible(currentFaceIndex)
          ) {
            continue;
          }
          const map = faceMesh.material.textures?.baseColor;
          if (!map) {
            continue;
          }
          textureWidth = map.width;
          textureHeight = map.height;
          if (!textureWidth || !textureHeight) {
            continue;
          }
        }

        const shouldBackFaceBeUpThroughXAxisRotation =
          meshIndex === 5 &&
          this._cube3DRuntimeObject.getBackFaceUpThroughWhichAxisRotation() ===
            'X';
        const pos = CUBE_FACE_SPECS[meshIndex].positions;
        const uvData = geometry.uvs as Float32Array;
        if (!uvData) continue;

        for (let indexOnFace = 0; indexOnFace < 4; indexOnFace++) {
          const px = pos[indexOnFace * 3];
          const py = pos[indexOnFace * 3 + 1];
          const pz = pos[indexOnFace * 3 + 2];
          let x: float, y: float;
          switch (meshIndex) {
            case 0:
              // Right face
              if (shouldRepeatTexture) {
                if (shouldOrientateFacesTowardsY) {
                  x = -(boxScale.z / textureWidth) * (pz - 0.5);
                  y = -(boxScale.y / textureHeight) * (py + 0.5);
                } else {
                  x = -(boxScale.y / textureWidth) * (py - 0.5);
                  y = (boxScale.z / textureHeight) * (pz - 0.5);
                }
              } else {
                if (shouldOrientateFacesTowardsY) {
                  [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                } else {
                  [x, y] =
                    noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
                      indexOnFace
                    ];
                }
              }
              break;
            case 1:
              // Left face
              if (shouldRepeatTexture) {
                if (shouldOrientateFacesTowardsY) {
                  x = (boxScale.z / textureWidth) * (pz + 0.5);
                  y = -(boxScale.y / textureHeight) * (py + 0.5);
                } else {
                  x = (boxScale.y / textureWidth) * (py + 0.5);
                  y = (boxScale.z / textureHeight) * (pz - 0.5);
                }
              } else {
                if (shouldOrientateFacesTowardsY) {
                  [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                } else {
                  [x, y] =
                    noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
                      indexOnFace
                    ];
                  x = 1 - x;
                  y = 1 - y;
                }
              }
              break;
            case 2:
              // Bottom face
              if (shouldRepeatTexture) {
                x = (boxScale.x / textureWidth) * (px + 0.5);
                y = (boxScale.z / textureHeight) * (pz - 0.5);
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
              }
              break;
            case 3:
              // Top face
              if (shouldRepeatTexture) {
                if (shouldOrientateFacesTowardsY) {
                  x = (boxScale.x / textureWidth) * (px + 0.5);
                  y = -(boxScale.z / textureHeight) * (pz + 0.5);
                } else {
                  x = -(boxScale.x / textureWidth) * (px - 0.5);
                  y = (boxScale.z / textureHeight) * (pz - 0.5);
                }
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                if (!shouldOrientateFacesTowardsY) {
                  x = 1 - x;
                  y = 1 - y;
                }
              }
              break;
            case 4:
              // Front face
              if (shouldRepeatTexture) {
                x = (boxScale.x / textureWidth) * (px + 0.5);
                y = -(boxScale.y / textureHeight) * (py + 0.5);
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
              }
              break;
            case 5:
              // Back face
              if (shouldRepeatTexture) {
                x =
                  (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) *
                  (boxScale.x / textureWidth) *
                  (px +
                    (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) * 0.5);
                y =
                  (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) *
                  (boxScale.y / textureHeight) *
                  (py +
                    (shouldBackFaceBeUpThroughXAxisRotation ? -1 : 1) * 0.5);
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                if (shouldBackFaceBeUpThroughXAxisRotation) {
                  x = 1 - x;
                  y = 1 - y;
                }
              }
              break;
            default:
              [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
          }
          if (shouldRepeatTexture && tileScale !== 1) {
            x /= tileScale;
            y /= tileScale;
          }
          uvData[indexOnFace * 2] = x;
          uvData[indexOnFace * 2 + 1] = y;
        }
        const uvAttr = geometry.attributes.aUV;
        if (uvAttr) {
          uvAttr.buffer.update();
        }
      }
    }

    _updateMaterials() {
      for (let index = 0; index < 6; index++) {
        this.updateFace(index);
      }
    }
  }

  /** @category Renderers > 3D Box */
  export const Cube3DRuntimeObjectRenderer = Cube3DRuntimeObjectPixiRenderer;
  /** @category Renderers > 3D Box */
  export type Cube3DRuntimeObjectRenderer = Cube3DRuntimeObjectPixiRenderer;
}
