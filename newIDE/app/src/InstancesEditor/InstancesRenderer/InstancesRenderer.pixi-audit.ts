/** @jest-environment jsdom */

import type * as PixiType from 'pixi.js';
import type * as Pixi3DType from '@pixi/3d';
import type InstancesRendererType from './index';
import type ViewPositionType from '../ViewPosition';

if (typeof global.TextDecoder === 'undefined') {
  const nodeUtil = require('util');
  (global as unknown as Record<string, unknown>).TextDecoder =
    nodeUtil.TextDecoder;
  (global as unknown as Record<string, unknown>).TextEncoder =
    nodeUtil.TextEncoder;
}

if (!(global as unknown as Record<string, unknown>).gd) {
  (global as unknown as Record<string, unknown>).gd = {
    InitialInstanceJSFunctor: class {
      invoke = () => {};
      delete() {}
    },
  };
} else if (
  !(global as unknown as { gd: { InitialInstanceJSFunctor?: unknown } }).gd
    .InitialInstanceJSFunctor
) {
  (
    global as unknown as { gd: { InitialInstanceJSFunctor?: unknown } }
  ).gd.InitialInstanceJSFunctor = class {
    invoke = () => {};
    delete() {}
  };
}

const PIXI = require('pixi.js') as typeof PixiType;
const PIXI3D = require('@pixi/3d') as typeof Pixi3DType;
const InstancesRenderer = (
  require('./index') as {
    default: typeof InstancesRendererType;
  }
).default;
const LayerRenderer = (
  require('./LayerRenderer') as {
    default: typeof import('./LayerRenderer').default;
  }
).default;

const makeMockLayer = (
  name: string,
  { visible = true, is3D = false }: { visible?: boolean; is3D?: boolean } = {}
) =>
  ({
    getName: () => name,
    getVisibility: () => visible,
    isLocked: () => false,
    getCamera3DFieldOfView: () => 45,
    getRenderingType: () => (is3D ? '2d+3d' : '2d'),
  }) as unknown as gdLayer;

const makeMockLayersContainer = (layers: gdLayer[]) =>
  ({
    getLayersCount: () => layers.length,
    getLayerAt: (index: number) => layers[index],
  }) as unknown as gdLayersContainer;

const makeMockProject = () =>
  ({
    getScaleMode: () => 'linear',
  }) as unknown as gdProject;

const makeMockLayout = () =>
  ({
    getBackgroundColorRed: () => 10,
    getBackgroundColorGreen: () => 20,
    getBackgroundColorBlue: () => 30,
  }) as unknown as gdLayout;

const makeMockInstances = () =>
  ({
    iterateOverInstancesWithZOrdering: () => {},
  }) as unknown as gdInitialInstancesContainer;

const makeMockObjectsContainer = () => ({}) as unknown as gdObjectsContainer;

const makeMockViewPosition = () =>
  ({
    getWidth: () => 800,
    getHeight: () => 600,
    toSceneCoordinates: (x: number, y: number): [number, number] => [x, y],
    applyTransformationToPixi: () => {},
    applyTransformationTo3D: jest.fn(),
  }) as unknown as ViewPositionType;

describe('InstancesRenderer unified PixiJS v8 Render Graph audit', () => {
  it('renders the unified stage in a single pixiRenderer.render() call without alpha=0 container hacks', () => {
    const base2DLayer = makeMockLayer('Base2D', { visible: true });
    const world3DLayer = makeMockLayer('World3D', {
      visible: true,
      is3D: true,
    });
    const layersContainer = makeMockLayersContainer([
      base2DLayer,
      world3DLayer,
    ]);

    const noop = () => {};
    const viewPosition = makeMockViewPosition();
    const instancesRenderer = new InstancesRenderer({
      project: makeMockProject(),
      instances: makeMockInstances(),
      layersContainer,
      globalObjectsContainer: null,
      objectsContainer: makeMockObjectsContainer(),
      layout: makeMockLayout(),
      viewPosition,
      onInstanceClicked: noop,
      onInstanceRightClicked: noop,
      onInstanceDoubleClicked: noop,
      onOverInstance: noop,
      onOutInstance: noop,
      onMoveInstance: noop,
      onMoveInstanceEnd: noop,
      onDownInstance: noop,
      onUpInstance: noop,
      showObjectInstancesIn3D: true,
    });

    // No alpha = 0 hit-test wrapper hack on InstancesRenderer root.
    expect(instancesRenderer.getPixiContainer().alpha).toBe(1);
    expect(instancesRenderer.getPixiContainer().sortableChildren).toBe(true);

    const stagePixiContainer = new PIXI.Container();
    const backgroundPixiContainer = new PIXI.Container();
    const instancesPixiContainer = new PIXI.Container();
    const uiPixiContainer = new PIXI.Container();
    stagePixiContainer.addChild(backgroundPixiContainer);
    stagePixiContainer.addChild(instancesPixiContainer);
    stagePixiContainer.addChild(uiPixiContainer);
    instancesPixiContainer.addChild(instancesRenderer.getPixiContainer());

    const recordedRenders: Array<{
      container: PixiType.Container;
      target: unknown;
      clear: boolean | undefined;
      layer2DAlphas: Record<string, number>;
    }> = [];

    const mockRenderer = {
      type: PIXI.RendererType.WEBGL,
      screen: { width: 800, height: 600 },
      resolution: 1,
      background: { color: 0, alpha: 1 },
      render: (options: {
        container: PixiType.Container;
        target?: unknown;
        clear?: boolean;
      }) => {
        const layer2DAlphas: Record<string, number> = {};
        for (const [name, lr] of Object.entries(
          instancesRenderer.layersRenderers
        )) {
          layer2DAlphas[name] = lr.getPixiContainer().alpha;
        }
        recordedRenders.push({
          container: options.container,
          target: options.target,
          clear: options.clear,
          layer2DAlphas,
        });
      },
    } as unknown as PixiType.Renderer;

    instancesRenderer.render(mockRenderer, viewPosition, stagePixiContainer);

    const baseLayerRenderer = instancesRenderer.layersRenderers['Base2D'];
    const layer3DRenderer = instancesRenderer.layersRenderers['World3D'];
    expect(baseLayerRenderer).toBeDefined();
    expect(layer3DRenderer).toBeDefined();

    // Scene editor has one layer container per layer, sorted via zIndex.
    expect(baseLayerRenderer.getLayerContainer().zIndex).toBe(0);
    expect(layer3DRenderer.getLayerContainer().zIndex).toBe(1);
    expect(baseLayerRenderer.getPixiContainer().sortableChildren).toBe(true);

    // View3D sits behind the layer's 2D container with eventMode='none'.
    const view3D = layer3DRenderer.getView3D();
    expect(view3D).toBeInstanceOf(PIXI3D.View3D);
    expect(view3D?.eventMode).toBe('none');
    expect(layer3DRenderer.getLayerContainer().children[0]).toBe(view3D);
    expect(layer3DRenderer.getLayerContainer().children[1]).toBe(
      layer3DRenderer.getPixiContainer()
    );

    // Every visible layer with View3D renders once to its offscreen RenderTexture,
    // followed by a SINGLE stage render call (`stagePixiContainer`).
    const offscreenRenders = recordedRenders.filter((call) => call.target);
    const stageRenders = recordedRenders.filter((call) => !call.target);
    expect(stageRenders).toHaveLength(1);
    expect(stageRenders[0].container).toBe(stagePixiContainer);
    expect(stageRenders[0].clear).toBe(true);
    expect(offscreenRenders).toHaveLength(2);

    // During offscreen RenderTexture pass, each 2D container temporarily has alpha = 1.
    expect(offscreenRenders[0].container).toBe(
      baseLayerRenderer.getPixiContainer()
    );
    expect(offscreenRenders[0].layer2DAlphas['Base2D']).toBe(1);
    expect(offscreenRenders[1].container).toBe(
      layer3DRenderer.getPixiContainer()
    );
    expect(offscreenRenders[1].layer2DAlphas['World3D']).toBe(1);

    // During the single stage render, 2D containers over active View3D stay alpha = 0 for hit-testing.
    expect(stageRenders[0].layer2DAlphas['Base2D']).toBe(0);
    expect(stageRenders[0].layer2DAlphas['World3D']).toBe(0);

    // The 2D plane alone must not trigger a tone curve. Keep the single
    // preview sun outside the instance container so it doesn't count as content.
    expect(baseLayerRenderer.getView3D()?.toneMapping).toBe('none');
    expect(view3D?.toneMapping).toBe('none');
    const instance = new PIXI3D.Container3D();
    layer3DRenderer.getContainer3D()!.addChild(instance);
    layer3DRenderer.render();
    layer3DRenderer.render();
    expect(view3D?.toneMapping).toBe('aces');
    expect(view3D?.exposure).toBe(1);
    expect(view3D?.environment).toMatchObject({
      skyColor: 0xffffff,
      groundColor: 0x7f7f7f,
      intensity: 0.45,
    });
    const suns = view3D!.root.children.filter(
      (node) => node instanceof PIXI3D.DirectionalLight
    );
    expect(suns).toHaveLength(1);
    expect(suns[0]).toMatchObject({ intensity: 1.65 });
    expect(suns[0].position.x).toBeCloseTo(0.383);
    expect(suns[0].position.y).toBeCloseTo(0.663);
    expect(suns[0].position.z).toBeCloseTo(0.643);
    instance.destroy();
    layer3DRenderer.render();
    expect(view3D?.toneMapping).toBe('none');

    // Hiding World3D switches off View3D and avoids unnecessary offscreen render.
    recordedRenders.length = 0;
    instancesRenderer.layersContainer = makeMockLayersContainer([
      base2DLayer,
      makeMockLayer('World3D', { visible: false, is3D: true }),
    ]);
    instancesRenderer.render(mockRenderer, viewPosition, stagePixiContainer);
    expect(recordedRenders.filter((c) => !c.target)).toHaveLength(1);
    expect(recordedRenders.filter((c) => c.target)).toHaveLength(1);
    expect(layer3DRenderer.getView3D()?.visible).toBe(false);

    // Cleanup removes unused layers cleanly.
    instancesRenderer.layersContainer = makeMockLayersContainer([base2DLayer]);
    instancesRenderer.render(mockRenderer, viewPosition, stagePixiContainer);
    expect(instancesRenderer.layersRenderers['World3D']).toBeUndefined();

    instancesRenderer.delete();

    // 2D-only mode (`showObjectInstancesIn3D: false`): no View3D, no offscreen renders, alpha stays 1.
    const instancesRenderer2D = new InstancesRenderer({
      project: makeMockProject(),
      instances: makeMockInstances(),
      layersContainer: makeMockLayersContainer([base2DLayer]),
      globalObjectsContainer: null,
      objectsContainer: makeMockObjectsContainer(),
      layout: makeMockLayout(),
      viewPosition,
      onInstanceClicked: noop,
      onInstanceRightClicked: noop,
      onInstanceDoubleClicked: noop,
      onOverInstance: noop,
      onOutInstance: noop,
      onMoveInstance: noop,
      onMoveInstanceEnd: noop,
      onDownInstance: noop,
      onUpInstance: noop,
      showObjectInstancesIn3D: false,
    });
    const container2D = new PIXI.Container();
    container2D.addChild(instancesRenderer2D.getPixiContainer());
    stagePixiContainer.addChild(container2D);
    recordedRenders.length = 0;

    instancesRenderer2D.render(mockRenderer, viewPosition, stagePixiContainer);
    expect(recordedRenders).toHaveLength(1);
    expect(recordedRenders[0].container).toBe(stagePixiContainer);
    expect(
      instancesRenderer2D.layersRenderers['Base2D'].getPixiContainer().alpha
    ).toBe(1);

    instancesRenderer2D.delete();
    stagePixiContainer.destroy({ children: true });
  });

  it('InstancesRenderer.delete() is idempotent and does not double-delete InitialInstanceJSFunctor', () => {
    const gdObj = (
      global as unknown as {
        gd: {
          InitialInstanceJSFunctor: {
            prototype: { delete: () => void };
          };
        };
      }
    ).gd;
    const originalDelete = gdObj.InitialInstanceJSFunctor.prototype.delete;
    const deletedFunctors = new Set<unknown>();
    let doubleDeleteDetected = false;
    let totalDeletes = 0;

    const deleteSpy = jest
      .spyOn(gdObj.InitialInstanceJSFunctor.prototype, 'delete')
      .mockImplementation(function (this: unknown) {
        totalDeletes++;
        if (deletedFunctors.has(this)) {
          doubleDeleteDetected = true;
          throw new Error('WASM double-delete on gd.InitialInstanceJSFunctor');
        }
        deletedFunctors.add(this);
        return originalDelete.call(this);
      });

    try {
      const base2DLayer = makeMockLayer('Base2D', { visible: true });
      const world3DLayer = makeMockLayer('World3D', {
        visible: true,
        is3D: true,
      });
      const layersContainer = makeMockLayersContainer([
        base2DLayer,
        world3DLayer,
      ]);
      const noop = () => {};
      const viewPosition = makeMockViewPosition();
      const instancesRenderer = new InstancesRenderer({
        project: makeMockProject(),
        instances: makeMockInstances(),
        layersContainer,
        globalObjectsContainer: null,
        objectsContainer: makeMockObjectsContainer(),
        layout: makeMockLayout(),
        viewPosition,
        onInstanceClicked: noop,
        onInstanceRightClicked: noop,
        onInstanceDoubleClicked: noop,
        onOverInstance: noop,
        onOutInstance: noop,
        onMoveInstance: noop,
        onMoveInstanceEnd: noop,
        onDownInstance: noop,
        onUpInstance: noop,
        showObjectInstancesIn3D: true,
      });

      const stagePixiContainer = new PIXI.Container();
      stagePixiContainer.addChild(instancesRenderer.getPixiContainer());
      const mockRenderer = {
        type: PIXI.RendererType.WEBGL,
        screen: { width: 800, height: 600 },
        resolution: 1,
        background: { color: 0, alpha: 1 },
        render: () => {},
      } as unknown as PixiType.Renderer;

      instancesRenderer.render(mockRenderer, viewPosition, stagePixiContainer);
      expect(Object.keys(instancesRenderer.layersRenderers)).toHaveLength(2);

      instancesRenderer.delete();
      instancesRenderer.delete();

      expect(doubleDeleteDetected).toBe(false);
      expect(totalDeletes).toBe(2);
      expect(Object.keys(instancesRenderer.layersRenderers)).toHaveLength(0);
      expect(instancesRenderer.getPixiContainer().destroyed).toBe(true);

      stagePixiContainer.destroy({ children: true });
    } finally {
      deleteSpy.mockRestore();
    }
  });

  it('LayerRenderer.delete() disposes _planeMesh3D and _view3D before _renderTexture.destroy(true), cleans Graphics contexts without destroying shared textures, and is idempotent', () => {
    const gdObj = (
      global as unknown as {
        gd: {
          InitialInstanceJSFunctor: {
            prototype: { delete: () => void };
          };
        };
      }
    ).gd;
    const originalDelete = gdObj.InitialInstanceJSFunctor.prototype.delete;
    const deletedFunctors = new Set<unknown>();
    let totalDeletes = 0;

    const deleteSpy = jest
      .spyOn(gdObj.InitialInstanceJSFunctor.prototype, 'delete')
      .mockImplementation(function (this: unknown) {
        totalDeletes++;
        if (deletedFunctors.has(this)) {
          throw new Error('WASM double-delete on gd.InitialInstanceJSFunctor');
        }
        deletedFunctors.add(this);
        return originalDelete.call(this);
      });

    try {
      const mockRenderer = {
        type: PIXI.RendererType.WEBGL,
        screen: { width: 800, height: 600 },
        resolution: 1,
        background: { color: 0, alpha: 1 },
        render: () => {},
      } as unknown as PixiType.Renderer;
      const noop = () => {};

      const layerRenderer = new LayerRenderer({
        project: makeMockProject(),
        globalObjectsContainer: null,
        objectsContainer: makeMockObjectsContainer(),
        instances: makeMockInstances(),
        viewPosition: makeMockViewPosition(),
        layer: makeMockLayer('World3D', { visible: true, is3D: true }),
        onInstanceClicked: noop,
        onInstanceRightClicked: noop,
        onInstanceDoubleClicked: noop,
        onOverInstance: noop,
        onOutInstance: noop,
        onMoveInstance: noop,
        onMoveInstanceEnd: noop,
        onDownInstance: noop,
        onUpInstance: noop,
        pixiRenderer: mockRenderer,
        showObjectInstancesIn3D: true,
      });

      const planeMesh3D = layerRenderer.getPlaneMesh3D()!;
      const planeOpaqueMesh3D = layerRenderer.getPlaneOpaqueMesh3D()!;
      const view3D = layerRenderer.getView3D()!;
      const renderTexture = layerRenderer._renderTexture!;
      expect(planeMesh3D).toBeTruthy();
      expect(planeOpaqueMesh3D).toBeTruthy();
      expect(planeOpaqueMesh3D.parent).toBe(planeMesh3D);
      expect(planeOpaqueMesh3D.geometry).toBe(planeMesh3D.geometry);
      expect(planeOpaqueMesh3D.material.alphaMode).toBe('mask');
      expect(planeOpaqueMesh3D.material.alphaCutoff).toBeCloseTo(0.99, 5);
      expect(planeMesh3D.material.alphaMode).toBe('blend');
      expect(view3D).toBeTruthy();
      expect(renderTexture).toBeTruthy();

      const planeMaterial = planeMesh3D.material;
      const planeOpaqueMaterial = planeOpaqueMesh3D.material;
      const sharedGeometry = planeMesh3D.geometry;
      const geoDestroySpy = jest.spyOn(sharedGeometry, 'destroy');
      const disposalOrder: string[] = [];
      let planeMeshDestroyedBeforeTexture = false;
      let planeOpaqueMeshDestroyedBeforeTexture = false;
      let planeMaterialDestroyedBeforeTexture = false;
      let planeOpaqueMaterialDestroyedBeforeTexture = false;
      let view3DDestroyedBeforeTexture = false;

      const origPlaneDestroy = planeMesh3D.destroy.bind(planeMesh3D);
      jest
        .spyOn(planeMesh3D, 'destroy')
        .mockImplementation((options?: Pixi3DType.Destroy3DOptions) => {
          disposalOrder.push('planeMesh3D');
          return origPlaneDestroy(options);
        });

      const origViewDestroy = view3D.destroy.bind(view3D);
      jest
        .spyOn(view3D, 'destroy')
        .mockImplementation((options?: Pixi3DType.Destroy3DOptions) => {
          disposalOrder.push('view3D');
          return origViewDestroy(options);
        });

      const origTextureDestroy = renderTexture.destroy.bind(renderTexture);
      jest
        .spyOn(renderTexture, 'destroy')
        .mockImplementation((destroySource?: boolean) => {
          disposalOrder.push('renderTexture');
          planeMeshDestroyedBeforeTexture = planeMesh3D.destroyed;
          planeOpaqueMeshDestroyedBeforeTexture = planeOpaqueMesh3D.destroyed;
          planeMaterialDestroyedBeforeTexture = planeMaterial.destroyed;
          planeOpaqueMaterialDestroyedBeforeTexture =
            planeOpaqueMaterial.destroyed;
          view3DDestroyedBeforeTexture = view3D.destroyed;
          return origTextureDestroy(destroySource);
        });

      // Verify leftover Graphics contexts are destroyed while shared object textures survive.
      const leftoverGraphics = new PIXI.Graphics()
        .rect(0, 0, 10, 10)
        .fill(0xff0000);
      const leftoverGraphicsContext = leftoverGraphics.context;
      const sharedSource = new PIXI.TextureSource({ width: 16, height: 16 });
      const sharedTexture = new PIXI.Texture({ source: sharedSource });
      const leftoverSprite = new PIXI.Sprite(sharedTexture);
      layerRenderer.getPixiContainer().addChild(leftoverGraphics);
      layerRenderer.getPixiContainer().addChild(leftoverSprite);

      layerRenderer.delete();
      layerRenderer.delete();

      expect(disposalOrder).toEqual(['planeMesh3D', 'view3D', 'renderTexture']);
      expect(planeMeshDestroyedBeforeTexture).toBe(true);
      expect(planeOpaqueMeshDestroyedBeforeTexture).toBe(true);
      expect(planeMaterialDestroyedBeforeTexture).toBe(true);
      expect(planeOpaqueMaterialDestroyedBeforeTexture).toBe(true);
      expect(view3DDestroyedBeforeTexture).toBe(true);
      expect(geoDestroySpy).toHaveBeenCalledTimes(1);
      expect(layerRenderer.getPlaneMesh3D()).toBeNull();
      expect(layerRenderer.getPlaneOpaqueMesh3D()).toBeNull();
      expect(renderTexture.destroyed).toBe(true);
      expect(totalDeletes).toBe(1);
      expect(leftoverGraphics.destroyed).toBe(true);
      expect(leftoverGraphicsContext.destroyed).toBe(true);
      expect(leftoverSprite.destroyed).toBe(true);
      expect(sharedTexture.destroyed).toBe(false);
      expect(sharedSource.destroyed).toBe(false);

      sharedTexture.destroy(true);
    } finally {
      deleteSpy.mockRestore();
    }
  });
});
