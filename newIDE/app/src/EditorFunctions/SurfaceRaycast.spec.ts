import * as PIXI from 'pixi.js';
import PixiResourcesLoader from '../ObjectsRendering/PixiResourcesLoader';
import { Polygon } from 'gdjs-editor-raycast';
import * as PIXI3D from '@pixi/3d';
import ObjectsRenderingService from '../ObjectsRendering/ObjectsRenderingService';
import Rendered3DInstance from '../ObjectsRendering/Renderers/Rendered3DInstance';
import { resolveScope } from './Scope';
import { raycastSurfaces, type SurfaceQuery } from './SurfaceRaycast';

class Platform extends Rendered3DInstance {
  update() {
    if (!this._object3D) {
      this._object3D = new PIXI3D.Mesh3D({
        geometry: new PIXI3D.CubeGeometry(),
      });
      this._container3D?.addChild(this._object3D);
    }
    this._object3D.position.set(40, 80, this.getInstance().getZ());
  }
}

it('hits the nearest visible editor mesh and excludes the source of each ray', async () => {
  const project = global.gd.ProjectHelper.createNewGDJSProject();
  const scene = project.insertNewLayout('Room', 0);
  scene.getLayerAt(0).setRenderingType('3d');
  const type = 'Sprite';
  ObjectsRenderingService.registerInstance3DRenderer(type, Platform);
  try {
    scene.getObjects().insertNewObject(project, type, 'Platform', 0);
    const objects = [10, 50].map((z) => {
      const i = scene.getInitialInstances().insertNewInitialInstance();
      i.setObjectName('Platform');
      i.setZ(z);
      return i;
    });
    const scope = resolveScope(project, { type: 'scene', scene_name: 'Room' });
    if (!scope.success) throw Error(scope.message);
    const request: SurfaceQuery = {
      project,
      scope,
      mode: '3d',
      includedObjectNames: null,
      excludedObjectNames: [],
      excludedInstanceUuids: [],
      rays: [
        { from: [40, 80, 100], to: [40, 80, 0] },
        {
          from: [40, 80, 100],
          to: [40, 80, 0],
          excludedInstanceUuid: objects[1].getPersistentUuid(),
        },
        { from: [40, 80, 100], to: [40, 80, 60] },
        { from: [40, -80, 100], to: [40, -80, 0] },
      ],
    };
    const { hits } = await raycastSurfaces(request);
    expect(hits[0]?.instanceUuid).toBe(objects[1].getPersistentUuid());
    expect(hits[0]?.z).toBeGreaterThan(50);
    expect(hits[1]?.instanceUuid).toBe(objects[0].getPersistentUuid());
    expect(hits.slice(2)).toEqual([null, null]);
    scene.getLayerAt(0).setVisibility(false);
    expect((await raycastSurfaces(request)).hits).toEqual([
      null,
      null,
      null,
      null,
    ]);
  } finally {
    delete ObjectsRenderingService.renderers3D[type];
    project.delete();
  }
});

it('intersects sloped and collinear collision mask edges within the segment', () => {
  const mask = new Polygon();
  mask.vertices = [
    [0, 20],
    [40, 40],
    [0, 60],
  ];
  expect(Polygon.raycastTest(mask, 10, 0, 10, 100)).toMatchObject({
    collision: true,
    closeY: 25,
  });
  expect(Polygon.raycastTest(mask, 10, 0, 10, 24).collision).toBe(false);
  expect(Polygon.raycastTest(mask, 0, 30, 0, 55)).toMatchObject({
    collision: true,
    closeY: 30,
  });
});

describe('surfaces of events-based objects', () => {
  const gd = global.gd;
  let project: gdProject;
  let texture: PIXI.Texture;

  beforeEach(() => {
    project = gd.ProjectHelper.createNewGDJSProject();
    texture = new PIXI.Texture({
      source: new PIXI.BufferImageSource({
        resource: new Uint8Array(4 * 80 * 80),
        width: 80,
        height: 80,
      }),
    });
    jest.spyOn(PixiResourcesLoader, 'getPIXITexture').mockReturnValue(texture);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    project.delete();
    texture.destroy(true);
  });

  function setup(mode: SurfaceQuery['mode']) {
    const definition = project
      .insertNewEventsFunctionsExtension('Test', 0)
      .getEventsBasedObjects()
      .insertNew('Bridge', 0);
    definition.markAsRenderedIn3D(mode === '3d');
    definition.markAsAnimatable(mode === '3d');
    definition.makAsUsingLegacyInstancesRenderer(false);
    const variant = definition.getDefaultVariant();
    variant.setAreaMinX(0);
    variant.setAreaMinY(0);
    variant.setAreaMaxX(100);
    variant.setAreaMaxY(100);

    const scene = project.insertNewLayout('Room', 0);
    scene.getLayerAt(0).setRenderingType(mode);
    const children = variant.getObjects();
    if (mode === '2d') {
      children.insertNewObject(project, 'Sprite', 'Platform', 0);
      for (const x of [0, 80]) {
        const child = variant.getInitialInstances().insertNewInitialInstance();
        child.setObjectName('Platform');
        child.setX(x);
        child.setY(20);
        child.setHasCustomSize(true);
        child.setCustomWidth(20);
        child.setCustomHeight(20);
      }
    }
    const object = scene
      .getObjects()
      .insertNewObject(project, 'Test::Bridge', 'Bridge', 0);
    const animations =
      mode === '3d'
        ? gd
            .asCustomObjectConfiguration(object.getConfiguration())
            .getAnimations()
        : gd
            .asSpriteConfiguration(
              children.getObject('Platform').getConfiguration()
            )
            .getAnimations();
    const animation = new gd.Animation();
    animation.setDirectionsCount(1);
    const sprite = new gd.Sprite();
    sprite.setImageName('BridgeImage');
    sprite.setFullImageCollisionMask(true);
    if (mode === '3d') sprite.getOrigin().setX(40);
    animation.getDirection(0).addSprite(sprite);
    animations.addAnimation(animation);
    sprite.delete();
    animation.delete();

    const instance = scene.getInitialInstances().insertNewInitialInstance();
    instance.setObjectName('Bridge');
    const scope = resolveScope(project, { type: 'scene', scene_name: 'Room' });
    if (!scope.success) throw new Error(scope.message);
    const query: SurfaceQuery = {
      project,
      scope,
      mode,
      includedObjectNames: ['Bridge'],
      excludedObjectNames: [],
      excludedInstanceUuids: [],
      rays: [],
    };
    return { instance, query, animations };
  }

  it('keeps gaps between child masks and reports the parent identity after transformation', async () => {
    const { query, instance } = setup('2d');
    const cast = async (xs: number[]) => {
      query.rays = xs.map((x) => ({ from: [x, -1, 0], to: [x, 300, 0] }));
      const { hits } = await raycastSurfaces(query);
      return hits;
    };
    const hits = await cast([10, 50, 90]);
    expect(hits.map((hit) => hit?.y ?? null)).toEqual([20, null, 20]);
    expect(hits[0]).toMatchObject({
      objectName: 'Bridge',
      instanceUuid: instance.getPersistentUuid(),
    });
    instance.setX(30);
    instance.setY(10);
    instance.setHasCustomSize(true);
    instance.setCustomWidth(200);
    instance.setCustomHeight(200);
    const scaled = await cast([50, 130, 210]);
    expect(scaled.map((hit) => hit?.y ?? null)).toEqual([50, null, 50]);
    instance.setAngle(90);
    const rotated = await cast([170, 130]);
    expect(rotated[0]?.y).toBeCloseTo(10);
    expect(rotated[1]).toBeNull();
  });

  it('transforms each child collision mask into scene coordinates', async () => {
    const { query, instance, animations } = setup('2d');
    const frame = animations.getAnimation(0).getDirection(0).getSprite(0);
    frame.setFullImageCollisionMask(false);
    const slope = new gd.Polygon2d();
    for (const [x, y] of [
      [0, 0],
      [80, 80],
      [0, 80],
    ]) {
      const vertex = new gd.Vector2f();
      vertex.x = x;
      vertex.y = y;
      slope.getVertices().push_back(vertex);
      vertex.delete();
    }
    frame.getCustomCollisionMask().push_back(slope);
    slope.delete();
    instance.setX(30);
    instance.setY(10);
    query.rays = [35, 80, 125].map((x) => ({
      from: [x, 0, 0],
      to: [x, 200, 0],
    }));
    const { hits } = await raycastSurfaces(query);
    expect(hits[0]?.y).toBeCloseTo(35);
    expect(hits[1]).toBeNull();
    expect(hits[2]?.y).toBeCloseTo(45);
  });

  it('uses the 3D sprite origin for both delayed and cached materials', async () => {
    const { query } = setup('3d');
    query.rays = [10, 60].map((x) => ({
      from: [x, 10, 100],
      to: [x, 10, -100],
    }));
    const material = new PIXI3D.FlatMaterial({ baseColorTexture: texture });
    let resolveMaterial!: (m: PIXI3D.FlatMaterial) => void;
    const pending = new Promise<PIXI3D.FlatMaterial>((resolve) => {
      resolveMaterial = resolve;
    });
    jest.spyOn(PixiResourcesLoader, 'get3DMaterial').mockReturnValue(pending);
    try {
      const first = raycastSurfaces(query);
      await new Promise<void>((resolve) => setImmediate(resolve));
      resolveMaterial(material);
      for (const result of [await first, await raycastSurfaces(query)]) {
        expect(result.hits.map(Boolean)).toEqual([true, false]);
      }
    } finally {
      material.destroy();
    }
  });
});
