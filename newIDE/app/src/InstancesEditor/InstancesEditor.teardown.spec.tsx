/** @jest-environment jsdom */

import type * as PixiType from 'pixi.js';
import type InstancesEditorType from './index';
import type InstancesRendererType from './InstancesRenderer';
import type InstancesSelectionType from './InstancesSelection';
import type { prepareInstancesEditorSettings as prepareInstancesEditorSettingsType } from './InstancesEditorSettings';
import type TileMapPaintingPreviewType from './TileMapPaintingPreview';
import type PixiResourcesLoaderType from '../ObjectsRendering/PixiResourcesLoader';

if (typeof global.TextDecoder === 'undefined') {
  const nodeUtil = require('util');
  (global as unknown as Record<string, unknown>).TextDecoder =
    nodeUtil.TextDecoder;
  (global as unknown as Record<string, unknown>).TextEncoder =
    nodeUtil.TextEncoder;
}

jest.mock('../ObjectsList', () => ({
  objectWithContextReactDndType: 'GDEVELOP_OBJECT_WITH_CONTEXT',
}));

jest.mock('pixi.js', () => {
  const actual = jest.requireActual('pixi.js');
  return {
    ...actual,
    autoDetectRenderer: jest.fn(),
    Assets: {
      ...actual.Assets,
      load: jest.fn(() => Promise.resolve(actual.Texture.EMPTY)),
    },
  };
});

const React = require('react') as typeof import('react');
const { createRoot } =
  require('react-dom/client') as typeof import('react-dom/client');
type Root = import('react-dom/client').Root;
const { act } =
  require('react-dom/test-utils') as typeof import('react-dom/test-utils');
const DragAndDropContextProvider = (
  require('../UI/DragAndDrop/DragAndDropContextProvider') as {
    default: typeof import('../UI/DragAndDrop/DragAndDropContextProvider').default;
  }
).default;
const PIXI = require('pixi.js') as typeof PixiType;
PIXI.extensions.mixin(PIXI.Container, PIXI.FederatedContainer);
const InstancesEditor = (
  require('./index') as {
    default: typeof InstancesEditorType;
  }
).default;
const InstancesRenderer = (
  require('./InstancesRenderer') as {
    default: typeof InstancesRendererType;
  }
).default;
const InstancesSelection = (
  require('./InstancesSelection') as {
    default: typeof InstancesSelectionType;
  }
).default;
const { prepareInstancesEditorSettings } =
  require('./InstancesEditorSettings') as {
    prepareInstancesEditorSettings: typeof prepareInstancesEditorSettingsType;
  };
const TileMapPaintingPreview = (
  require('./TileMapPaintingPreview') as {
    default: typeof TileMapPaintingPreviewType;
  }
).default;
const PixiResourcesLoader = (
  require('../ObjectsRendering/PixiResourcesLoader') as {
    default: typeof PixiResourcesLoaderType;
  }
).default;

const gd: libGDevelop = global.gd;

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const createMockPixiRenderer = (): PixiType.Renderer => {
  const canvas = document.createElement('canvas');
  return {
    type: PIXI.RendererType.WEBGL,
    canvas,
    screen: { width: 800, height: 600 },
    resolution: 1,
    background: { color: 0, alpha: 1 },
    render: jest.fn(),
    resize: jest.fn(),
    destroy: jest.fn(),
  } as unknown as PixiType.Renderer;
};

const noop = () => {};

const flushAsyncEffects = async () => {
  for (let i = 0; i < 6; i++) {
    await act(async () => {
      await Promise.resolve();
    });
  }
};

type CapturedGraphics = {
  label: string;
  graphics: PixiType.Graphics;
  context: PixiType.GraphicsContext;
};

const collectGraphicsWithContexts = (
  editor: InstancesEditorType
): CapturedGraphics[] => {
  const captured: CapturedGraphics[] = [];
  const push = (
    label: string,
    graphics: PixiType.Graphics | null | undefined
  ) => {
    if (graphics) {
      captured.push({ label, graphics, context: graphics.context });
    }
  };

  push('grid.pixiGrid', editor.grid?.pixiGrid);
  push(
    'selectionRectangle.pixiRectangle',
    editor.selectionRectangle?.pixiRectangle
  );
  push('windowBorder.pixiRectangle', editor.windowBorder?.pixiRectangle);
  push('windowMask.pixiRectangle', editor.windowMask?.pixiRectangle);
  push('profilerBar.background', editor.profilerBar?._profilerBarBackground);
  push(
    'highlightedInstance.highlight',
    editor.highlightedInstance?.highlightRectangle
  );
  push(
    'highlightedInstance.tooltip',
    editor.highlightedInstance?.tooltipBackground
  );
  push(
    'selectedInstances.rotateButton',
    editor.selectedInstances?.rotateButton
  );

  if (editor.selectedInstances?.resizeButtons) {
    for (const [key, button] of Object.entries<PixiType.Graphics>(
      editor.selectedInstances.resizeButtons
    )) {
      push(`selectedInstances.resizeButtons.${key}`, button);
    }
  }
  if (editor.selectedInstances?.selectedRectangles) {
    editor.selectedInstances.selectedRectangles.forEach(
      (rect: PixiType.Graphics, index: number) => {
        push(`selectedInstances.selectedRectangles[${index}]`, rect);
      }
    );
  }

  return captured;
};

describe('InstancesEditor PixiJS v8 & WASM teardown', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    jest.restoreAllMocks();
  });

  const mountInstancesEditor = async ({
    sharedHiddenIconTexture,
    onInstancesMoved = noop,
  }: {
    sharedHiddenIconTexture?: PixiType.Texture;
    onInstancesMoved?: (instances: Array<gdInitialInstance>) => void;
  } = {}) => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const layout = project.insertNewLayout('Scene', 0);
    const hiddenInstance = layout
      .getInitialInstances()
      .insertNewInitialInstance();
    hiddenInstance.setObjectName('MissingObj');
    hiddenInstance.setHidden(true);
    hiddenInstance.setHasCustomSize(true);
    hiddenInstance.setCustomWidth(100);
    hiddenInstance.setCustomHeight(100);

    const visibleInstance = layout
      .getInitialInstances()
      .insertNewInitialInstance();
    visibleInstance.setObjectName('MissingObj');
    visibleInstance.setHasCustomSize(true);
    visibleInstance.setCustomWidth(100);
    visibleInstance.setCustomHeight(100);

    const instancesSelection = new InstancesSelection();
    instancesSelection.selectInstances({
      instances: [visibleInstance],
      multiSelect: false,
      layersLocks: null,
    });

    const mockRenderer = createMockPixiRenderer();
    (PIXI.autoDetectRenderer as jest.Mock).mockResolvedValue(mockRenderer);

    jest
      .spyOn(PIXI.CanvasTextMetrics, 'measureText')
      .mockImplementation(
        (text = '', style) =>
          new PIXI.CanvasTextMetrics(
            text,
            style,
            text.length * 8,
            16,
            [text],
            [text.length * 8],
            16,
            text.length * 8,
            { ascent: 12, descent: 4, fontSize: 16 }
          )
      );

    if (sharedHiddenIconTexture) {
      (PIXI.Assets.load as jest.Mock).mockResolvedValue(
        sharedHiddenIconTexture
      );
    } else {
      (PIXI.Assets.load as jest.Mock).mockResolvedValue(PIXI.Texture.EMPTY);
    }

    const editorRef = React.createRef<InstancesEditorType>();
    const settings = prepareInstancesEditorSettings({}, 1920);
    settings.grid = true;
    settings.windowMask = true;

    await act(async () => {
      root.render(
        <DragAndDropContextProvider>
          <InstancesEditor
            ref={editorRef}
            project={project}
            layout={layout}
            eventsBasedObject={null}
            eventsBasedObjectVariant={null}
            layersContainer={layout.getLayers()}
            globalObjectsContainer={project.getObjects()}
            objectsContainer={layout.getObjects()}
            chosenLayer=""
            initialInstances={layout.getInitialInstances()}
            instancesEditorSettings={settings}
            isInstanceOf3DObject={() => false}
            onInstancesEditorSettingsMutated={noop}
            instancesSelection={instancesSelection}
            onInstancesAdded={noop}
            onInstancesSelected={noop}
            onInstanceDoubleClicked={noop}
            onInstancesMoved={onInstancesMoved}
            onInstancesResized={noop}
            onInstancesRotated={noop}
            selectedObjectNames={[]}
            onContextMenu={noop}
            pauseRendering={false}
            instancesEditorShortcutsCallbacks={{
              onDelete: noop,
              onCopy: noop,
              onCut: noop,
              onPaste: noop,
              onDuplicate: noop,
              onUndo: noop,
              onRedo: noop,
              onZoomOut: noop,
              onZoomIn: noop,
              onShift1: noop,
              onShift2: noop,
              onShift3: noop,
              onFocusOnSelection: noop,
            }}
            tileMapTileSelection={null}
            onSelectTileMapTile={noop}
            editorViewPosition2D={{ viewX: null, viewY: null }}
            width={800}
            height={600}
            screenType="normal"
            showObjectInstancesIn3D={true}
            showBasicProfilingCounters={true}
          />
        </DragAndDropContextProvider>
      );
    });

    await flushAsyncEffects();
    const editor = editorRef.current;
    expect(editor).toBeTruthy();

    editor!.highlightedInstance?.setInstance(visibleInstance);
    // First render creates layer renderers; second render measures instances with them.
    editor!.fpsLimiter.forceNextUpdate();
    editor!._renderScene();
    editor!.fpsLimiter.forceNextUpdate();
    editor!._renderScene();

    return {
      editor: editor!,
      project,
      mockRenderer,
    };
  };

  it('calls InstancesRenderer.delete() once on unmount, never double-deletes InitialInstanceJSFunctor, and destroys all Graphics contexts without destroying shared textures', async () => {
    const sharedIconSource = new PIXI.TextureSource({ width: 32, height: 32 });
    const sharedHiddenIconTexture = new PIXI.Texture({
      source: sharedIconSource,
    });

    const originalFunctorDelete = gd.InitialInstanceJSFunctor.prototype.delete;
    const deletedFunctors = new Set<unknown>();
    let doubleDeleteError: Error | null = null;
    const functorDeleteSpy = jest
      .spyOn(gd.InitialInstanceJSFunctor.prototype, 'delete')
      .mockImplementation(function (this: unknown) {
        if (deletedFunctors.has(this)) {
          doubleDeleteError = new Error(
            'WASM double-delete on gd.InitialInstanceJSFunctor'
          );
          throw doubleDeleteError;
        }
        deletedFunctors.add(this);
        return originalFunctorDelete.call(this);
      });

    const instancesRendererDeleteSpy = jest.spyOn(
      InstancesRenderer.prototype,
      'delete'
    );

    const onInstancesMoved = jest.fn();
    const { editor, project, mockRenderer } = await mountInstancesEditor({
      sharedHiddenIconTexture,
      onInstancesMoved,
    });

    try {
      // Ensure selection rectangle & hidden decoration sprites exist on the stage.
      expect(editor.instancesRenderer).toBeTruthy();
      expect(editor.selectedInstances?.selectedRectangles.length).toBe(1);
      expect(
        editor.hiddenInstancesDecorations?.decorations.children.length
      ).toBeGreaterThan(0);

      const capturedGraphics = collectGraphicsWithContexts(editor);
      expect(capturedGraphics.length).toBeGreaterThan(10);

      const backgroundSprite = editor.background!._checkeredBackground;
      const backgroundTexture = backgroundSprite.texture;
      const backgroundSource = backgroundTexture.source;

      const uiContainer = editor.uiPixiContainer!;
      const instancesContainer = editor.instancesPixiContainer!;
      const backgroundContainer = editor.backgroundPixiContainer!;
      const stageContainer = editor.stagePixiContainer!;
      const backgroundArea = editor.backgroundArea!;
      const clickInterceptorSprite =
        editor.clickInterceptor!.interceptingSprite;
      const hiddenDecorationsContainer =
        editor.hiddenInstancesDecorations!.decorations;
      const profilerText = editor.profilerBar!._profilerBarText;
      const profilerStyle = profilerText.style;
      const tooltipText = editor.highlightedInstance!.tooltipText;
      const tooltipStyle = tooltipText.style;

      // Queue debounced move callback right before unmount; componentWillUnmount must cancel it.
      editor.moveSelection(5, 0);

      await act(async () => {
        root.unmount();
      });

      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(onInstancesMoved).not.toHaveBeenCalled();

      expect(doubleDeleteError).toBeNull();
      expect(instancesRendererDeleteSpy).toHaveBeenCalledTimes(1);
      expect(editor.instancesRenderer).toBeNull();
      expect(editor.pixiRenderer).toBeNull();

      // Every UI PIXI.Graphics and its _ownedContext must be destroyed.
      for (const { label, graphics, context } of capturedGraphics) {
        expect({ label, destroyed: graphics.destroyed }).toEqual({
          label,
          destroyed: true,
        });
        expect({ label, contextDestroyed: context.destroyed }).toEqual({
          label,
          contextDestroyed: true,
        });
      }

      // Text objects and their per-instance styles are destroyed cleanly.
      expect(profilerText.destroyed).toBe(true);
      expect(profilerStyle.fill).toBeNull();
      expect(tooltipText.destroyed).toBe(true);
      expect(tooltipStyle.fill).toBeNull();

      // Owned Background TilingSprite and its unshared texture/source are destroyed.
      expect(backgroundSprite.destroyed).toBe(true);
      expect(backgroundTexture.destroyed).toBe(true);
      expect(backgroundSource.destroyed).toBe(true);

      // Shared Assets-loaded icon texture must NOT be destroyed.
      expect(hiddenDecorationsContainer.destroyed).toBe(true);
      expect(sharedHiddenIconTexture.destroyed).toBe(false);
      expect(sharedIconSource.destroyed).toBe(false);

      expect(clickInterceptorSprite.destroyed).toBe(true);
      expect(backgroundArea.destroyed).toBe(true);
      expect(uiContainer.destroyed).toBe(true);
      expect(instancesContainer.destroyed).toBe(true);
      expect(backgroundContainer.destroyed).toBe(true);
      expect(stageContainer.destroyed).toBe(true);
      expect((mockRenderer.destroy as jest.Mock).mock.calls.length).toBe(1);
    } finally {
      functorDeleteSpy.mockRestore();
      sharedHiddenIconTexture.destroy(true);
      project.delete();
    }
  });

  it('destroys previous UI helpers and Graphics contexts on forceRemount() without double-deleting on unmount', async () => {
    const originalFunctorDelete = gd.InitialInstanceJSFunctor.prototype.delete;
    const deletedFunctors = new Set<unknown>();
    const functorDeleteSpy = jest
      .spyOn(gd.InitialInstanceJSFunctor.prototype, 'delete')
      .mockImplementation(function (this: unknown) {
        if (deletedFunctors.has(this)) {
          throw new Error('WASM double-delete on gd.InitialInstanceJSFunctor');
        }
        deletedFunctors.add(this);
        return originalFunctorDelete.call(this);
      });

    const { editor, project } = await mountInstancesEditor();

    try {
      const firstBatchGraphics = collectGraphicsWithContexts(editor);
      const firstInstancesRenderer = editor.instancesRenderer!;
      const firstBackgroundSprite = editor.background!._checkeredBackground;
      const firstBackgroundTexture = firstBackgroundSprite.texture;

      act(() => {
        editor.forceRemount();
      });

      // Previous generation must be torn down on remount.
      expect(firstInstancesRenderer.getPixiContainer().destroyed).toBe(true);
      expect(firstBackgroundSprite.destroyed).toBe(true);
      expect(firstBackgroundTexture.destroyed).toBe(true);
      for (const { label, graphics, context } of firstBatchGraphics) {
        if (label === 'grid.pixiGrid') continue; // Grid lives across forceRemount until unmount.
        expect({ label, destroyed: graphics.destroyed }).toEqual({
          label,
          destroyed: true,
        });
        expect({ label, contextDestroyed: context.destroyed }).toEqual({
          label,
          contextDestroyed: true,
        });
      }

      const secondBatchGraphics = collectGraphicsWithContexts(editor);

      await act(async () => {
        root.unmount();
      });

      for (const { label, graphics, context } of secondBatchGraphics) {
        expect({ label, destroyed: graphics.destroyed }).toEqual({
          label,
          destroyed: true,
        });
        expect({ label, contextDestroyed: context.destroyed }).toEqual({
          label,
          contextDestroyed: true,
        });
      }
    } finally {
      functorDeleteSpy.mockRestore();
      project.delete();
    }
  });

  it('TileMapPaintingPreview.delete() destroys owned _eraseTexture and sub-frame wrappers without destroying shared atlas source', () => {
    const atlasSource = new PIXI.TextureSource({ width: 64, height: 64 });
    const sharedAtlasTexture = new PIXI.Texture({ source: atlasSource });
    jest
      .spyOn(PixiResourcesLoader, 'getPIXITexture')
      .mockReturnValue(sharedAtlasTexture);

    const preview = new TileMapPaintingPreview({
      project: {} as unknown as gdProject,
      globalObjectsContainer: null,
      objectsContainer: null,
      instancesSelection: new InstancesSelection(),
      getCoordinatesToRender: () => [],
      getTileMapTileSelection: () => null,
      getRendererOfInstance: () => null,
      viewPosition: {
        toCanvasCoordinates: (x: number, y: number): [number, number] => [x, y],
        toCanvasScale: (s: number) => s,
      } as unknown as import('./ViewPosition').default,
    });

    const tileSubTexture = preview._getTextureInAtlas({
      tileSet: {
        atlasImage: 'atlas.png',
        tileSize: 16,
        columnCount: 4,
        rowCount: 4,
      },
      x: 1,
      y: 1,
    })!;
    expect(tileSubTexture).toBeTruthy();

    const eraseTexture = new PIXI.Texture({
      source: new PIXI.TextureSource({ width: 2, height: 2 }),
    });
    const eraseSource = eraseTexture.source;
    preview._eraseTexture = eraseTexture;

    const previewSprite = new PIXI.TilingSprite({ texture: tileSubTexture });
    preview.getPixiObject().addChild(previewSprite);

    preview.delete();
    preview.delete();

    expect(preview.getPixiObject().destroyed).toBe(true);
    expect(previewSprite.destroyed).toBe(true);
    expect(tileSubTexture.destroyed).toBe(true);
    expect(sharedAtlasTexture.destroyed).toBe(false);
    expect(atlasSource.destroyed).toBe(false);
    expect(eraseTexture.destroyed).toBe(true);
    expect(eraseSource.destroyed).toBe(true);

    sharedAtlasTexture.destroy(true);
  });
});
