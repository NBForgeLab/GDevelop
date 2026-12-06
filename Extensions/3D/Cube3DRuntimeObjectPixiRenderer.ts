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

  let transparentMaterial: PIXI3D.FlatMaterial | null = null;
  const getTransparentMaterial = (): PIXI3D.FlatMaterial => {
    if (!transparentMaterial || transparentMaterial.destroyed) {
      transparentMaterial = new PIXI3D.FlatMaterial({
        baseColor: [1, 1, 1, 0],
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
    private _isInvertedWinding: boolean = false;

    constructor(
      runtimeObject: gdjs.Cube3DRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      const container = new PIXI3D.Container3D();
      const faceMeshes: PIXI3D.Mesh3D[] = CUBE_FACE_SPECS.map((spec, index) => {
        const faceIndex = meshIndexToFaceIndex[index];
        const geometry = new PIXI3D.Geometry3D({
          positions: new Float32Array(spec.positions),
          normals: new Float32Array(spec.normals),
          uvs: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
          colors: new Float32Array(16).fill(1),
          indices: new Uint16Array(CW_QUAD_INDICES),
          dynamic: true,
        });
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

    updateTint() {
      const normalizedTint = gdjs
        .rgbOrHexToRGBColor(this._cube3DRuntimeObject.getColor())
        .map((component) =>
          typeof PIXI3D !== 'undefined'
            ? PIXI3D.srgbToLinear(component / 255)
            : component / 255
        );

      for (const faceMesh of this._faceMeshes) {
        const colorAttr = faceMesh.geometry.attributes.aColor;
        if (!colorAttr) continue;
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
      const isVisible =
        this._cube3DRuntimeObject.isFaceAtIndexVisible(faceIndex);
      faceMesh.material = getFaceMaterial(
        this._cube3DRuntimeObject,
        faceIndex
      );
      if (isVisible) {
        this.updateTextureUvMapping(faceIndex);
      }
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
      for (const faceMesh of this._faceMeshes) {
        faceMesh.geometry.indexBuffer.data.set(targetIndices);
        faceMesh.geometry.indexBuffer.update();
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
        const faceMesh = this._faceMeshes[meshIndex];
        const material = faceMesh.material;
        const map = material.textures.baseColor;
        if (!map) continue;

        const shouldRepeatTexture =
          this._cube3DRuntimeObject.shouldRepeatTextureOnFaceAtIndex(
            meshIndexToFaceIndex[meshIndex]
          );
        let textureWidth = 1;
        let textureHeight = 1;
        if (shouldRepeatTexture) {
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
        const uvData = faceMesh.geometry.uvs as Float32Array;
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
        const uvAttr = faceMesh.geometry.attributes.aUV;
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
