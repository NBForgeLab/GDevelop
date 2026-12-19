declare module 'gdjs-editor-raycast' {
  import type { Ray, Container3D, Vector3 } from '@pixi/3d';
  export class Polygon {
    vertices: Array<[number, number]>;
    static raycastTest(
      polygon: Polygon,
      startX: number,
      startY: number,
      endX: number,
      endY: number
    ): {
      collision: boolean;
      closeX: number;
      closeY: number;
      closeSqDist: number;
    };
  }
  export function raycastClosestMesh(
    ray: Ray,
    root: Container3D,
    maxDistance: number
  ): { point: Vector3; distance: number } | null;
}
