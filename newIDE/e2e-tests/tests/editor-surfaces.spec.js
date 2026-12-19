const { test, expect } = require("../editor.fixture");
const { createEmptyProject } = require("../create-project");

test("casts against editor 3D boxes and 2D sprites without launching Game", async ({
  editor,
}) => {
  await createEmptyProject(editor, "Surface queries");
  const { page } = editor;
  const results = await page.evaluate(async () => {
    const { resolveScope } = await import("/src/EditorFunctions/Scope.ts");
    const { raycastSurfaces } =
      await import("/src/EditorFunctions/SurfaceRaycast.ts");
    const project = globalThis.gd.ProjectHelper.createNewGDJSProject();
    try {
      const layout = project.insertNewLayout("Room", 0);
      layout.getLayerAt(0).setRenderingType("3d");
      layout
        .getObjects()
        .insertNewObject(project, "Scene3D::Cube3DObject", "Box", 0);
      const box = layout.getInitialInstances().insertNewInitialInstance();
      box.setObjectName("Box");
      box.setX(100);
      box.setY(200);
      box.setZ(10);
      box.setHasCustomSize(true);
      box.setHasCustomDepth(true);
      box.setCustomWidth(40);
      box.setCustomHeight(80);
      box.setCustomDepth(20);
      const scope = resolveScope(project, {
        type: "scene",
        scene_name: "Room",
      });
      if (!scope.success) throw new Error(scope.message);
      const cast = () =>
        raycastSurfaces({
          project,
          scope,
          mode: "3d",
          rays: [
            { from: [120, 240, 100], to: [120, 240, 0] },
            { from: [120, 0, 20], to: [120, 300, 20] },
            { from: [170, 240, 100], to: [170, 240, 0] },
          ],
          includedObjectNames: ["Box"],
          excludedObjectNames: [],
          excludedInstanceUuids: [],
        });
      const before = await cast();
      box.setZ(50);
      const after = await cast();
      const { dropInstancesOnSurfaces } =
        await import("/src/EditorFunctions/Surfaces.ts");
      const falling = layout.getInitialInstances().insertNewInitialInstance();
      falling.setObjectName("Box");
      falling.setX(100);
      falling.setY(200);
      falling.setZ(130);
      falling.setHasCustomSize(true);
      falling.setHasCustomDepth(true);
      falling.setCustomWidth(40);
      falling.setCustomHeight(80);
      falling.setCustomDepth(20);
      const changes = [];
      const drop = await dropInstancesOnSurfaces({
        project,
        resolvedScope: scope,
        sendChangesToEditor: () => changes.push("sync"),
        editorCallbacks: { onOpenLayout: (name) => changes.push(name) },
        instances: [falling],
        mode: "3d",
        surfaceOptions: {
          up: "z",
          includedObjectNames: null,
          excludedObjectNames: [],
        },
        areInstancesPlacedByBrush: false,
        isFromAboveEverything: true,
        getInstanceSize: (i) => [
          i.getCustomWidth(),
          i.getCustomHeight(),
          i.getCustomDepth(),
        ],
        objectSizeInfo: {
          width: 40,
          height: 80,
          depth: 20,
          originX: 0,
          originY: 0,
          originZ: 0,
        },
      });
      if (!drop.success) throw new Error(drop.message);
      const droppedZ = falling.getZ();
      // Use a previously unseen image so querying its natural size requires loading.
      const gd = globalThis.gd;
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 32;
      const resource = new gd.ImageResource();
      resource.setName("SurfaceTexture");
      resource.setFile(canvas.toDataURL());
      project.getResourcesManager().addResource(resource);
      resource.delete();
      layout.getLayerAt(0).setRenderingType("2d");
      const platform = layout
        .getObjects()
        .insertNewObject(project, "Sprite", "Platform", 1);
      const frame = new gd.Sprite();
      frame.setImageName("SurfaceTexture");
      frame.setFullImageCollisionMask(true);
      const animation = new gd.Animation();
      animation.setDirectionsCount(1);
      animation.getDirection(0).addSprite(frame);
      gd.asSpriteConfiguration(platform.getConfiguration())
        .getAnimations()
        .addAnimation(animation);
      animation.delete();
      frame.delete();
      const instance = layout.getInitialInstances().insertNewInitialInstance();
      instance.setObjectName("Platform");
      instance.setY(100);
      const cast2D = (xs) =>
        raycastSurfaces({
          project,
          scope,
          mode: "2d",
          rays: xs.map((x) => ({ from: [x, 0, 0], to: [x, 200, 0] })),
          includedObjectNames: ["Platform"],
          excludedObjectNames: [],
          excludedInstanceUuids: [],
        });
      const planar = await cast2D([63, 65]);
      const sprite = gd
        .asSpriteConfiguration(platform.getConfiguration())
        .getAnimations()
        .getAnimation(0)
        .getDirection(0)
        .getSprite(0);
      sprite.setFullImageCollisionMask(false);
      const slope = new gd.Polygon2d();
      for (const [x, y] of [
        [0, 0],
        [64, 32],
        [0, 32],
      ]) {
        const vertex = new gd.Vector2f();
        vertex.x = x;
        vertex.y = y;
        slope.getVertices().push_back(vertex);
        vertex.delete();
      }
      sprite.getCustomCollisionMask().push_back(slope);
      slope.delete();
      const custom = await cast2D([16, 48]);
      return {
        before: before.hits,
        after: after.hits,
        planar: planar.hits,
        custom: custom.hits,
        droppedZ,
        changes,
      };
    } finally {
      project.delete();
    }
  });
  const { before, after, planar, custom, droppedZ, changes } = results;
  expect(changes).toEqual(["sync", "Room"]);
  expect(droppedZ).toBeCloseTo(70);
  expect(before[0]).toMatchObject({ objectName: "Box", z: 30 });
  expect(before[1]).toMatchObject({ objectName: "Box", y: 200 });
  expect(before[2]).toBeNull();
  expect(after[0].z).toBeCloseTo(70);
  expect(after[1]).toBeNull();
  expect(planar[0]).toMatchObject({ objectName: "Platform", y: 100 });
  expect(planar[1]).toBeNull();
  expect(custom[0].y).toBeCloseTo(108);
  expect(custom[1].y).toBeCloseTo(124);
  await expect(page.locator('iframe[title="Play scene"]')).toHaveCount(0);
});

test("uses child surfaces and the loaded 3D sprite origin in events-based objects", async ({
  editor,
}) => {
  await createEmptyProject(editor, "Events-based surfaces");
  const { page } = editor;
  const results = await page.evaluate(async () => {
    const { resolveScope } = await import("/src/EditorFunctions/Scope.ts");
    const { raycastSurfaces } =
      await import("/src/EditorFunctions/SurfaceRaycast.ts");
    const gd = globalThis.gd;
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const layout = project.insertNewLayout("Room", 0);
      const scope = resolveScope(project, {
        type: "scene",
        scene_name: "Room",
      });
      if (!scope.success) throw new Error(scope.message);
      const definitions = project
        .insertNewEventsFunctionsExtension("Surfaces", 0)
        .getEventsBasedObjects();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 80;
      function addFrame(animations, name, originX) {
        const resource = new gd.ImageResource();
        resource.setName(name);
        resource.setFile(canvas.toDataURL());
        project.getResourcesManager().addResource(resource);
        resource.delete();
        const frame = new gd.Sprite();
        frame.setImageName(name);
        frame.getOrigin().setX(originX);
        frame.setFullImageCollisionMask(true);
        const animation = new gd.Animation();
        animation.setDirectionsCount(1);
        animation.getDirection(0).addSprite(frame);
        animations.addAnimation(animation);
        animation.delete();
        frame.delete();
      }
      function insert(name) {
        const object = layout
          .getObjects()
          .insertNewObject(project, "Surfaces::" + name, name, 0);
        const instance = layout
          .getInitialInstances()
          .insertNewInitialInstance();
        instance.setObjectName(name);
        return { object, instance };
      }
      const cast = async (mode, name, rays) => {
        layout.getLayerAt(0).setRenderingType(mode);
        const { hits } = await raycastSurfaces({
          project,
          scope,
          mode,
          rays,
          includedObjectNames: [name],
          excludedObjectNames: [],
          excludedInstanceUuids: [],
        });
        return hits;
      };
      const billboard = definitions.insertNew("Billboard", 0);
      billboard.markAsRenderedIn3D(true);
      billboard.markAsAnimatable(true);
      billboard.makAsUsingLegacyInstancesRenderer(false);
      const { object } = insert("Billboard");
      addFrame(
        gd
          .asCustomObjectConfiguration(object.getConfiguration())
          .getAnimations(),
        "BillboardImage",
        40,
      );
      const cast3D = () =>
        cast(
          "3d",
          "Billboard",
          [-35, 35, 45].map((x) => ({ from: [x, 10, 100], to: [x, 10, -100] })),
        );
      const first = await cast3D();
      const cached = await cast3D();

      const bridge = definitions.insertNew("Bridge", 1);
      bridge.makAsUsingLegacyInstancesRenderer(false);
      const variant = bridge.getDefaultVariant();
      variant.setAreaMinX(0);
      variant.setAreaMinY(0);
      variant.setAreaMaxX(100);
      variant.setAreaMaxY(100);
      const child = variant
        .getObjects()
        .insertNewObject(project, "Sprite", "Platform", 0);
      addFrame(
        gd.asSpriteConfiguration(child.getConfiguration()).getAnimations(),
        "PlatformImage",
        0,
      );
      for (const x of [0, 80]) {
        const part = variant.getInitialInstances().insertNewInitialInstance();
        part.setObjectName("Platform");
        part.setX(x);
        part.setY(20);
        part.setHasCustomSize(true);
        part.setCustomWidth(20);
        part.setCustomHeight(20);
      }
      const { instance } = insert("Bridge");
      instance.setX(30);
      instance.setY(10);
      const planar = await cast(
        "2d",
        "Bridge",
        [40, 80, 120].map((x) => ({ from: [x, 0, 0], to: [x, 200, 0] })),
      );
      return { first, cached, planar, uuid: instance.getPersistentUuid() };
    } finally {
      project.delete();
    }
  });
  expect(results.first.map(Boolean)).toEqual([true, true, false]);
  expect(results.cached).toEqual(results.first);
  const platform = { objectName: "Bridge", instanceUuid: results.uuid, y: 30 };
  expect(results.planar[0]).toMatchObject(platform);
  expect(results.planar[1]).toBeNull();
  expect(results.planar[2]).toMatchObject(platform);
  await expect(page.locator('iframe[title="Play scene"]')).toHaveCount(0);
});
