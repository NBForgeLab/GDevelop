import * as PIXI3D from '@pixi/3d';
import { computeWorldBoundingBox, setNodeRotationZYX } from './Pixi3DMath';

/**
 * The bounding box of a 3D model, as the editor and the game engine measure it:
 * the model rotated as its object configures it, and the origin of the model
 * kept inside the box when the object is positioned by it (a model can be one
 * face of a cube, and the inside stays part of the object).
 *
 * The same measure is done by `gdjs.Model3DRuntimeObject3DRenderer`
 * (`stretchNodeIntoUnitaryCube`) and by `Model3DRendered2DInstance` in
 * `Extensions/3D/JsExtension.js`: keep them identical.
 *
 * `container3D` is rotated and put back as it was.
 */
export const getModel3DBoundingBox = (
  container3D: PIXI3D.Container3D,
  {
    rotationX,
    rotationY,
    rotationZ,
    keepsModelOrigin,
  }: {
    rotationX: number;
    rotationY: number;
    rotationZ: number;
    // True when the object is positioned by the origin of the model itself
    // (`originLocation` = `ModelOrigin`), the only location that is not a
    // point of the box.
    keepsModelOrigin: boolean;
  }
): PIXI3D.Box => {
  const savedQuat = container3D.quaternion.clone();
  let boundingBox: PIXI3D.Box;
  try {
    setNodeRotationZYX(
      container3D,
      (rotationX * Math.PI) / 180,
      (rotationY * Math.PI) / 180,
      (rotationZ * Math.PI) / 180
    );
    boundingBox = computeWorldBoundingBox(container3D, new PIXI3D.Box(), true);
  } finally {
    // A measurement that throws must not leave the model rotated: it is
    // shared with everything else showing it.
    container3D.quaternion.copyFrom(savedQuat);
  }

  if (keepsModelOrigin) {
    boundingBox.expandByPoint({ x: 0, y: 0, z: 0 });
  }
  return boundingBox;
};
