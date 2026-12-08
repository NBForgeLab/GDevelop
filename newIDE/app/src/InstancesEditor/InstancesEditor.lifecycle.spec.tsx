/** @jest-environment jsdom */

import type * as PixiType from 'pixi.js';
import type InstancesEditorType from './index';
import type InstancesSelectionType from './InstancesSelection';
import type { prepareInstancesEditorSettings as prepareInstancesEditorSettingsType } from './InstancesEditorSettings';
import type { ScreenType } from '../UI/Responsive/ScreenTypeMeasurer';
import type ViewPositionType from './ViewPosition';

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
const InstancesSelection = (
  require('./InstancesSelection') as {
    default: typeof InstancesSelectionType;
  }
).default;
const { prepareInstancesEditorSettings } =
  require('./InstancesEditorSettings') as {
    prepareInstancesEditorSettings: typeof prepareInstancesEditorSettingsType;
  };

const gd: libGDevelop = global.gd;

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
};

const createDeferred = <T,>(): Deferred<T> => {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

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

describe('InstancesEditor async renderer initialization & lifecycle', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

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
    (PIXI.Assets.load as jest.Mock).mockResolvedValue(PIXI.Texture.EMPTY);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    jest.restoreAllMocks();
  });

  const makeProps = ({
    project,
    layout,
    instancesSelection,
    width = 800,
    height = 600,
    pauseRendering = false,
    screenType = 'normal' as ScreenType,
    instancesEditorSettings = prepareInstancesEditorSettings({}, 1920),
    onViewPositionChanged = noop as (viewPosition: ViewPositionType) => void,
    onMouseMove = noop as (mouseEvent: MouseEvent) => void,
    onMouseLeave = noop as (mouseEvent: MouseEvent) => void,
    onInstancesEditorSettingsMutated = noop,
  }: {
    project: gdProject;
    layout: gdLayout;
    instancesSelection: InstancesSelectionType;
    width?: number;
    height?: number;
    pauseRendering?: boolean;
    screenType?: ScreenType;
    instancesEditorSettings?: ReturnType<typeof prepareInstancesEditorSettings>;
    onViewPositionChanged?: (viewPosition: ViewPositionType) => void;
    onMouseMove?: (mouseEvent: MouseEvent) => void;
    onMouseLeave?: (mouseEvent: MouseEvent) => void;
    onInstancesEditorSettingsMutated?: () => void;
  }) => ({
    project,
    layout,
    eventsBasedObject: null,
    eventsBasedObjectVariant: null,
    layersContainer: layout.getLayers(),
    globalObjectsContainer: project.getObjects(),
    objectsContainer: layout.getObjects(),
    chosenLayer: '',
    initialInstances: layout.getInitialInstances(),
    instancesEditorSettings,
    isInstanceOf3DObject: () => false,
    onInstancesEditorSettingsMutated,
    instancesSelection,
    onInstancesAdded: noop,
    onInstancesSelected: noop,
    onInstanceDoubleClicked: noop,
    onInstancesMoved: noop,
    onInstancesResized: noop,
    onInstancesRotated: noop,
    selectedObjectNames: [],
    onContextMenu: noop,
    pauseRendering,
    instancesEditorShortcutsCallbacks: {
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
    },
    tileMapTileSelection: null,
    onSelectTileMapTile: noop,
    editorViewPosition2D: { viewX: null, viewY: null },
    width,
    height,
    screenType,
    showObjectInstancesIn3D: true,
    showBasicProfilingCounters: false,
    onViewPositionChanged,
    onMouseMove,
    onMouseLeave,
  });

  it('handles prop updates, forceRemount(), and public method calls while PIXI.autoDetectRenderer is pending and applies latest props once resolved', async () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const layoutA = project.insertNewLayout('SceneA', 0);
    const layoutB = project.insertNewLayout('SceneB', 1);
    const instanceInB = layoutB
      .getInitialInstances()
      .insertNewInitialInstance();
    instanceInB.setObjectName('MissingObj');
    instanceInB.setHasCustomSize(true);
    instanceInB.setCustomWidth(64);
    instanceInB.setCustomHeight(64);

    const instancesSelection = new InstancesSelection();
    const deferredRenderer = createDeferred<PixiType.Renderer>();
    const mockRenderer = createMockPixiRenderer();
    (PIXI.autoDetectRenderer as jest.Mock).mockReturnValue(
      deferredRenderer.promise
    );

    const settingsA = prepareInstancesEditorSettings({}, 1920);
    settingsA.zoomFactor = 1;
    const settingsB = prepareInstancesEditorSettings({}, 1920);
    settingsB.zoomFactor = 2;
    settingsB.grid = true;

    const initialOnViewPositionChanged = jest.fn();
    const latestOnViewPositionChanged = jest.fn();
    const editorRef = React.createRef<InstancesEditorType>();

    try {
      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout: layoutA,
                instancesSelection,
                width: 800,
                height: 600,
                pauseRendering: false,
                screenType: 'normal',
                instancesEditorSettings: settingsA,
                onViewPositionChanged: initialOnViewPositionChanged,
              })}
            />
          </DragAndDropContextProvider>
        );
      });

      const editor = editorRef.current!;
      expect(editor).toBeTruthy();
      expect(editor.pixiRenderer).toBeNull();

      // Pre-init public method & forceRemount calls must not throw.
      expect(() => {
        editor.forceRemount();
        expect(editor.getRendererOfInstance(instanceInB)).toBeNull();
        expect(editor.getViewPosition()).toBeFalsy();
        expect(editor.getLastCursorSceneCoordinates()).toBeNull();
        expect(editor.getLastContextMenuSceneCoordinates()).toEqual([0, 0]);
        expect(editor.getContentAABB()).toBeNull();
        expect(editor.getInstanceSize(instanceInB)).toEqual([0, 0, 0]);
        expect(editor.addInstances([10, 20], ['MissingObj'], '')).toEqual([]);
        expect(
          editor.addSerializedInstances({
            position: [0, 0],
            copyReferential: [0, 0],
            serializedInstances: [],
            doesObjectExistInContext: () => false,
          })
        ).toEqual([]);
        expect(editor.cancelClickInterception()).toBe(false);
        editor.clearHighlightedInstance();
        editor.resetInstanceRenderersFor('MissingObj');
        editor.scrollTo(10, 20);
        editor.scrollBy(5, 5);
        editor.zoomBy(1.5);
        editor.zoomOnCursorBy(1.5);
        expect(editor.getZoomFactor()).toBeCloseTo(1.5);
        editor.setZoomFactor(1);
        editor.snapSelection([instanceInB]);
        editor.zoomToInitialPosition();
        editor.zoomToFitContent();
        editor.zoomToFitSelection();
        editor.centerViewOnLastInstance([instanceInB]);
        editor._renderScene();
      }).not.toThrow();

      // Update props while PIXI.autoDetectRenderer is still pending.
      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout: layoutB,
                instancesSelection,
                width: 1024,
                height: 768,
                pauseRendering: true,
                screenType: 'touch',
                instancesEditorSettings: settingsB,
                onViewPositionChanged: latestOnViewPositionChanged,
              })}
            />
          </DragAndDropContextProvider>
        );
      });

      // Still pending; nothing mounted yet.
      expect(editor.pixiRenderer).toBeNull();
      expect(editor.instancesRenderer).toBeNull();

      // Now resolve PIXI.autoDetectRenderer.
      deferredRenderer.resolve(mockRenderer);
      await flushAsyncEffects();

      expect(editor.pixiRenderer).toBe(mockRenderer);
      expect(mockRenderer.resize).toHaveBeenCalledWith(1024, 768);
      expect(editor.viewPosition?.getWidth()).toBe(1024);
      expect(editor.viewPosition?.getHeight()).toBe(768);
      expect(editor.backgroundArea?.hitArea).toEqual(
        expect.objectContaining({ x: 0, y: 0, width: 1024, height: 768 })
      );
      expect(editor.background?._checkeredBackground.width).toBe(1024);
      expect(editor.background?._checkeredBackground.height).toBe(768);
      expect(editor.instancesRenderer?.layout).toBe(layoutB);
      expect(editor.instancesRenderer?.instances).toBe(
        layoutB.getInitialInstances()
      );
      expect(editor.viewPosition?.instancesEditorSettings).toBe(settingsB);
      expect(editor.grid?.instancesEditorSettings).toBe(settingsB);
      expect(editor.selectedInstances?._screenType).toBe('touch');

      // Pause state accumulated before renderer finished must be applied cleanly.
      expect(editor.instancesRenderer?.getPixiContainer().eventMode).toBe(
        'none'
      );
      expect(mockRenderer.render).not.toHaveBeenCalled();

      expect(initialOnViewPositionChanged).not.toHaveBeenCalled();
      expect(latestOnViewPositionChanged).toHaveBeenCalledWith(
        editor.viewPosition
      );
    } finally {
      project.delete();
    }
  });

  it('respects initial pauseRendering={true} and imperative pauseSceneRendering across async init and forceRemount', async () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const layout = project.insertNewLayout('Scene', 0);
    const instancesSelection = new InstancesSelection();
    const deferredRenderer = createDeferred<PixiType.Renderer>();
    const mockRenderer = createMockPixiRenderer();
    (PIXI.autoDetectRenderer as jest.Mock).mockReturnValue(
      deferredRenderer.promise
    );

    const editorRef = React.createRef<InstancesEditorType>();

    try {
      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout,
                instancesSelection,
                pauseRendering: true,
              })}
            />
          </DragAndDropContextProvider>
        );
      });

      const editor = editorRef.current!;
      editor.pauseSceneRendering('custom-reason');

      deferredRenderer.resolve(mockRenderer);
      await flushAsyncEffects();

      expect(editor.instancesRenderer?.getPixiContainer().eventMode).toBe(
        'none'
      );
      expect(mockRenderer.render).not.toHaveBeenCalled();

      // forceRemount while paused must preserve eventMode='none'.
      act(() => {
        editor.forceRemount();
      });
      expect(editor.instancesRenderer?.getPixiContainer().eventMode).toBe(
        'none'
      );

      // Removing only pauseRendering prop still keeps custom-reason paused.
      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout,
                instancesSelection,
                pauseRendering: false,
              })}
            />
          </DragAndDropContextProvider>
        );
      });
      expect(editor.instancesRenderer?.getPixiContainer().eventMode).toBe(
        'none'
      );
      expect(mockRenderer.render).not.toHaveBeenCalled();

      // Resuming last reason restores 'passive' BEFORE rendering.
      const eventModesDuringRender: Array<PixiType.EventMode | undefined> = [];
      (mockRenderer.render as jest.Mock).mockImplementation(() => {
        eventModesDuringRender.push(
          editor.instancesRenderer?.getPixiContainer().eventMode
        );
      });
      editor.fpsLimiter.forceNextUpdate();
      editor.resumeSceneRendering('custom-reason');
      expect(eventModesDuringRender.length).toBeGreaterThan(0);
      expect(eventModesDuringRender.every((mode) => mode === 'passive')).toBe(
        true
      );
      expect(editor.instancesRenderer?.getPixiContainer().eventMode).toBe(
        'passive'
      );
      expect(mockRenderer.render).toHaveBeenCalledWith(
        expect.objectContaining({
          container: editor.stagePixiContainer,
        })
      );
    } finally {
      project.delete();
    }
  });

  it('resumeSceneRendering restores eventMode to passive before calling _renderScene and updates selectedInstances screenType from nextProps', async () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const layout = project.insertNewLayout('Scene', 0);
    const instancesSelection = new InstancesSelection();
    const mockRenderer = createMockPixiRenderer();
    (PIXI.autoDetectRenderer as jest.Mock).mockResolvedValue(mockRenderer);

    const editorRef = React.createRef<InstancesEditorType>();

    try {
      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout,
                instancesSelection,
                screenType: 'normal',
              })}
            />
          </DragAndDropContextProvider>
        );
      });
      await flushAsyncEffects();

      const editor = editorRef.current!;
      expect(editor.instancesRenderer).toBeTruthy();
      expect(editor.selectedInstances).toBeTruthy();

      const setScreenTypeSpy = jest.spyOn(
        editor.selectedInstances!,
        'setScreenType'
      );

      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout,
                instancesSelection,
                screenType: 'touch',
              })}
            />
          </DragAndDropContextProvider>
        );
      });

      expect(setScreenTypeSpy).toHaveBeenCalledWith('touch');
      expect(editor.selectedInstances?._screenType).toBe('touch');

      editor.pauseSceneRendering('texture-reload');
      expect(editor.instancesRenderer!.getPixiContainer().eventMode).toBe(
        'none'
      );

      let eventModeWhenRenderSceneRan: PixiType.EventMode | undefined;
      const renderSceneSpy = jest
        .spyOn(editor, '_renderScene')
        .mockImplementation(() => {
          eventModeWhenRenderSceneRan =
            editor.instancesRenderer!.getPixiContainer().eventMode;
        });

      editor.resumeSceneRendering('texture-reload');

      expect(renderSceneSpy).toHaveBeenCalledTimes(1);
      expect(eventModeWhenRenderSceneRan).toBe('passive');
      expect(editor.instancesRenderer!.getPixiContainer().eventMode).toBe(
        'passive'
      );
    } finally {
      project.delete();
    }
  });

  it('destroys late-resolving renderer cleanly on early unmount and removes canvas/window listeners on normal unmount', async () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const layout = project.insertNewLayout('Scene', 0);
    const instancesSelection = new InstancesSelection();

    // Case 1: Early unmount before autoDetectRenderer resolves.
    const deferredEarlyRenderer = createDeferred<PixiType.Renderer>();
    const earlyMockRenderer = createMockPixiRenderer();
    (PIXI.autoDetectRenderer as jest.Mock).mockReturnValue(
      deferredEarlyRenderer.promise
    );

    const onViewPositionChangedEarly = jest.fn();
    const addWindowListenerSpy = jest.spyOn(window, 'addEventListener');
    const removeWindowListenerSpy = jest.spyOn(window, 'removeEventListener');

    try {
      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              {...makeProps({
                project,
                layout,
                instancesSelection,
                onViewPositionChanged: onViewPositionChangedEarly,
              })}
            />
          </DragAndDropContextProvider>
        );
      });

      await act(async () => {
        root.unmount();
      });

      deferredEarlyRenderer.resolve(earlyMockRenderer);
      await flushAsyncEffects();

      expect(earlyMockRenderer.destroy).toHaveBeenCalledTimes(1);
      expect(onViewPositionChangedEarly).not.toHaveBeenCalled();
      expect(addWindowListenerSpy).not.toHaveBeenCalled();

      // Case 2: Normal mount, live props in mouse listeners, then clean teardown of window + canvas listeners.
      root = createRoot(container);
      const deferredNormalRenderer = createDeferred<PixiType.Renderer>();
      const normalMockRenderer = createMockPixiRenderer();
      (PIXI.autoDetectRenderer as jest.Mock).mockReturnValue(
        deferredNormalRenderer.promise
      );

      const initialMouseMove = jest.fn();
      const updatedMouseMove = jest.fn();
      const updatedMouseLeave = jest.fn();
      const editorRef = React.createRef<InstancesEditorType>();

      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout,
                instancesSelection,
                onMouseMove: initialMouseMove,
              })}
            />
          </DragAndDropContextProvider>
        );
      });

      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              ref={editorRef}
              {...makeProps({
                project,
                layout,
                instancesSelection,
                onMouseMove: updatedMouseMove,
                onMouseLeave: updatedMouseLeave,
              })}
            />
          </DragAndDropContextProvider>
        );
      });

      deferredNormalRenderer.resolve(normalMockRenderer);
      await flushAsyncEffects();

      const canvas = normalMockRenderer.canvas as HTMLCanvasElement;
      canvas.dispatchEvent(new MouseEvent('mousemove'));
      expect(initialMouseMove).not.toHaveBeenCalled();
      expect(updatedMouseMove).toHaveBeenCalledTimes(1);

      canvas.dispatchEvent(new MouseEvent('mouseout'));
      expect(updatedMouseLeave).toHaveBeenCalledTimes(1);

      await act(async () => {
        root.unmount();
      });

      expect(removeWindowListenerSpy).toHaveBeenCalledWith(
        'keydown',
        expect.any(Function),
        true
      );
      expect(removeWindowListenerSpy).toHaveBeenCalledWith(
        'keyup',
        expect.any(Function),
        true
      );
      expect(removeWindowListenerSpy).toHaveBeenCalledWith(
        'blur',
        expect.any(Function)
      );
      expect(canvas.onwheel).toBeNull();

      updatedMouseMove.mockClear();
      updatedMouseLeave.mockClear();
      canvas.dispatchEvent(new MouseEvent('mousemove'));
      canvas.dispatchEvent(new MouseEvent('mouseout'));
      expect(updatedMouseMove).not.toHaveBeenCalled();
      expect(updatedMouseLeave).not.toHaveBeenCalled();
    } finally {
      project.delete();
    }
  });

  it('passes disabled accessibilityOptions to PIXI.autoDetectRenderer and destroys AccessibilitySystem touch hooks on mobile', async () => {
    const touchHookSelector =
      'button[title="select to enable accessibility for this content"]';
    const project = gd.ProjectHelper.createNewGDJSProject();
    const layout = project.insertNewLayout('Scene', 0);
    const instancesSelection = new InstancesSelection();
    const mockRenderer = createMockPixiRenderer();
    const accessibility = new PIXI.AccessibilitySystem(mockRenderer, {
      ...PIXI.isMobile,
      phone: true,
    });
    const accessibilityDestroySpy = jest.spyOn(accessibility, 'destroy');
    (
      mockRenderer as unknown as {
        accessibility: PixiType.AccessibilitySystem;
      }
    ).accessibility = accessibility;
    (mockRenderer.destroy as jest.Mock).mockImplementation(() => {
      accessibility.destroy();
    });

    // Verify PixiJS AccessibilitySystem really appended the mobile touch-hook button.
    expect(document.body.querySelector(touchHookSelector)).not.toBeNull();

    (PIXI.autoDetectRenderer as jest.Mock).mockResolvedValue(mockRenderer);

    try {
      await act(async () => {
        root.render(
          <DragAndDropContextProvider>
            <InstancesEditor
              {...makeProps({
                project,
                layout,
                instancesSelection,
              })}
            />
          </DragAndDropContextProvider>
        );
      });
      await flushAsyncEffects();

      expect(PIXI.autoDetectRenderer).toHaveBeenCalledWith(
        expect.objectContaining({
          accessibilityOptions: {
            activateOnTab: false,
            enabledByDefault: false,
          },
        })
      );
      expect(accessibilityDestroySpy).toHaveBeenCalledTimes(1);
      expect(accessibility.hookDiv).toBeNull();
      expect(document.body.querySelector(touchHookSelector)).toBeNull();

      // Unmounting calls pixiRenderer.destroy() -> accessibility.destroy() again cleanly.
      await act(async () => {
        root.unmount();
      });
      expect(accessibilityDestroySpy).toHaveBeenCalledTimes(2);
    } finally {
      accessibility.destroy();
      document.body
        .querySelectorAll(touchHookSelector)
        .forEach((element) => element.remove());
      project.delete();
    }
  });
});
