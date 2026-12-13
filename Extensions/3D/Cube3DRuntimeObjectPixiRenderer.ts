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

  // Preserve the orientation of each face. CW local indices become CCW because
  // `[0, 1, 2, 2, 1, 3]` so `_world3DContainer` (`scale.y = -invScale`, det < 0)
  // produces CCW world-space front faces.
  const CUBE_FACE_SPECS: readonly CubeFaceSpec[] = [
    // 0: Right (+X)
    {
      positions: [
        0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5,
      ],
      normals: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0],
    },
    // 1: Left (-X)
    {
      positions: [
        -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, -0.5, -0.5, -0.5, -0.5, 0.5,
      ],
      normals: [-1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0],
    },
    // 2: Bottom (+Y local, becomes -Y in world)
    {
      positions: [
        -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
      ],
      normals: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    },
    // 3: Top (-Y local, becomes +Y in world)
    {
      positions: [
        -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, -0.5, -0.5, 0.5, -0.5, -0.5,
      ],
      normals: [0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0],
    },
    // 4: Front (+Z)
    {
      positions: [
        -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5,
      ],
      normals: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    },
    // 5: Back (-Z)
    {
      positions: [
        0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, -0.5, -0.5, -0.5,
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

  // All faces use immutable geometry. Tint and repeat belong to the material.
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
      indices: new Uint16Array(
        isInvertedWinding ? CCW_QUAD_INDICES : CW_QUAD_INDICES
      ),
      dynamic: false,
    });
    sharedStaticFaceGeometries.set(key, geometry);
    return geometry;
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
    const useRepeat = runtimeObject.shouldRepeatTextureOnFaceAtIndex(faceIndex);
    return runtimeObject
      .getInstanceContainer()
      .getGame()
      .getImageManager()
      .getMaterial3D(runtimeObject.getFaceAtIndexResourceName(faceIndex), {
        useTransparentTexture: runtimeObject.shouldUseTransparentTexture(),
        forceBasicMaterial:
          runtimeObject._materialType ===
          gdjs.Cube3DRuntimeObject.MaterialType.Basic,
        vertexColors: false,
        repeat: useRepeat,
      });
  };

  class Cube3DRuntimeObjectPixiRenderer extends gdjs.RuntimeObject3DRenderer {
    private _cube3DRuntimeObject: gdjs.Cube3DRuntimeObject;
    private _cubeContainer: PIXI3D.Container3D;
    private _faceMeshes: PIXI3D.Mesh3D[];
    private readonly _sources: PIXI3D.BaseMaterial3D[];
    private _tint: number;
    // At most six overrides. Faces using identical textures can share a tint,
    // while a repeated face owns its UV transform independently of other faces.
    private _tinted?: Map<PIXI3D.BaseMaterial3D, PIXI3D.BaseMaterial3D>;
    private _repeated?: Array<PIXI3D.BaseMaterial3D | undefined>;

    constructor(
      runtimeObject: gdjs.Cube3DRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      const container = new PIXI3D.Container3D();
      const shouldOrientateFacesTowardsY =
        runtimeObject.getFacesOrientation() === 'Y';
      const shouldBackFaceBeUpThroughXAxisRotation =
        runtimeObject.getBackFaceUpThroughWhichAxisRotation() === 'X';
      const faceMeshes: PIXI3D.Mesh3D[] = CUBE_FACE_SPECS.map(
        (_spec, index) => {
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
            castShadow:
              runtimeObject._isCastingShadow &&
              runtimeObject.isFaceAtIndexVisible(faceIndex),
            receiveShadow: runtimeObject._isReceivingShadow,
          });
          container.addChild(mesh);
          return mesh;
        }
      );

      super(runtimeObject, instanceContainer, container);
      this._cubeContainer = container;
      this._faceMeshes = faceMeshes;
      this._cube3DRuntimeObject = runtimeObject;
      this._sources = faceMeshes.map((mesh) => mesh.material);
      this._tint = gdjs.rgbOrHexStringToNumber(runtimeObject.getColor());

      this.updateSize();
      this.updatePosition();
      this.updateRotation();
    }

    destroy(): void {
      this._cubeContainer.removeFromParent();
      this._cubeContainer.destroy({
        children: true,
        geometry: false,
        material: false,
      });
      this._faceMeshes.length = 0;
      this._tinted?.forEach((material) => material.destroy());
      this._tinted?.clear();
      if (this._repeated) {
        for (const material of this._repeated) material?.destroy();
        this._repeated.length = 0;
      }
      this._sources.length = 0;
    }

    updateTint() {
      const tint = gdjs.rgbOrHexStringToNumber(
        this._cube3DRuntimeObject.getColor()
      );
      if (this._tint === tint) return;
      this._tint = tint;
      for (let i = 0; i < this._faceMeshes.length; ++i) this._updateMaterial(i);
      if (tint === 0xffffff) {
        this._tinted?.forEach((material) => material.destroy());
        this._tinted?.clear();
      }
    }

    private _updateMaterial(index: number): void {
      const mesh = this._faceMeshes[index];
      const source = this._sources[index];
      const face = meshIndexToFaceIndex[index];
      const object = this._cube3DRuntimeObject;
      const visible = object.isFaceAtIndexVisible(face);
      const repeat = visible && object.shouldRepeatTextureOnFaceAtIndex(face);
      let material = source;
      if (repeat) {
        const repeated = (this._repeated ??= []);
        if (!repeated[index] || repeated[index].destroyed) {
          repeated[index] = source.clone({ baseColor: this._tint });
        }
        material = repeated[index];
        const texture = source.textures?.baseColor;
        if (texture && texture.width && texture.height) {
          const scale = this._cubeContainer.scale;
          const tile = object.getTileScale() || 1;
          const side = index < 2;
          const cap = index === 2 || index === 3;
          const yUp = object.getFacesOrientation() === 'Y';
          const width = side ? (yUp ? scale.z : scale.y) : scale.x;
          const height = cap || (side && !yUp) ? scale.z : scale.y;
          const u = width / (texture.width * tile);
          const v = height / (texture.height * tile);
          // Geometry encodes rotation and flips. Anchor V at the bottom
          // edge so fractional tiles and negative dimensions stay aligned.
          const matrix = material.uvTransform;
          if (!matrix || matrix.a !== u || matrix.d !== v) {
            material.uvTransform = new PIXI.Matrix(u, 0, 0, v, 0, -v);
          }
        }
      } else if (visible && this._tint !== 0xffffff) {
        const tinted = (this._tinted ??= new Map());
        const existing = tinted.get(source);
        if (existing && !existing.destroyed) material = existing;
        else {
          material = source.clone({ baseColor: this._tint });
          tinted.set(source, material);
        }
      }
      if (material !== source && material.baseColor !== this._tint)
        material.baseColor = this._tint;
      if (mesh.material !== material) mesh.material = material;
    }

    updateShadowCasting() {
      const object = this._cube3DRuntimeObject;
      for (let i = 0; i < this._faceMeshes.length; ++i) {
        this._faceMeshes[i].castShadow =
          object._isCastingShadow &&
          object.isFaceAtIndexVisible(meshIndexToFaceIndex[i]);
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
      const previous = this._sources[meshIndex];
      const source = getFaceMaterial(this._cube3DRuntimeObject, faceIndex);
      this._sources[meshIndex] = source;
      // Transparent faces remain pickable but do not write shadow depth.
      faceMesh.castShadow =
        this._cube3DRuntimeObject._isCastingShadow &&
        this._cube3DRuntimeObject.isFaceAtIndexVisible(faceIndex);
      const retired = this._repeated?.[meshIndex];
      if (this._repeated && retired) this._repeated[meshIndex] = undefined;
      this.updateTextureUvMapping(faceIndex);
      retired?.destroy();
      if (this._tinted && !this._sources.includes(previous)) {
        this._tinted.get(previous)?.destroy();
        this._tinted.delete(previous);
      }
    }

    updateSize(): void {
      super.updateSize();
      this.updateTextureUvMapping();
    }

    updateTextureUvMapping(faceIndex?: number) {
      const scale = this._cubeContainer.scale;
      const inverted = scale.x * scale.y * scale.z < 0;
      const yUp = this._cube3DRuntimeObject.getFacesOrientation() === 'Y';
      const backX =
        this._cube3DRuntimeObject.getBackFaceUpThroughWhichAxisRotation() ===
        'X';
      const first =
        faceIndex === undefined ? 0 : faceIndexToMeshIndex[faceIndex];
      const end = faceIndex === undefined ? this._faceMeshes.length : first + 1;
      for (let i = first; i < end; i++) {
        const mesh = this._faceMeshes[i];
        const geometry = getSharedStaticFaceGeometry(i, yUp, backX, inverted);
        if (mesh.geometry !== geometry) mesh.geometry = geometry;
        this._updateMaterial(i);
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
