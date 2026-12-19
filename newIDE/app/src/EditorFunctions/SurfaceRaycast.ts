import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import { Polygon, raycastClosestMesh } from 'gdjs-editor-raycast';
import ObjectsRenderingService from '../ObjectsRendering/ObjectsRenderingService';
import Rendered3DInstance from '../ObjectsRendering/Renderers/Rendered3DInstance';
import RenderedCustomObjectInstance from '../ObjectsRendering/Renderers/RenderedCustomObjectInstance';
import LegacyRenderedCustomObjectInstance from '../ObjectsRendering/Renderers/LegacyRenderedCustomObjectInstance';
import RenderedSpriteInstance from '../ObjectsRendering/Renderers/RenderedSpriteInstance';
import getObjectByName from '../Utils/GetObjectByName';
import { getInstancesInLayoutForLayer } from '../Utils/Layout';
import type { ResolvedScope } from './Scope';

type Point = [number, number];
export type SurfaceRay = {
  from: [number, number, number];
  to: [number, number, number];
  excludedInstanceUuid?: string;
};
export type SurfaceHit = {
  x: number;
  y: number;
  z: number;
  objectName: string;
  instanceUuid: string | null;
};
export type SurfaceQuery = {
  project: gdProject;
  scope: ResolvedScope;
  mode: '2d' | '3d';
  rays: SurfaceRay[];
  includedObjectNames: string[] | null;
  excludedObjectNames: string[];
  excludedInstanceUuids: string[];
};
export type SurfaceResult = { hits: Array<SurfaceHit | null> };
type Renderer = ReturnType<
  typeof ObjectsRenderingService.createNewInstanceRenderer
>;

function polygonsOf(renderer: Renderer): Point[][] {
  // Each child contributes its own masks, but hits belong to the scene instance.
  if (
    renderer instanceof RenderedCustomObjectInstance ||
    renderer instanceof LegacyRenderedCustomObjectInstance
  ) {
    const polygons: Point[][] = [];
    for (const child of renderer.getRenderedChildren()) {
      polygons.push(...polygonsOf(child));
    }
    return polygons;
  }
  if (renderer instanceof RenderedSpriteInstance && renderer._sprite) {
    const sprite = renderer._pixiObject;
    if (!sprite) return [];
    const toScenePoint = (x: number, y: number): Point => {
      const point = sprite.toGlobal({
        x: x - renderer._centerX,
        y: y - renderer._centerY,
      });
      return [point.x, point.y];
    };
    if (renderer._sprite.isFullImageCollisionMask()) {
      const { width, height } = sprite.texture.frame;
      return [
        [
          toScenePoint(0, 0),
          toScenePoint(width, 0),
          toScenePoint(width, height),
          toScenePoint(0, height),
        ],
      ];
    }
    const polygons = renderer._sprite.getCustomCollisionMask();
    const result: Point[][] = [];
    for (let i = 0; i < polygons.size(); i++) {
      const vertices = polygons.at(i).getVertices();
      const points: Point[] = [];
      for (let j = 0; j < vertices.size(); j++) {
        const vertex = vertices.at(j);
        points.push(toScenePoint(vertex.x, vertex.y));
      }
      result.push(points);
    }
    return result;
  }
  const instance = renderer.getInstance();
  const cx = renderer.getCenterX(),
    cy = renderer.getCenterY();
  const angle = (instance.getAngle() * Math.PI) / 180;
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  const x = instance.getX() - renderer.getOriginX() + cx,
    y = instance.getY() - renderer.getOriginY() + cy;
  const width = renderer.getWidth(),
    height = renderer.getHeight();
  return [
    [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ].map(([u, v]): Point => {
      const point = renderer._pixiContainer.toGlobal({
        x: x + (u - cx) * cos - (v - cy) * sin,
        y: y + (u - cx) * sin + (v - cy) * cos,
      });
      return [point.x, point.y];
    }),
  ];
}

function makePolygon(vertices: Point[]): Polygon {
  const polygon = new Polygon();
  polygon.vertices = vertices;
  return polygon;
}

type Candidate = {
  objectName: string;
  instanceUuid: string;
  renderer: Renderer;
};
export async function raycastSurfaces(
  query: SurfaceQuery
): Promise<SurfaceResult> {
  const { project, scope, mode, rays } = query;
  const { initialInstances, layersContainer } = scope;
  if (!initialInstances || !layersContainer)
    throw new Error('No instance container in ' + scope.label);
  const included =
    query.includedObjectNames && new Set(query.includedObjectNames);
  const excluded = new Set(query.excludedObjectNames),
    ignored = new Set(query.excludedInstanceUuids);
  const root = new PIXI.Container();
  const world = mode === '3d' ? new PIXI3D.Container3D() : null;
  const candidates: Candidate[] = [];
  try {
    // A detached renderer tree includes off-screen instances and sees edits
    // from earlier operations without depending on viewport culling or focus.
    for (let i = 0; i < layersContainer.getLayersCount(); i++) {
      const layer = layersContainer.getLayerAt(i);
      if (!layer.getVisibility() || layer.getRenderingType() !== mode) continue;
      for (const instance of getInstancesInLayoutForLayer(
        initialInstances,
        layer.getName()
      )) {
        const objectName = instance.getObjectName(),
          instanceUuid = instance.getPersistentUuid();
        if (
          (included && !included.has(objectName)) ||
          excluded.has(objectName) ||
          ignored.has(instanceUuid)
        )
          continue;
        const object = getObjectByName(
          scope.globalObjectsContainer ?? null,
          scope.objectsContainer,
          objectName
        );
        if (!object) continue;
        const renderer = ObjectsRenderingService.createNewInstanceRenderer(
          project,
          instance,
          object.getConfiguration(),
          root,
          world
        );
        candidates.push({ objectName, instanceUuid, renderer });
        renderer.update();
      }
    }
    await Promise.all(
      candidates.map(({ renderer }) => renderer.waitForGeometry())
    );
    const targets = candidates.map(({ renderer, ...identity }) => {
      renderer.update();
      return {
        ...identity,
        node:
          renderer instanceof Rendered3DInstance
            ? renderer.get3DObject()
            : null,
        polygons: mode === '2d' ? polygonsOf(renderer).map(makePolygon) : [],
      };
    });
    const ray = new PIXI3D.Ray();
    const hits = rays.map(({ from, to, excludedInstanceUuid }) => {
      let distance = Infinity;
      if (mode === '3d') {
        ray.origin.set(...from);
        ray.direction.set(...to).subtract(ray.origin);
        distance = ray.direction.magnitude();
        if (!distance) return null;
        ray.direction.divideScalar(distance);
      }
      let closest: SurfaceHit | null = null;
      let closestSquaredDistance = Infinity;
      for (const { node, polygons, objectName, instanceUuid } of targets) {
        if (instanceUuid && instanceUuid === excludedInstanceUuid) continue;
        if (mode === '2d') {
          for (const polygon of polygons) {
            // The engine reuses its result object, so copy the coordinates now.
            const hit = Polygon.raycastTest(
              polygon,
              from[0],
              from[1],
              to[0],
              to[1]
            );
            if (!hit.collision || hit.closeSqDist >= closestSquaredDistance)
              continue;
            closestSquaredDistance = hit.closeSqDist;
            closest = {
              x: hit.closeX,
              y: hit.closeY,
              z: 0,
              objectName,
              instanceUuid,
            };
          }
        } else if (node) {
          // Editor meshes already use scene pixels and a positive Y axis.
          const hit = raycastClosestMesh(ray, node, distance);
          if (hit && (!closest || hit.distance < distance)) {
            distance = hit.distance;
            const { x, y, z } = hit.point;
            closest = { x, y, z, objectName, instanceUuid };
          }
        }
      }
      return closest;
    });
    return { hits };
  } finally {
    for (const { renderer } of candidates) renderer.onRemovedFromScene();
    world?.destroy({ children: true });
    root.destroy({ children: true });
  }
}
