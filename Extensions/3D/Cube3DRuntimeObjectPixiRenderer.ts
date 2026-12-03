namespace gdjs {
  // Three.js materials for a cube and the order of faces in the object is different,
  // so we keep the mapping from one to the other.
  const faceIndexToMaterialIndex: Record<number, number> = {
    3: 0, // right
    2: 1, // left
    5: 2, // bottom
    4: 3, // top
    0: 4, // front
    1: 5, // back
  };
  const materialIndexToFaceIndex: Record<number, number> = {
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

  let transparentMaterial: THREE.MeshBasicMaterial;
  const getTransparentMaterial = () => {
    if (!transparentMaterial)
      transparentMaterial = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        // Set the alpha test to to ensure the faces behind are rendered
        // (no "back face culling" that would still be done if alphaTest is not set).
        alphaTest: 1,
      });

    return transparentMaterial;
  };

  const getFaceMaterial = (
    runtimeObject: gdjs.Cube3DRuntimeObject,
    faceIndex: integer
  ) => {
    if (!runtimeObject.isFaceAtIndexVisible(faceIndex))
      return getTransparentMaterial();

    return runtimeObject
      .getInstanceContainer()
      .getGame()
      .getImageManager()
      .getThreeMaterial(runtimeObject.getFaceAtIndexResourceName(faceIndex), {
        useTransparentTexture: runtimeObject.shouldUseTransparentTexture(),
        forceBasicMaterial:
          runtimeObject._materialType ===
          gdjs.Cube3DRuntimeObject.MaterialType.Basic,
        vertexColors: true,
      });
  };

  class Cube3DRuntimeObjectPixiRenderer extends gdjs.RuntimeObject3DRenderer {
    private _cube3DRuntimeObject: gdjs.Cube3DRuntimeObject;
    private _boxMesh: THREE.Mesh;

    constructor(
      runtimeObject: gdjs.Cube3DRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      const geometry = new THREE.BoxGeometry(1, 1, 1);

      const materials: THREE.Material[] = new Array(6)
        .fill(0)
        .map((_, index) =>
          getFaceMaterial(runtimeObject, materialIndexToFaceIndex[index])
        );
      const boxMesh = new THREE.Mesh(geometry, materials);

      super(runtimeObject, instanceContainer, boxMesh);
      this._boxMesh = boxMesh;
      this._cube3DRuntimeObject = runtimeObject;

      boxMesh.receiveShadow = this._cube3DRuntimeObject._isReceivingShadow;
      boxMesh.castShadow = this._cube3DRuntimeObject._isCastingShadow;
      this.updateSize();
      this.updatePosition();
      this.updateRotation();
      this.updateTint();
    }

    updateTint() {
      const tints: number[] = [];

      const normalizedTint = gdjs
        .rgbOrHexToRGBColor(this._cube3DRuntimeObject.getColor())
        .map((component) => component / 255);

      for (
        let i = 0;
        i < this._boxMesh.geometry.attributes.position.count;
        i++
      ) {
        tints.push(...normalizedTint);
      }

      this._boxMesh.geometry.setAttribute(
        'color',
        new THREE.BufferAttribute(new Float32Array(tints), 3)
      );
    }
    updateShadowCasting() {
      this._boxMesh.castShadow = this._cube3DRuntimeObject._isCastingShadow;
    }
    updateShadowReceiving() {
      this._boxMesh.receiveShadow =
        this._cube3DRuntimeObject._isReceivingShadow;
    }

    updateFace(faceIndex: integer) {
      const materialIndex = faceIndexToMaterialIndex[faceIndex];
      if (materialIndex === undefined) return;

      if (Array.isArray(this._boxMesh.material)) {
        this._boxMesh.material[materialIndex] = getFaceMaterial(
          this._cube3DRuntimeObject,
          faceIndex
        );
      }
      if (this._cube3DRuntimeObject.isFaceAtIndexVisible(faceIndex)) {
        this.updateTextureUvMapping(faceIndex);
      }
    }

    updateSize(): void {
      super.updateSize();
      this.updateTextureUvMapping();
    }

    /**
     * Updates the UV mapping of the geometry in order to repeat a material
     * over the different faces of the cube.
     * The mesh must be configured with a list of materials in order
     * for the method to work.
     * @param faceIndex The face index to update. If undefined, updates all the faces.
     */
    updateTextureUvMapping(faceIndex?: number) {
      const pos = this._boxMesh.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      const uvMapping = this._boxMesh.geometry.getAttribute(
        'uv'
      ) as THREE.BufferAttribute;
      const firstMaterialIndex =
        faceIndex === undefined ? 0 : faceIndexToMaterialIndex[faceIndex];
      const lastMaterialIndex =
        faceIndex === undefined ? 5 : firstMaterialIndex;
      const tileScale = this._cube3DRuntimeObject.getTileScale() || 1;
      const shouldOrientateFacesTowardsY =
        this._cube3DRuntimeObject.getFacesOrientation() === 'Y';
      const materials = this._boxMesh.material;
      for (
        let materialIndex = firstMaterialIndex;
        materialIndex <= lastMaterialIndex;
        materialIndex++
      ) {
        const material = Array.isArray(materials)
          ? materials[materialIndex]
          : materials;
        if (!material || !('map' in material) || !material.map) {
          continue;
        }

        const shouldRepeatTexture =
          this._cube3DRuntimeObject.shouldRepeatTextureOnFaceAtIndex(
            materialIndexToFaceIndex[materialIndex]
          );
        let textureWidth = 1;
        let textureHeight = 1;
        if (shouldRepeatTexture) {
          const map = material.map;
          if (
            typeof map !== 'object' ||
            !('source' in map) ||
            !map.source ||
            typeof map.source !== 'object' ||
            !('data' in map.source)
          ) {
            continue;
          }
          const image = map.source.data;
          if (
            !image ||
            typeof image !== 'object' ||
            !('width' in image) ||
            !('height' in image)
          ) {
            continue;
          }
          const { width, height } = image;
          if (typeof width !== 'number' || typeof height !== 'number') {
            continue;
          }
          textureWidth = width;
          textureHeight = height;
        }

        const shouldBackFaceBeUpThroughXAxisRotation =
          materialIndex === 5 &&
          this._cube3DRuntimeObject.getBackFaceUpThroughWhichAxisRotation() ===
            'X';
        const firstVertexIndex = materialIndex * 4;
        for (let indexOnFace = 0; indexOnFace < 4; indexOnFace++) {
          const vertexIndex = firstVertexIndex + indexOnFace;
          let x: float, y: float;
          switch (materialIndex) {
            case 0:
              // Right face
              if (shouldRepeatTexture) {
                if (shouldOrientateFacesTowardsY) {
                  x =
                    -(this._boxMesh.scale.z / textureWidth) *
                    (pos.getZ(vertexIndex) - 0.5);
                  y =
                    -(this._boxMesh.scale.y / textureHeight) *
                    (pos.getY(vertexIndex) + 0.5);
                } else {
                  x =
                    -(this._boxMesh.scale.y / textureWidth) *
                    (pos.getY(vertexIndex) - 0.5);
                  y =
                    (this._boxMesh.scale.z / textureHeight) *
                    (pos.getZ(vertexIndex) - 0.5);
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
                  x =
                    (this._boxMesh.scale.z / textureWidth) *
                    (pos.getZ(vertexIndex) + 0.5);
                  y =
                    -(this._boxMesh.scale.y / textureHeight) *
                    (pos.getY(vertexIndex) + 0.5);
                } else {
                  x =
                    (this._boxMesh.scale.y / textureWidth) *
                    (pos.getY(vertexIndex) + 0.5);
                  y =
                    (this._boxMesh.scale.z / textureHeight) *
                    (pos.getZ(vertexIndex) - 0.5);
                }
              } else {
                if (shouldOrientateFacesTowardsY) {
                  [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                } else {
                  [x, y] =
                    noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
                      indexOnFace
                    ];
                  x = -x;
                  y = -y;
                }
              }
              break;
            case 2:
              // Bottom face
              if (shouldRepeatTexture) {
                x =
                  (this._boxMesh.scale.x / textureWidth) *
                  (pos.getX(vertexIndex) + 0.5);
                y =
                  (this._boxMesh.scale.z / textureHeight) *
                  (pos.getZ(vertexIndex) - 0.5);
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
              }
              break;
            case 3:
              // Top face
              if (shouldRepeatTexture) {
                if (shouldOrientateFacesTowardsY) {
                  x =
                    (this._boxMesh.scale.x / textureWidth) *
                    (pos.getX(vertexIndex) + 0.5);
                  y =
                    -(this._boxMesh.scale.z / textureHeight) *
                    (pos.getZ(vertexIndex) + 0.5);
                } else {
                  x =
                    -(this._boxMesh.scale.x / textureWidth) *
                    (pos.getX(vertexIndex) - 0.5);
                  y =
                    (this._boxMesh.scale.z / textureHeight) *
                    (pos.getZ(vertexIndex) - 0.5);
                }
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                if (!shouldOrientateFacesTowardsY) {
                  x = -x;
                  y = -y;
                }
              }
              break;
            case 4:
              // Front face
              if (shouldRepeatTexture) {
                x =
                  (this._boxMesh.scale.x / textureWidth) *
                  (pos.getX(vertexIndex) + 0.5);
                y =
                  -(this._boxMesh.scale.y / textureHeight) *
                  (pos.getY(vertexIndex) + 0.5);
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
              }
              break;
            case 5:
              // Back face
              if (shouldRepeatTexture) {
                x =
                  (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) *
                  (this._boxMesh.scale.x / textureWidth) *
                  (pos.getX(vertexIndex) +
                    (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) * 0.5);
                y =
                  (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) *
                  (this._boxMesh.scale.y / textureHeight) *
                  (pos.getY(vertexIndex) +
                    (shouldBackFaceBeUpThroughXAxisRotation ? -1 : 1) * 0.5);
              } else {
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                if (shouldBackFaceBeUpThroughXAxisRotation) {
                  x = -x;
                  y = -y;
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
          uvMapping.setXY(vertexIndex, x, y);
        }
      }
      uvMapping.needsUpdate = true;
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
