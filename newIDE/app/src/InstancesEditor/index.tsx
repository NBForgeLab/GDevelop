import { GameView, GameViewContext } from '../EmbeddedGame/GameView';
import SpatialViewport from './Spatial/SpatialViewport';
import { SpatialCamera } from './Spatial/Camera';
import React, { Component } from 'react';
import debounce from 'lodash/debounce';
import panable, { type PanMoveEvent } from '../Utils/PixiSimpleGesture/pan';
import KeyboardShortcuts, { MID_MOUSE_BUTTON } from '../UI/KeyboardShortcuts';
import isUserTyping from '../KeyboardShortcuts/IsUserTyping';
import InstancesRenderer from './InstancesRenderer';
import ViewPosition from './ViewPosition';
import SelectedInstances from './SelectedInstances';
import HighlightedInstance from './HighlightedInstance';
import HiddenInstancesDecorations from './HiddenInstancesDecorations';
import SelectionRectangle from './SelectionRectangle';
import InstancesResizer, {
  type ResizeGrabbingLocation,
  canMoveOnX,
  canMoveOnY,
} from './InstancesResizer';
import InstancesRotator from './InstancesRotator';
import InstancesMover from './InstancesMover';
import Grid from './Grid';
import WindowBorder from './WindowBorder';
import WindowMask from './WindowMask';
import * as PIXI from 'pixi.js';
import FpsLimiter from './FpsLimiter';
import StatusBar from './StatusBar';
import ProfilerBar from './ProfilerBar';
import CanvasCursor from './CanvasCursor';
import InstancesAdder from './InstancesAdder';
import { makeDropTarget } from '../UI/DragAndDrop/DropTarget';
import { objectWithContextReactDndType } from '../ObjectsList';
import PinchHandler, { shouldBeHandledByPinch } from './PinchHandler';
import { type ScreenType } from '../UI/Responsive/ScreenTypeMeasurer';
import InstancesSelection from './InstancesSelection';
import LongTouchHandler from './LongTouchHandler';
import {
  getRecommendedInitialZoomFactor,
  type InstancesEditorSettings,
} from './InstancesEditorSettings';
import Rectangle from '../Utils/Rectangle';
import { shouldPreventRenderingInstanceEditors } from '../UI/MaterialUISpecificUtil';
import {
  clampInstancesEditorZoom,
  getWheelStepZoomFactor,
} from '../Utils/ZoomUtils';
import Background from './Background';
import TileMapPaintingPreview, {
  isEditableTileMapRenderedInstance,
  updateSceneToTileMapTransformation,
} from './TileMapPaintingPreview';
import RenderedInstance from '../ObjectsRendering/Renderers/RenderedInstance';
import Rendered3DInstance from '../ObjectsRendering/Renderers/Rendered3DInstance';
import {
  getTileIdFromGridCoordinates,
  getGridCoordinatesFromTileId,
  createSelectionWithPreviousTool,
  type TileMapTileSelection,
  getTileMapPaintingSelection,
} from './TileSetVisualizer';
import ClickInterceptor from './ClickInterceptor';
import getObjectByName from '../Utils/GetObjectByName';
import { AffineTransformation } from '../Utils/AffineTransformation';
import { ErrorFallbackComponent } from '../UI/ErrorBoundary';
import { startNativeAppActivity } from '../Utils/NativeAppLifecycle';
import { Trans } from '@lingui/macro';
import {
  getTilesGridCoordinatesFromPointerSceneCoordinates,
  getTileSet,
  isTileSetBadlyConfigured,
} from '../Utils/TileMap';

const generateUUID = (): string => {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const gd: libGDevelop = global.gd;

export const instancesEditorId = 'instances-editor-canvas';
const styles: {
  canvasArea: React.CSSProperties;
  dropCursor: React.CSSProperties;
} = {
  canvasArea: { flex: 1, position: 'absolute', overflow: 'hidden' },
  dropCursor: { cursor: 'copy' },
};

const DropTarget = makeDropTarget<Record<string, unknown>>(
  objectWithContextReactDndType
);

export type EditorViewPosition2D = {
  viewX: number | null;
  viewY: number | null;
};

export type InstancesEditorShortcutsCallbacks = {
  onDelete: () => void;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onDuplicate: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onShift1: () => void;
  onShift2: () => void;
  onShift3: () => void;
  onFocusOnSelection: () => void;
};

export type InstancesEditorPropsWithoutSizeAndScroll = {
  project: gdProject;
  layout: gdLayout | null;
  eventsBasedObject: gdEventsBasedObject | null;
  eventsBasedObjectVariant: gdEventsBasedObjectVariant | null;
  layersContainer: gdLayersContainer;
  globalObjectsContainer: gdObjectsContainer | null;
  objectsContainer: gdObjectsContainer;
  chosenLayer: string;
  initialInstances: gdInitialInstancesContainer;
  instancesEditorSettings: InstancesEditorSettings;
  isInstanceOf3DObject: (initialInstance: gdInitialInstance) => boolean;
  onInstancesEditorSettingsMutated: (
    instancesEditorSettings: InstancesEditorSettings
  ) => void;
  instancesSelection: InstancesSelection;
  onInstancesAdded: (instances: Array<gdInitialInstance>) => void;
  onInstancesSelected: (instances: Array<gdInitialInstance>) => void;
  onInstanceDoubleClicked: (instance: gdInitialInstance) => void;
  onInstancesMoved: (instances: Array<gdInitialInstance>) => void;
  onInstancesResized: (instances: Array<gdInitialInstance>) => void;
  onInstancesRotated: (instances: Array<gdInitialInstance>) => void;
  selectedObjectNames: Array<string>;
  onContextMenu: (
    x: number,
    y: number,
    ignoreSelectedObjectNamesForContextMenu?: boolean,
    spatialPosition?: [number, number, number]
  ) => void;
  pauseRendering: boolean;
  instancesEditorShortcutsCallbacks: InstancesEditorShortcutsCallbacks;
  tileMapTileSelection: TileMapTileSelection | null | undefined;
  onSelectTileMapTile: (arg0: TileMapTileSelection | null | undefined) => void;
  editorViewPosition2D: EditorViewPosition2D;
};

type Props = InstancesEditorPropsWithoutSizeAndScroll & {
  width: number;
  height: number;
  onViewPositionChanged?: (viewPosition: ViewPosition) => void;
  onMouseMove?: (mouseEvent: MouseEvent) => void;
  onMouseLeave?: (mouseEvent: MouseEvent) => void;
  screenType: ScreenType;
  showObjectInstancesIn3D: boolean;
  showBasicProfilingCounters: boolean;
};

type State = {
  renderingError: null | {
    error: Error;
    uniqueErrorId: string;
  };
};

export default class InstancesEditor extends Component<Props, State> {
  lastContextMenuX = 0;
  lastContextMenuY = 0;
  lastCursorX: number | null = null;
  lastCursorY: number | null = null;
  fpsLimiter: FpsLimiter = new FpsLimiter({ maxFps: 60, idleFps: 10 });
  private spatialViewport = React.createRef<SpatialViewport>();
  private spatialCamera: SpatialCamera | null = null;
  private createCamera() {
    const area = this._getAreaRectangle();
    return new SpatialCamera(
      area.centerX(),
      area.centerY(),
      Math.max(area.right - area.left, area.bottom - area.top)
    );
  }

  private getCamera() {
    if (!this.spatialCamera) this.spatialCamera = this.createCamera();
    this.spatialCamera.width = Math.max(1, this.props.width);
    this.spatialCamera.height = Math.max(1, this.props.height);
    return this.spatialCamera;
  }

  canvasArea: HTMLDivElement | null | undefined;
  pixiRenderer: PIXI.Renderer | null = null;
  _isInitializingRenderer: boolean = false;
  keyboardShortcuts: KeyboardShortcuts | null = null;
  pinchHandler: PinchHandler | null = null;
  canvasCursor: CanvasCursor | null = null;
  _instancesAdder: InstancesAdder | null = null;
  selectionRectangle: SelectionRectangle | null = null;
  selectedInstances: SelectedInstances | null = null;
  tileMapPaintingPreview: TileMapPaintingPreview | null = null;
  clickInterceptor: ClickInterceptor | null = null;
  highlightedInstance: HighlightedInstance | null = null;
  hiddenInstancesDecorations: HiddenInstancesDecorations | null = null;
  instancesResizer: InstancesResizer | null = null;
  instancesRotator: InstancesRotator | null = null;
  instancesMover: InstancesMover | null = null;
  windowBorder: WindowBorder | null = null;
  windowMask: WindowMask | null = null;
  statusBar: StatusBar | null = null;
  profilerBar: ProfilerBar | null = null;
  stagePixiContainer: PIXI.Container | null = null;
  instancesPixiContainer: PIXI.Container | null = null;
  uiPixiContainer: PIXI.Container | null = null;
  backgroundPixiContainer: PIXI.Container | null = null;
  backgroundArea: PIXI.Container | null = null;
  instancesRenderer: InstancesRenderer | null = null;
  viewPosition: ViewPosition | null = null;
  longTouchHandler: LongTouchHandler | null = null;
  grid: Grid | null = null;
  background: Background | null = null;
  _unmounted = false;
  _stopNativeAppActivity: (() => void) | null = null;
  _cleanupCanvasEventListeners: (() => void) | null = null;
  _renderingPausedReasons: Set<string> = new Set();
  nextFrame: number = 0;
  contextMenuLongTouchTimeoutID!: ReturnType<typeof setTimeout>;
  hasCursorMovedSinceItIsDown = false;
  _instanceUnderPointerDown: gdInitialInstance | null = null;
  _isPointerOverCanvas = false;
  _showObjectInstancesIn3D: boolean = false;
  _previousToolBeforePicker: TileMapTileSelection | null | undefined = null;

  state: State = {
    renderingError: null,
  };

  componentDidMount() {
    if (this.props.pauseRendering) {
      this.pauseSceneRendering('inactive');
    }
    // Initialize the PIXI renderer, if possible
    if (
      this.canvasArea &&
      !this.pixiRenderer &&
      !this._isInitializingRenderer
    ) {
      void this._initializeCanvasAndRenderer();
    }
  }

  componentDidUpdate(prevProps: Props) {
    // Initialize the PIXI renderer, if not already done.
    // This can happen if canvasArea was not rendered
    // just after the mount (depends on react-dnd versions?).
    if (
      !this._unmounted &&
      this.canvasArea &&
      !this.pixiRenderer &&
      !this._isInitializingRenderer
    ) {
      void this._initializeCanvasAndRenderer();
    }

    if (this.instancesRenderer?.lighting)
      this.instancesRenderer.lighting.dirty = true;
    if (
      prevProps.instancesEditorSettings.editorMode !==
      this.props.instancesEditorSettings.editorMode
    ) {
      this.fpsLimiter.forceNextUpdate();
    }
    // Track previous tool before picker is activated
    const { tileMapTileSelection } = this.props;
    const prevTileMapTileSelection = prevProps.tileMapTileSelection;

    const isPickerActive =
      tileMapTileSelection && tileMapTileSelection.kind === 'picker';
    const wasPickerActive =
      prevTileMapTileSelection && prevTileMapTileSelection.kind === 'picker';

    if (isPickerActive && !wasPickerActive) {
      // Picker just activated, store the previous tool
      this._previousToolBeforePicker = prevTileMapTileSelection;
    } else if (!isPickerActive && wasPickerActive) {
      // Picker just deactivated, clear the stored previous tool
      this._previousToolBeforePicker = null;
    }
  }

  async _initializeCanvasAndRenderer() {
    const { canvasArea } = this;
    if (
      this._unmounted ||
      !canvasArea ||
      this._isInitializingRenderer ||
      this.pixiRenderer
    ) {
      return;
    }
    this._isInitializingRenderer = true;

    // Ensure we don't initialize with 0 dimensions, which is invalid for PixiJS/WebGL
    // and can cause shader creation to fail on some platforms (e.g. Windows with ANGLE).
    const initialWidth = this.props.width || 1;
    const initialHeight = this.props.height || 1;

    let pixiRenderer: PIXI.Renderer;
    try {
      pixiRenderer = await PIXI.autoDetectRenderer({
        preference: 'webgl',
        width: initialWidth,
        height: initialHeight,
        // "preserveDrawingBuffer: true" is needed to avoid flickering and background issues on some mobile phones (see #585 #572 #566 #463)
        preserveDrawingBuffer: true,
        // Disable anti-aliasing (default) to avoid rendering issue (1px width line of extra pixels) when rendering pixel perfect tiled sprites.
        antialias: false,
        clearBeforeRender: false,
        backgroundAlpha: 0,
        accessibilityOptions: {
          activateOnTab: false,
          enabledByDefault: false,
        },
      });
    } catch (error) {
      this._isInitializingRenderer = false;
      console.error('Unable to initialize the PixiJS renderer:', error);
      return;
    }

    // Destroy Pixi's AccessibilitySystem immediately: InstancesEditor does not
    // use Pixi accessibility overlays, and AccessibilitySystem's constructor
    // unconditionally appends a 1x1 touch-hook <button> to document.body on
    // mobile/tablet devices regardless of accessibilityOptions.
    pixiRenderer.accessibility?.destroy?.();

    this._isInitializingRenderer = false;
    const activeCanvasArea = this.canvasArea;
    if (this._unmounted || !activeCanvasArea) {
      pixiRenderer.destroy();
      return;
    }

    this.pixiRenderer = pixiRenderer;
    this._showObjectInstancesIn3D = this.props.showObjectInstancesIn3D;

    // Props may have updated while PIXI.autoDetectRenderer was awaiting; sync dimensions now.
    const currentWidth = this.props.width || 1;
    const currentHeight = this.props.height || 1;
    if (currentWidth !== initialWidth || currentHeight !== initialHeight) {
      try {
        pixiRenderer.resize(currentWidth, currentHeight);
      } catch (error) {
        console.error(
          'Error while resizing the renderer, will be retried on next frame:',
          error
        );
      }
    }

    const gameCanvas = pixiRenderer.canvas as HTMLCanvasElement;

    const keyboardShortcuts = new KeyboardShortcuts({
      isActive: this._shouldHandleKeyboardShortcuts,
      shortcutCallbacks: {
        onMove: this.moveSelection,
        ...this.props.instancesEditorShortcutsCallbacks,
      },
    });
    this.keyboardShortcuts = keyboardShortcuts;

    // Each instances editor keeps a WebGL context and its textures alive.
    if (this._stopNativeAppActivity) this._stopNativeAppActivity();
    this._stopNativeAppActivity = startNativeAppActivity('instances-editor');

    // Add the renderer view element to the DOM
    activeCanvasArea.appendChild(gameCanvas);
    this.statusBar = new StatusBar({
      container: activeCanvasArea,
      getLastCursorSceneCoordinates: this.getLastCursorSceneCoordinates,
      isPointerOverCanvas: () => this._isPointerOverCanvas,
    });

    gameCanvas.style.outline = 'none';

    this.longTouchHandler = new LongTouchHandler({
      canvas: gameCanvas,
      onLongTouch: (event) =>
        this.props.onContextMenu(event.clientX, event.clientY),
    });

    const onWheel = (event: WheelEvent) => {
      if (this._unmounted) return;
      this.fpsLimiter.notifyInteractionHappened();
      const zoomFactor = this.getZoomFactor();
      if (keyboardShortcuts.shouldZoom(event)) {
        this.zoomOnCursorBy(getWheelStepZoomFactor(-event.deltaY));
      } else if (keyboardShortcuts.shouldScrollHorizontally()) {
        const deltaX = event.deltaY / (5 * zoomFactor);
        this.scrollBy(-deltaX, 0);
      } else {
        const deltaX = event.deltaX / (5 * zoomFactor);
        const deltaY = event.deltaY / (5 * zoomFactor);
        this.scrollBy(deltaX, deltaY);
      }

      event.preventDefault();
    };
    const onCanvasMouseMove = (event: MouseEvent) => {
      if (this._unmounted) return;
      this._isPointerOverCanvas = true;
      this._onMouseMove(event.offsetX, event.offsetY);
      if (this.props.onMouseMove) this.props.onMouseMove(event);
    };
    const onCanvasMouseOut = (event: MouseEvent) => {
      if (this._unmounted) return;
      this._isPointerOverCanvas = false;
      if (this.props.onMouseLeave) this.props.onMouseLeave(event);
    };
    const onCanvasFocusOut = () => {
      keyboardShortcuts.resetModifiers();
    };

    gameCanvas.onwheel = onWheel;
    gameCanvas.setAttribute('tabIndex', '-1');
    // Listened on the window (in the capture phase, as tree views stop the propagation)
    // so that shortcuts also work when the canvas is only hovered, like the wheel zoom.
    window.addEventListener('keydown', keyboardShortcuts.onKeyDown, true);
    // Key releases are always handled, so that a key released outside the canvas or
    // while the window is blurred is not considered as still pressed.
    window.addEventListener('keyup', keyboardShortcuts.onKeyUp, true);
    window.addEventListener('blur', keyboardShortcuts.resetModifiers);
    gameCanvas.addEventListener('mousedown', keyboardShortcuts.onMouseDown);
    gameCanvas.addEventListener('mouseup', keyboardShortcuts.onMouseUp);
    gameCanvas.addEventListener('mousemove', onCanvasMouseMove);
    gameCanvas.addEventListener('mouseout', onCanvasMouseOut);
    gameCanvas.addEventListener('focusout', onCanvasFocusOut);

    this._cleanupCanvasEventListeners = () => {
      gameCanvas.onwheel = null;
      gameCanvas.removeEventListener(
        'mousedown',
        keyboardShortcuts.onMouseDown
      );
      gameCanvas.removeEventListener('mouseup', keyboardShortcuts.onMouseUp);
      gameCanvas.removeEventListener('mousemove', onCanvasMouseMove);
      gameCanvas.removeEventListener('mouseout', onCanvasMouseOut);
      gameCanvas.removeEventListener('focusout', onCanvasFocusOut);
    };

    this.stagePixiContainer = new PIXI.Container();
    this.backgroundPixiContainer = new PIXI.Container();
    this.instancesPixiContainer = new PIXI.Container();
    this.uiPixiContainer = new PIXI.Container();
    this.stagePixiContainer.addChild(this.backgroundPixiContainer);

    this.backgroundArea = new PIXI.Container();
    this.backgroundArea.hitArea = new PIXI.Rectangle(
      0,
      0,
      currentWidth,
      currentHeight
    );
    panable(this.backgroundArea);
    this.backgroundArea.addEventListener('mousedown', (event) =>
      this._onDownBackground(event.global.x, event.global.y, event)
    );
    this.backgroundArea.addEventListener('mouseup', (event) =>
      this._onUpBackground(event.global.x, event.global.y, event)
    );
    this.backgroundArea.addEventListener(
      'rightclick',
      (interactionEvent: PIXI.FederatedPointerEvent) => {
        const event =
          interactionEvent.originalEvent as unknown as PIXI.FederatedPointerEvent;
        this._onRightClicked({
          offsetX: event.offsetX,
          offsetY: event.offsetY,
          x: event.clientX,
          y: event.clientY,
          ignoreSelectedObjectNamesForContextMenu: true,
        });

        return false;
      }
    );
    this.backgroundArea.addEventListener('touchstart', (event) => {
      if (
        shouldBeHandledByPinch(event.originalEvent as unknown as TouchEvent)
      ) {
        return;
      }

      this._onDownBackground(event.global.x, event.global.y);
    });
    this.backgroundArea.addEventListener('touchend', (event) => {
      if (
        shouldBeHandledByPinch(event.originalEvent as unknown as TouchEvent)
      ) {
        return;
      }

      this._onUpBackground(event.global.x, event.global.y);
    });
    this.backgroundArea.on('panmove', (event: PanMoveEvent) =>
      this._onPanMove(
        event.deltaX,
        event.deltaY,
        event.data.global.x,
        event.data.global.y
      )
    );
    this.backgroundArea.addEventListener('panend', (event) => this._onPanEnd());
    this.stagePixiContainer.addChild(this.backgroundArea);
    this.stagePixiContainer.addChild(this.instancesPixiContainer);
    this.stagePixiContainer.addChild(this.uiPixiContainer);

    const areaRectangle = this._getAreaRectangle();
    const viewPosition = new ViewPosition({
      initialViewX:
        this.props.editorViewPosition2D.viewX === null
          ? areaRectangle.centerX()
          : this.props.editorViewPosition2D.viewX,
      initialViewY:
        this.props.editorViewPosition2D.viewY === null
          ? areaRectangle.centerY()
          : this.props.editorViewPosition2D.viewY,
      width: currentWidth,
      height: currentHeight,
      instancesEditorSettings: this.props.instancesEditorSettings,
    });
    this.viewPosition = viewPosition;

    this.grid = new Grid({
      viewPosition,
      instancesEditorSettings: this.props.instancesEditorSettings,
    });
    this.uiPixiContainer.addChild(this.grid.getPixiObject());

    this.pinchHandler = new PinchHandler({
      canvas: gameCanvas,
      setZoomFactor: this.setZoomFactor,
      getZoomFactor: this.getZoomFactor,
      viewPosition,
    });

    this.canvasCursor = new CanvasCursor({
      canvas: activeCanvasArea,
      shouldMoveView: () => keyboardShortcuts.shouldMoveView(),
    });

    this._instancesAdder = new InstancesAdder({
      placement: this.props,
      project: this.props.project,
      instances: this.props.initialInstances,
      instancesEditorSettings: this.props.instancesEditorSettings,
    });

    this._mountEditorComponents(this.props);
    this._renderScene();
    if (this.props.onViewPositionChanged) {
      // Call it at the end, so that the top component knows the view position
      // is initialized.
      this.props.onViewPositionChanged(viewPosition);
    }
  }

  /**
   * Force the internal InstancesRenderer to be destroyed and recreated
   * (as well as other components holding references to instances). Call
   * this when the initial instances were recreated to ensure that there
   * is not mismatch between renderers and the instances that were updated.
   */
  forceRemount = () => {
    if (this._unmounted || !this.pixiRenderer) {
      return;
    }
    this._mountEditorComponents(this.props);
  };

  _unmountEditorComponents() {
    const teardownHelper = <T extends { delete: () => void }>(
      parent: PIXI.Container | null,
      helper: T | null,
      pixiObject?: PIXI.Container
    ): null => {
      if (!helper) return null;
      if (parent && !parent.destroyed && pixiObject) {
        parent.removeChild(pixiObject);
      }
      helper.delete();
      return null;
    };

    // Remove and delete any existing editor component.
    this.highlightedInstance = teardownHelper(
      this.uiPixiContainer,
      this.highlightedInstance,
      this.highlightedInstance?.getPixiObject()
    );
    this.hiddenInstancesDecorations = teardownHelper(
      this.uiPixiContainer,
      this.hiddenInstancesDecorations,
      this.hiddenInstancesDecorations?.getPixiObject()
    );
    this.tileMapPaintingPreview = teardownHelper(
      this.uiPixiContainer,
      this.tileMapPaintingPreview,
      this.tileMapPaintingPreview?.getPixiObject()
    );
    this.clickInterceptor = teardownHelper(
      this.uiPixiContainer,
      this.clickInterceptor,
      this.clickInterceptor?.getPixiObject()
    );
    this.selectedInstances = teardownHelper(
      this.uiPixiContainer,
      this.selectedInstances,
      this.selectedInstances?.getPixiContainer()
    );
    this.instancesRenderer = teardownHelper(
      this.instancesPixiContainer,
      this.instancesRenderer,
      this.instancesRenderer?.getPixiContainer()
    );
    this.selectionRectangle = teardownHelper(
      this.uiPixiContainer,
      this.selectionRectangle,
      this.selectionRectangle?.getPixiObject()
    );
    this.windowBorder = teardownHelper(
      this.uiPixiContainer,
      this.windowBorder,
      this.windowBorder?.getPixiObject()
    );
    this.windowMask = teardownHelper(
      this.uiPixiContainer,
      this.windowMask,
      this.windowMask?.getPixiObject()
    );
    this.background = teardownHelper(
      this.backgroundPixiContainer,
      this.background,
      this.background?.getPixiObject()
    );
    this.profilerBar = teardownHelper(
      this.uiPixiContainer,
      this.profilerBar,
      this.profilerBar?.getPixiObject()
    );
  }

  _mountEditorComponents(props: Props) {
    this._unmountEditorComponents();

    if (
      this._unmounted ||
      !this.pixiRenderer ||
      !this.uiPixiContainer ||
      !this.instancesPixiContainer ||
      !this.backgroundPixiContainer ||
      !this.viewPosition ||
      !this.keyboardShortcuts
    ) {
      return;
    }

    this.instancesRenderer = new InstancesRenderer({
      project: props.project,
      layout: props.layout || null,
      layersContainer: props.layersContainer,
      globalObjectsContainer: props.globalObjectsContainer,
      objectsContainer: props.objectsContainer,
      instances: props.initialInstances,
      viewPosition: this.viewPosition,
      onOverInstance: this._onOverInstance,
      onMoveInstance: this._onMoveInstance,
      onMoveInstanceEnd: this._onMoveInstanceEnd,
      onDownInstance: this._onDownInstance,
      onUpInstance: this._onUpInstance,
      onOutInstance: this._onOutInstance,
      onInstanceClicked: this._onInstanceClicked,
      onInstanceRightClicked: this._onInstanceRightClicked,
      onInstanceDoubleClicked: this._onInstanceDoubleClicked,
      showObjectInstancesIn3D: this._showObjectInstancesIn3D,
    });
    if (this._renderingPausedReasons.size > 0) {
      this.instancesRenderer.getPixiContainer().eventMode = 'none';
    }
    this.selectionRectangle = new SelectionRectangle({
      instances: props.initialInstances,
      instanceMeasurer: this.instancesRenderer.getInstanceMeasurer(),
      toSceneCoordinates: this.viewPosition.toSceneCoordinates,
    });
    this.selectedInstances = new SelectedInstances({
      instancesSelection: props.instancesSelection,
      shouldDisplayHandles: this.shouldDisplayClickableHandles,
      onResize: this._onResize,
      onResizeEnd: this._onResizeEnd,
      onRotate: this._onRotate,
      onRotateEnd: this._onRotateEnd,
      instanceMeasurer: this.instancesRenderer.getInstanceMeasurer(),
      toCanvasCoordinates: this.viewPosition.toCanvasCoordinates,
      getFillColor: this.getSelectedInstancesObjectFillColor,
      screenType: props.screenType,
      keyboardShortcuts: this.keyboardShortcuts,
      onPanMove: this._onPanMove,
      onPanEnd: this._onPanEnd,
    });
    this.tileMapPaintingPreview = new TileMapPaintingPreview({
      instancesSelection: props.instancesSelection,
      project: props.project,
      globalObjectsContainer: props.globalObjectsContainer,
      objectsContainer: props.objectsContainer,
      getTileMapTileSelection: this.getTileMapTileSelection,
      getRendererOfInstance: this.getRendererOfInstance,
      getCoordinatesToRender: this.getCoordinatesToRenderTileMapPreview,
      viewPosition: this.viewPosition,
    });
    this.clickInterceptor = new ClickInterceptor({
      getTileMapTileSelection: this.getTileMapTileSelection,
      viewPosition: this.viewPosition,
      onClick: this._onInterceptClick,
      onPanMove: this._onPanMove,
      onInterceptPointerMove: () => {
        this.fpsLimiter.notifyInteractionHappened();
      },
    });
    this.highlightedInstance = new HighlightedInstance({
      instanceMeasurer: this.instancesRenderer.getInstanceMeasurer(),
      toCanvasCoordinates: this.viewPosition.toCanvasCoordinates,
      isInstanceOf3DObject: props.isInstanceOf3DObject,
    });
    this.hiddenInstancesDecorations = new HiddenInstancesDecorations({
      instances: props.initialInstances,
      layersContainer: props.layersContainer,
      instanceMeasurer: this.instancesRenderer.getInstanceMeasurer(),
      toCanvasCoordinates: this.viewPosition.toCanvasCoordinates,
    });
    this.instancesResizer = new InstancesResizer({
      instanceMeasurer: this.instancesRenderer.getInstanceMeasurer(),
      instancesEditorSettings: props.instancesEditorSettings,
    });
    this.instancesRotator = new InstancesRotator(
      this.instancesRenderer.getInstanceMeasurer()
    );
    this.instancesMover = new InstancesMover({
      instanceMeasurer: this.instancesRenderer.getInstanceMeasurer(),
      instancesEditorSettings: props.instancesEditorSettings,
    });
    this.windowBorder = new WindowBorder({
      project: props.project,
      layout: props.layout,
      eventsBasedObjectVariant: props.eventsBasedObjectVariant,
      toCanvasCoordinates: this.viewPosition.toCanvasCoordinates,
    });
    this.windowMask = new WindowMask({
      project: props.project,
      viewPosition: this.viewPosition,
      instancesEditorSettings: props.instancesEditorSettings,
    });
    this.profilerBar = new ProfilerBar();

    this.uiPixiContainer.addChild(this.selectionRectangle.getPixiObject());
    this.instancesPixiContainer.addChild(
      this.instancesRenderer.getPixiContainer()
    );
    this.uiPixiContainer.addChild(this.windowBorder.getPixiObject());
    this.uiPixiContainer.addChild(this.windowMask.getPixiObject());
    this.uiPixiContainer.addChild(this.selectedInstances.getPixiContainer());
    this.uiPixiContainer.addChild(this.highlightedInstance.getPixiObject());
    this.uiPixiContainer.addChild(
      this.hiddenInstancesDecorations.getPixiObject()
    );
    this.uiPixiContainer.addChild(this.tileMapPaintingPreview.getPixiObject());
    this.uiPixiContainer.addChild(this.clickInterceptor.getPixiObject());
    this.uiPixiContainer.addChild(this.profilerBar.getPixiObject());

    this.background = new Background({
      width: props.width || 1,
      height: props.height || 1,
      layout: props.layout || null,
    });
    this.backgroundPixiContainer.addChild(this.background.getPixiObject());
  }

  /**
   * Keyboard shortcuts are handled when the canvas is hovered by the cursor, or when it
   * is focused - so that they can be used without having to click on the canvas first,
   * consistently with the mouse wheel zoom that already works when only hovering.
   */
  _shouldHandleKeyboardShortcuts = (): boolean =>
    !this.props.pauseRendering &&
    !!this.pixiRenderer &&
    // Don't handle shortcuts while a text is edited or a dialog is opened.
    !isUserTyping() &&
    !(
      document.activeElement &&
      document.activeElement.closest('[role="dialog"]')
    ) &&
    (this.spatialViewport.current
      ? document.activeElement === this.spatialViewport.current.canvas.current
      : this._isPointerOverCanvas ||
        (document.activeElement as unknown) === this.pixiRenderer.canvas);

  componentWillUnmount() {
    // This is an antipattern and is theoretically not needed, but help
    // to protect against renders after the component is unmounted.
    this._unmounted = true;

    if (this._stopNativeAppActivity) {
      this._stopNativeAppActivity();
      this._stopNativeAppActivity = null;
    }
    if (this._cleanupCanvasEventListeners) {
      this._cleanupCanvasEventListeners();
      this._cleanupCanvasEventListeners = null;
    }
    if (this.keyboardShortcuts) {
      const { onKeyDown, onKeyUp, resetModifiers } = this.keyboardShortcuts;
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', resetModifiers);
      this.keyboardShortcuts = null;
    }

    if (this.nextFrame) {
      cancelAnimationFrame(this.nextFrame);
      this.nextFrame = 0;
    }
    this.onInstancesMovedDebounced.cancel();

    // Tear down mounted editor components once before container destruction so
    // WASM functors, Graphics contexts, and owned textures are never double-freed.
    this._unmountEditorComponents();

    if (this.grid) {
      if (this.uiPixiContainer && !this.uiPixiContainer.destroyed) {
        this.uiPixiContainer.removeChild(this.grid.getPixiObject());
      }
      this.grid.delete();
      this.grid = null;
    }
    if (this._instancesAdder) {
      this._instancesAdder.unmount();
      this._instancesAdder = null;
    }
    if (this.pinchHandler) {
      this.pinchHandler.unmount();
      this.pinchHandler = null;
    }
    if (this.longTouchHandler) {
      this.longTouchHandler.unmount();
      this.longTouchHandler = null;
    }
    this.instancesResizer = null;
    this.instancesRotator = null;
    this.instancesMover = null;
    this.canvasCursor = null;
    this.statusBar = null;
    this.viewPosition = null;

    const destroyContainer = (container: PIXI.Container | null): null => {
      if (container && !container.destroyed) {
        container.destroy({
          children: true,
          context: true,
          texture: false,
          style: true,
        });
      }
      return null;
    };

    this.uiPixiContainer = destroyContainer(this.uiPixiContainer);
    this.instancesPixiContainer = destroyContainer(this.instancesPixiContainer);
    this.backgroundPixiContainer = destroyContainer(
      this.backgroundPixiContainer
    );
    this.backgroundArea = destroyContainer(this.backgroundArea);
    this.stagePixiContainer = destroyContainer(this.stagePixiContainer);
    if (this.pixiRenderer) {
      this.pixiRenderer.destroy();
      this.pixiRenderer = null;
    }
  }

  // To be updated, see https://reactjs.org/docs/react-component.html#unsafe_componentwillreceiveprops.
  UNSAFE_componentWillReceiveProps(nextProps: Props) {
    if (this._unmounted) return;

    if (
      nextProps.width !== this.props.width ||
      nextProps.height !== this.props.height
    ) {
      // Ensure we don't resize to 0, which is invalid for PixiJS/WebGL.
      const width = nextProps.width || 1;
      const height = nextProps.height || 1;

      if (this.pixiRenderer) {
        try {
          this.pixiRenderer.resize(width, height);
        } catch (error) {
          console.error(
            'Error while resizing the renderer, will be retried on next frame:',
            error
          );
        }
        if (this.viewPosition) {
          this.viewPosition.resize(width, height);
        }
        if (this.backgroundArea) {
          this.backgroundArea.hitArea = new PIXI.Rectangle(0, 0, width, height);
        }
        if (this.background) {
          this.background.resize(width, height);
        }

        // Avoid flickering that could happen while waiting for next animation frame.
        this.fpsLimiter.forceNextUpdate();
        this._renderScene();
      }
    }

    if (
      nextProps.instancesEditorSettings !== this.props.instancesEditorSettings
    ) {
      if (this.grid) {
        this.grid.setInstancesEditorSettings(nextProps.instancesEditorSettings);
      }
      if (this.instancesMover) {
        this.instancesMover.setInstancesEditorSettings(
          nextProps.instancesEditorSettings
        );
      }
      if (this.instancesResizer) {
        this.instancesResizer.setInstancesEditorSettings(
          nextProps.instancesEditorSettings
        );
      }
      if (this.windowMask) {
        this.windowMask.setInstancesEditorSettings(
          nextProps.instancesEditorSettings
        );
      }
      if (this.viewPosition) {
        this.viewPosition.setInstancesEditorSettings(
          nextProps.instancesEditorSettings
        );
      }
      if (this._instancesAdder) {
        this._instancesAdder.setInstancesEditorSettings(
          nextProps.instancesEditorSettings
        );
      }
    }

    if (nextProps.screenType !== this.props.screenType) {
      if (this.selectedInstances) {
        this.selectedInstances.setScreenType(nextProps.screenType);
      }
    }

    if (
      this.props.project.ptr !== nextProps.project.ptr ||
      this.props.layout?.ptr !== nextProps.layout?.ptr ||
      this.props.initialInstances.ptr !== nextProps.initialInstances.ptr
    ) {
      this.spatialCamera = null;
    }

    if (
      this.pixiRenderer &&
      (this.props.layout !== nextProps.layout ||
        this.props.layersContainer !== nextProps.layersContainer ||
        this.props.objectsContainer !== nextProps.objectsContainer ||
        this.props.initialInstances !== nextProps.initialInstances ||
        this.props.project !== nextProps.project)
    ) {
      this._mountEditorComponents(nextProps);
    }

    // For avoiding useless renderings, which is costly for CPU/GPU, when the editor
    // is not displayed, `pauseRendering` prop can be set to true.
    if (nextProps.pauseRendering && !this.props.pauseRendering)
      this.pauseSceneRendering('inactive');

    if (!nextProps.pauseRendering && this.props.pauseRendering)
      this.resumeSceneRendering('inactive');
  }

  /**
   * Delete instance renderers of the specified objects, which will then be recreated during
   * the next render. Call this when an object resources may have changed (for example, a modified image),
   * and you want the instances of objects to reflect the changes.
   * See also ResourcesLoader and PixiResourcesLoader.
   * @param {string} objectName The name of the object for which instance must be re-rendered.
   */
  resetInstanceRenderersFor = (objectName: string) => {
    if (this.instancesRenderer)
      this.instancesRenderer.resetInstanceRenderersFor(objectName);
  };

  zoomBy = (value: number) => {
    this.setZoomFactor(this.getZoomFactor() * value);
  };

  /**
   * Zoom and scroll so that the cursor stays on the same position scene-wise.
   */
  zoomOnCursorBy(value: number) {
    if (this.spatialViewport.current) return this.zoomBy(value);
    const beforeZoomCursorPosition = this.getLastCursorSceneCoordinates();
    if (!beforeZoomCursorPosition) return;
    this.setZoomFactor(this.getZoomFactor() * value);
    const afterZoomCursorPosition = this.getLastCursorSceneCoordinates();
    if (!afterZoomCursorPosition) return;
    // Compensate for the cursor change in position
    this.scrollBy(
      beforeZoomCursorPosition[0] - afterZoomCursorPosition[0],
      beforeZoomCursorPosition[1] - afterZoomCursorPosition[1]
    );
  }

  getTileMapTileSelection = (): TileMapTileSelection | null | undefined => {
    return this.props.tileMapTileSelection;
  };

  getSelectedInstancesObjectFillColor = (
    isLocked: boolean
  ): {
    color: number;
    alpha: number;
  } => {
    if (this.props.tileMapTileSelection) return { color: 0xfff, alpha: 0 };
    return { color: isLocked ? 0xbc5753 : 0x6868e8, alpha: 1 };
  };

  shouldDisplayClickableHandles = (): boolean =>
    !this.props.tileMapTileSelection;

  getZoomFactor = (): number => {
    if (this.spatialViewport.current) {
      const c = this.spatialViewport.current.camera;
      return c.focal / c.distance;
    }
    return this.props.instancesEditorSettings.zoomFactor;
  };

  setZoomFactor = (zoomFactor: number) => {
    if (this.spatialViewport.current) {
      this.spatialViewport.current.camera.zoom(
        this.getZoomFactor() / clampInstancesEditorZoom(zoomFactor)
      );
      this.fpsLimiter.forceNextUpdate();
      return;
    }
    this.props.instancesEditorSettings.zoomFactor =
      clampInstancesEditorZoom(zoomFactor);

    this.props.onInstancesEditorSettingsMutated(
      this.props.instancesEditorSettings
    );
  };

  /**
   * Immediately add serialized instances at the given
   * position (in scene coordinates).
   */
  addSerializedInstances = (options: {
    position: [number, number];
    copyReferential: [number, number];
    serializedInstances: Array<Record<string, unknown>>;
    addInstancesInTheForeground?: boolean;
    doesObjectExistInContext: (arg0: string) => boolean;
  }): Array<gdInitialInstance> => {
    if (!this._instancesAdder) return [];
    return this._instancesAdder.addSerializedInstances(options);
  };

  snapSelection = (instances: gdInitialInstance[]) => {
    if (!this.instancesMover) return;
    this.instancesMover.snapSelection(instances);
  };

  /**
   * Immediately add instances for the specified objects at the given
   * position (in scene coordinates) given their names.
   */
  addInstances = (
    pos: [number, number],
    objectNames: Array<string>,
    layer: string,
    z?: number
  ): Array<gdInitialInstance> => {
    if (!this._instancesAdder) return [];
    return this._instancesAdder.addInstances(pos, objectNames, layer, z);
  };

  _onMouseMove = (x: number, y: number) => {
    this.lastCursorX = x;
    this.lastCursorY = y;
  };

  _onInterceptClick = (
    sceneCoordinates: Array<{
      x: number;
      y: number;
    }>
  ) => {
    const {
      tileMapTileSelection,
      instancesSelection,
      globalObjectsContainer,
      objectsContainer,
    } = this.props;
    if (!tileMapTileSelection) {
      return;
    }
    const selectedInstances = instancesSelection.getSelectedInstances();
    if (selectedInstances.length !== 1) return;
    const selectedInstance = selectedInstances[0];
    const object = getObjectByName(
      globalObjectsContainer,
      objectsContainer,
      selectedInstance.getObjectName()
    );
    if (!object) return;
    const renderedInstance = this.getRendererOfInstance(selectedInstance);
    if (
      object.getType() === 'TileMap::SimpleTileMap' &&
      isEditableTileMapRenderedInstance(renderedInstance)
    ) {
      const editableTileMap = renderedInstance.getEditableTileMap();
      if (!editableTileMap) {
        console.error(
          `Could not find the editable tile map for instance of object ${selectedInstance.getObjectName()}`
        );
        return;
      }
      const sceneToTileMapTransformation = new AffineTransformation();
      const tileMapToSceneTransformation = new AffineTransformation();
      const scales = updateSceneToTileMapTransformation(
        selectedInstance,
        renderedInstance,
        sceneToTileMapTransformation,
        tileMapToSceneTransformation
      );
      if (!scales) return;
      const { scaleX, scaleY } = scales;
      const tileSet = getTileSet(object);
      if (!tileSet.atlasImage) {
        console.warn('Trying to paint on a tilemap without an atlas image.');
        return;
      }
      if (isTileSetBadlyConfigured(tileSet)) {
        console.warn(
          'Trying to paint on a tilemap with a badly configured tileset.'
        );
        return;
      }
      const tileMapGridCoordinates =
        getTilesGridCoordinatesFromPointerSceneCoordinates({
          tileMapTileSelection,
          coordinates: sceneCoordinates,
          tileSize: tileSet.tileSize,
          sceneToTileMapTransformation,
        });

      let shouldTrimAfterOperations = false;

      // Handle picker tool: select the tile that was clicked on the scene
      if (tileMapTileSelection.kind === 'picker') {
        if (tileMapGridCoordinates.length === 0) return;
        const { topLeftCorner } = tileMapGridCoordinates[0];

        const clickX = topLeftCorner.x;
        const clickY = topLeftCorner.y;

        const layer = editableTileMap.getTileLayer(0);
        if (!layer) return;

        // Get the tile ID at the clicked position
        const tileId = layer.getTileId(clickX, clickY);

        // If there's no tile at this position, do nothing
        if (tileId === -1) return;

        // Convert the tile ID to tileset grid coordinates
        const tilesetCoordinates = getGridCoordinatesFromTileId({
          id: tileId,
          columnCount: tileSet.columnCount,
        });

        // Select this tile in the tileset and restore the previous tool
        const newSelection = createSelectionWithPreviousTool(
          this._previousToolBeforePicker,
          [tilesetCoordinates, tilesetCoordinates],
          { horizontal: false, vertical: false }
        );
        this.props.onSelectTileMapTile(newSelection);

        return;
      }

      if (tileMapTileSelection.kind === 'floodfill') {
        // Flood fill: get the single clicked grid coordinate.
        if (tileMapGridCoordinates.length === 0) return;
        const { topLeftCorner, tileCoordinates } = tileMapGridCoordinates[0];
        if (!tileCoordinates) return;

        const clickX = topLeftCorner.x;
        const clickY = topLeftCorner.y;

        const layer = editableTileMap.getTileLayer(0);
        if (!layer) return;

        // Get the tile ID of the clicked position (the tile being replaced).
        const targetTileId = layer.getTileId(clickX, clickY);

        const newTileId = getTileIdFromGridCoordinates({
          columnCount: tileSet.columnCount,
          ...tileCoordinates,
        });
        const tileDefinition = editableTileMap.getTileDefinition(newTileId);
        if (!tileDefinition) return;

        // BFS flood fill over tiles matching the target tile (4-directional).
        const dimX = editableTileMap.getDimensionX();
        const dimY = editableTileMap.getDimensionY();
        const queue: Array<{
          x: number;
          y: number;
        }> = [];
        const visited = new Set<string>();

        if (clickX >= 0 && clickX < dimX && clickY >= 0 && clickY < dimY) {
          queue.push({ x: clickX, y: clickY });
          visited.add(`${clickX},${clickY}`);
        }

        while (queue.length > 0) {
          const current = queue.shift();
          if (!current) continue;

          if (
            current.x < 0 ||
            current.x >= dimX ||
            current.y < 0 ||
            current.y >= dimY
          )
            continue;

          const currentTileId = layer.getTileId(current.x, current.y);
          if (currentTileId !== targetTileId) continue;

          editableTileMap.setTile(current.x, current.y, 0, newTileId);
          editableTileMap.flipTileOnX(
            current.x,
            current.y,
            0,
            tileMapTileSelection.flipHorizontally
          );
          editableTileMap.flipTileOnY(
            current.x,
            current.y,
            0,
            tileMapTileSelection.flipVertically
          );

          // Add neighbors if not already visited
          const neighbors = [
            { x: current.x - 1, y: current.y },
            { x: current.x + 1, y: current.y },
            { x: current.x, y: current.y - 1 },
            { x: current.x, y: current.y + 1 },
          ];

          for (const neighbor of neighbors) {
            const key = `${neighbor.x},${neighbor.y}`;
            if (!visited.has(key)) {
              visited.add(key);
              queue.push(neighbor);
            }
          }
        }
      } else if (getTileMapPaintingSelection(tileMapTileSelection)) {
        const paintingSelection =
          getTileMapPaintingSelection(tileMapTileSelection);
        if (!paintingSelection) return;
        shouldTrimAfterOperations = editableTileMap.isEmpty();
        // TODO: Optimize list execution to make sure the most important size changing operations are done first.
        let cumulatedUnshiftedRows = 0,
          cumulatedUnshiftedColumns = 0;

        const layer = editableTileMap.getTileLayer(0);
        if (!layer) return;

        tileMapGridCoordinates.forEach(
          ({ bottomRightCorner, topLeftCorner, tileCoordinates }) => {
            if (!tileCoordinates) return;
            const tileId = getTileIdFromGridCoordinates({
              columnCount: tileSet.columnCount,
              ...tileCoordinates,
            });

            const tileDefinition = editableTileMap.getTileDefinition(tileId);
            if (!tileDefinition) return;

            for (
              let gridX = topLeftCorner.x;
              gridX <= bottomRightCorner.x;
              gridX++
            ) {
              for (
                let gridY = topLeftCorner.y;
                gridY <= bottomRightCorner.y;
                gridY++
              ) {
                // If rows or columns have been unshifted in the previous tile setting operations,
                // we have to take them into account for the current coordinates.
                const x = gridX + cumulatedUnshiftedColumns;
                const y = gridY + cumulatedUnshiftedRows;
                const rowsToAppend = Math.max(
                  0,
                  y - (editableTileMap.getDimensionY() - 1)
                );
                const columnsToAppend = Math.max(
                  0,
                  x - (editableTileMap.getDimensionX() - 1)
                );
                const rowsToUnshift = Math.abs(Math.min(0, y));
                const columnsToUnshift = Math.abs(Math.min(0, x));
                if (
                  rowsToAppend > 0 ||
                  columnsToAppend > 0 ||
                  rowsToUnshift > 0 ||
                  columnsToUnshift > 0
                ) {
                  editableTileMap.increaseDimensions(
                    columnsToAppend,
                    columnsToUnshift,
                    rowsToAppend,
                    rowsToUnshift
                  );
                }
                const newX = x + columnsToUnshift;
                const newY = y + rowsToUnshift;

                editableTileMap.setTile(newX, newY, 0, tileId);
                editableTileMap.flipTileOnX(
                  newX,
                  newY,
                  0,
                  paintingSelection.flipHorizontally
                );
                editableTileMap.flipTileOnY(
                  newX,
                  newY,
                  0,
                  paintingSelection.flipVertically
                );

                cumulatedUnshiftedRows += rowsToUnshift;
                cumulatedUnshiftedColumns += columnsToUnshift;
                // The instance angle is not considered when moving the instance after
                // rows/columns were added/removed because the instance position does not
                // include the rotation transformation. Otherwise, we could have used
                // tileMapToSceneTransformation to get the new position.
                selectedInstance.setX(
                  selectedInstance.getX() -
                    columnsToUnshift * (tileSet.tileSize * scaleX)
                );
                selectedInstance.setY(
                  selectedInstance.getY() -
                    rowsToUnshift * (tileSet.tileSize * scaleY)
                );
                if (selectedInstance.hasCustomSize()) {
                  selectedInstance.setCustomWidth(
                    selectedInstance.getCustomWidth() +
                      tileSet.tileSize *
                        scaleX *
                        (columnsToAppend + columnsToUnshift)
                  );
                  selectedInstance.setCustomHeight(
                    selectedInstance.getCustomHeight() +
                      tileSet.tileSize * scaleY * (rowsToAppend + rowsToUnshift)
                  );
                }
              }
            }
          }
        );
      } else if (tileMapTileSelection.kind === 'erase') {
        const { bottomRightCorner, topLeftCorner } = tileMapGridCoordinates[0];
        for (
          let gridX = topLeftCorner.x;
          gridX <= bottomRightCorner.x;
          gridX++
        ) {
          for (
            let gridY = topLeftCorner.y;
            gridY <= bottomRightCorner.y;
            gridY++
          ) {
            editableTileMap.removeTile(gridX, gridY, 0);
          }
        }

        shouldTrimAfterOperations = true;
      } else {
        return;
      }

      if (shouldTrimAfterOperations) {
        const trimData = editableTileMap.trimEmptyColumnsAndRowToFitLayer(0);
        if (trimData) {
          const { shiftedRows, shiftedColumns, poppedRows, poppedColumns } =
            trimData;
          // The instance angle is not considered when moving the instance after
          // rows/columns were added/removed because the instance position does not
          // include the rotation transformation. Otherwise, we could have used
          // tileMapToSceneTransformation to get the new position.
          selectedInstance.setX(
            selectedInstance.getX() +
              shiftedColumns * (tileSet.tileSize * scaleX)
          );
          selectedInstance.setY(
            selectedInstance.getY() + shiftedRows * (tileSet.tileSize * scaleY)
          );
          if (selectedInstance.hasCustomSize()) {
            selectedInstance.setCustomWidth(
              selectedInstance.getCustomWidth() -
                tileSet.tileSize * scaleX * (poppedColumns + shiftedColumns)
            );
            selectedInstance.setCustomHeight(
              selectedInstance.getCustomHeight() -
                tileSet.tileSize * scaleY * (poppedRows + shiftedRows)
            );
          }
        }
      }
      if (renderedInstance.updatePixiTileMap) {
        renderedInstance.updatePixiTileMap();
      }
      selectedInstance.setRawStringProperty(
        'tilemap',
        JSON.stringify(editableTileMap.toJSObject())
      );
      this.props.onInstancesResized([selectedInstance]);
    }
  };

  getRendererOfInstance = (
    instance: gdInitialInstance
  ): RenderedInstance | Rendered3DInstance | null => {
    if (!this.instancesRenderer) return null;
    return this.instancesRenderer.getRendererOfInstance(
      instance.getLayer(),
      instance
    );
  };

  _onDownBackground = (
    x: number,
    y: number,
    event?: PIXI.FederatedPointerEvent
  ) => {
    if (!this.keyboardShortcuts) return;
    this.lastCursorX = x;
    this.lastCursorY = y;
    (this.pixiRenderer?.canvas as HTMLCanvasElement | undefined)?.focus();

    // KeyboardShortcuts.shouldMoveView cannot be used here because
    // the click event fires first on the background, then on the pixi
    // view which KeyboardShortcuts listens to. So KeyboardShortcuts
    // will always be late.
    const shouldMoveView =
      this.keyboardShortcuts.shouldMoveView() ||
      (event ? event.button === MID_MOUSE_BUTTON : false);

    // Selection rectangle is only drawn in _onPanMove,
    // which can happen a few milliseconds after a background
    // click/touch - enough to have the selection rectangle being
    // offset from the first click - which looks laggy. Set
    // the start position now.
    if (!shouldMoveView && this.selectionRectangle) {
      this.selectionRectangle.startSelectionRectangle(x, y);
    }
  };

  _onPanMove = (deltaX: number, deltaY: number, x: number, y: number) => {
    if (!this.keyboardShortcuts) return;
    this.fpsLimiter.notifyInteractionHappened();
    if (this.keyboardShortcuts.shouldMoveView()) {
      const sceneDeltaX = deltaX / this.getZoomFactor();
      const sceneDeltaY = deltaY / this.getZoomFactor();

      this.scrollBy(-sceneDeltaX, -sceneDeltaY);
      return;
    }

    if (
      this.selectionRectangle &&
      this.selectionRectangle.hasStartedSelectionRectangle()
    ) {
      this.selectionRectangle.updateSelectionRectangle(x, y);
      return;
    }
  };

  _getLayersLocks = (): Record<string, boolean> => {
    const { layersContainer } = this.props;
    const layersLocks: Record<string, boolean> = {};
    for (let i = 0; i < layersContainer.getLayersCount(); i++) {
      const layer = layersContainer.getLayerAt(i);
      layersLocks[layersContainer.getLayerAt(i).getName()] =
        !layer.getVisibility() || layer.isLocked();
    }
    return layersLocks;
  };

  _onUpBackground = (
    x: number,
    y: number,
    event?: PIXI.FederatedPointerEvent
  ) => {
    if (
      this.selectionRectangle &&
      this.selectionRectangle.hasStartedSelectionRectangle()
    ) {
      this._selectInstanceInsideSelectionRectangle();
    }
  };

  _onPanEnd = () => {
    // When a pan is ended, this can be that either the user was making
    // a selection, or that the user was moving the view.
    if (
      this.selectionRectangle &&
      this.selectionRectangle.hasStartedSelectionRectangle()
    ) {
      this._selectInstanceInsideSelectionRectangle();
    }
  };

  _selectInstanceInsideSelectionRectangle = () => {
    if (!this.selectionRectangle || !this.keyboardShortcuts) return;
    let instancesSelected = this.selectionRectangle.endSelectionRectangle();

    this.props.instancesSelection.selectInstances({
      instances: instancesSelected,
      multiSelect: this.keyboardShortcuts.shouldMultiSelect(),
      layersLocks: this._getLayersLocks(),
    });
    instancesSelected = this.props.instancesSelection.getSelectedInstances();
    this.props.onInstancesSelected(instancesSelected);
  };

  _onInstanceClicked = (instance: gdInitialInstance) => {
    this.fpsLimiter.notifyInteractionHappened();
    (this.pixiRenderer?.canvas as HTMLCanvasElement | undefined)?.focus();
  };

  _onInstanceRightClicked = (coordinates: {
    offsetX: number;
    offsetY: number;
    x: number;
    y: number;
  }) => {
    this._onRightClicked({
      ...coordinates,
      ignoreSelectedObjectNamesForContextMenu: false,
    });
  };

  _onRightClicked = ({
    offsetX,
    offsetY,
    x,
    y,
    ignoreSelectedObjectNamesForContextMenu,
  }: {
    offsetX: number;
    offsetY: number;
    x: number;
    y: number;
    ignoreSelectedObjectNamesForContextMenu?: boolean;
  }) => {
    this.lastContextMenuX = offsetX;
    this.lastContextMenuY = offsetY;
    if (this.props.onContextMenu) {
      this.props.onContextMenu(x, y, !!ignoreSelectedObjectNamesForContextMenu);
    }
  };

  _onInstanceDoubleClicked = (instance: gdInitialInstance) => {
    if (!this.keyboardShortcuts) return;
    if (!this.keyboardShortcuts.shouldIgnoreDoubleClick()) {
      this.props.onInstanceDoubleClicked(instance);
    }
  };

  _onOverInstance = (instance: gdInitialInstance) => {
    if (!this.instancesMover?.isMoving() && this.highlightedInstance)
      this.highlightedInstance.setInstance(instance);
  };

  _onDownInstance = (
    instance: gdInitialInstance,
    sceneX: number,
    sceneY: number
  ) => {
    if (!this.keyboardShortcuts || !this.viewPosition || !this.instancesMover) {
      return;
    }
    this.fpsLimiter.notifyInteractionHappened();

    this.hasCursorMovedSinceItIsDown = false;
    this._instanceUnderPointerDown = instance;

    if (this.keyboardShortcuts.shouldMoveView()) {
      // If the user wants to move the view, discard the click on an instance:
      // it's just the beginning of the user panning the view.
      return;
    }

    if (
      this.keyboardShortcuts.shouldStartRectangleSelectionInsteadOfSelecting()
    ) {
      const canvasPosition = this.viewPosition.toCanvasCoordinates(
        sceneX,
        sceneY
      );
      if (this.selectionRectangle) {
        this.selectionRectangle.startSelectionRectangle(
          canvasPosition[0],
          canvasPosition[1]
        );
      }
      return;
    }

    // MultiSelect is not done here because it's the same modifier as
    // shouldStartRectangleSelectionInsteadOfSelecting.
    // It's done in _onUpInstance instead.
    this.props.instancesSelection.selectInstance({
      instance,
      multiSelect: this.keyboardShortcuts.shouldMultiSelect(),
      layersLocks: this._getLayersLocks(),
    });
    if (this.props.onInstancesSelected) {
      this.props.onInstancesSelected(
        this.props.instancesSelection.getSelectedInstances()
      );
    }

    this.instancesMover.startMove(sceneX, sceneY);
  };

  _onOutInstance = (instance: gdInitialInstance) => {
    if (
      this.highlightedInstance &&
      instance === this.highlightedInstance.getInstance()
    )
      this.highlightedInstance.setInstance(null);
  };

  _onUpInstance = (
    instance: gdInitialInstance,
    sceneX: number,
    sceneY: number
  ) => {
    if (!this.keyboardShortcuts) return;
    // Select instances on a click.
    // - In case of standard selection, it's already done in _onDownInstance
    // but selecting the same instance twice has no side effect on the
    // selection.
    // - For MultiSelect, the selection is not done in _onDownInstance.
    // Releasing the pointer after another interaction (rotating, resizing,
    // dropping an object...) must not select the instance under the pointer.
    const isUpOnInstanceUnderPointerDown =
      !!this._instanceUnderPointerDown &&
      this._instanceUnderPointerDown.ptr === instance.ptr;
    this._instanceUnderPointerDown = null;
    if (isUpOnInstanceUnderPointerDown && !this.hasCursorMovedSinceItIsDown) {
      this.props.instancesSelection.selectInstance({
        instance,
        multiSelect: this.keyboardShortcuts.shouldMultiSelect(),
        layersLocks: this._getLayersLocks(),
      });
      if (this.props.onInstancesSelected) {
        this.props.onInstancesSelected(
          this.props.instancesSelection.getSelectedInstances()
        );
      }

      if (
        this.selectionRectangle &&
        this.selectionRectangle.hasStartedSelectionRectangle()
      ) {
        this._selectInstanceInsideSelectionRectangle();
      }
    }
  };

  _onMoveInstance = (
    instance: gdInitialInstance,
    deltaX: number,
    deltaY: number
  ) => {
    if (!this.keyboardShortcuts || !this.instancesMover) return;
    this.fpsLimiter.notifyInteractionHappened();

    const isMovingForTheFirstTimeSinceItIsDown =
      !this.hasCursorMovedSinceItIsDown;
    this.hasCursorMovedSinceItIsDown = true;

    const sceneDeltaX = deltaX / this.getZoomFactor();
    const sceneDeltaY = deltaY / this.getZoomFactor();

    // It is possible for the user to start moving an instance, then press the button
    // to move the view, move it, then unpress it and continue to move the instance.
    // This means that while we're in "_onMoveInstance", we must handle view moving.
    if (this.keyboardShortcuts.shouldMoveView()) {
      this.scrollBy(-sceneDeltaX, -sceneDeltaY);
      return;
    }

    if (
      this.selectionRectangle &&
      this.selectionRectangle.hasStartedSelectionRectangle() &&
      this.selectionRectangle.selectionRectangleEnd
    ) {
      this.selectionRectangle.updateSelectionRectangle(
        this.selectionRectangle.selectionRectangleEnd.x + deltaX,
        this.selectionRectangle.selectionRectangleEnd.y + deltaY
      );
      return;
    }

    if (
      this.keyboardShortcuts.shouldCloneInstances() &&
      isMovingForTheFirstTimeSinceItIsDown
    ) {
      const selectedInstances =
        this.props.instancesSelection.getSelectedInstances();
      for (let i = 0; i < selectedInstances.length; i++) {
        const instance = selectedInstances[i];
        this.props.initialInstances
          .insertInitialInstance(instance)
          .resetPersistentUuid();
      }
    }

    if (!this.props.instancesSelection.isInstanceSelected(instance)) {
      this._onInstanceClicked(instance);
    }

    const selectedInstances =
      this.props.instancesSelection.getSelectedInstances();
    this.instancesMover.moveBy(
      selectedInstances,
      sceneDeltaX,
      sceneDeltaY,
      this.keyboardShortcuts.shouldFollowAxis(),
      this.keyboardShortcuts.shouldNotSnapToGrid()
    );
  };

  _onMoveInstanceEnd = () => {
    if (!this.instancesMover || !this.hasCursorMovedSinceItIsDown) {
      return;
    }

    if (
      this.selectionRectangle &&
      this.selectionRectangle.hasStartedSelectionRectangle()
    ) {
      this._selectInstanceInsideSelectionRectangle();
      return;
    }

    this.instancesMover.endMove();

    const selectedInstances =
      this.props.instancesSelection.getSelectedInstances();
    this.props.onInstancesMoved(selectedInstances);
  };

  _onResize = (
    deltaX: number,
    deltaY: number,
    grabbingLocation: ResizeGrabbingLocation
  ) => {
    if (!this.keyboardShortcuts || !this.instancesResizer) return;
    this.fpsLimiter.notifyInteractionHappened();
    const sceneDeltaX = deltaX / this.getZoomFactor();
    const sceneDeltaY = deltaY / this.getZoomFactor();

    const selectedInstances =
      this.props.instancesSelection.getSelectedInstances();
    const forceProportional =
      this.props.screenType === 'touch' &&
      canMoveOnX(grabbingLocation) &&
      canMoveOnY(grabbingLocation);
    const proportional =
      forceProportional || this.keyboardShortcuts.shouldResizeProportionally();
    this.instancesResizer.resizeBy(
      selectedInstances,
      sceneDeltaX,
      sceneDeltaY,
      grabbingLocation,
      proportional,
      this.keyboardShortcuts.shouldNotSnapToGrid()
    );
  };

  _onResizeEnd = () => {
    if (!this.instancesResizer) return;
    this.instancesResizer.endResize();

    const selectedInstances =
      this.props.instancesSelection.getSelectedInstances();
    this.props.onInstancesResized(selectedInstances);
  };

  _onRotate = (deltaX: number, deltaY: number) => {
    if (!this.keyboardShortcuts || !this.instancesRotator) return;
    this.fpsLimiter.notifyInteractionHappened();
    const sceneDeltaX = deltaX / this.getZoomFactor();
    const sceneDeltaY = deltaY / this.getZoomFactor();

    const selectedInstances =
      this.props.instancesSelection.getSelectedInstances();
    this.instancesRotator.rotateBy(
      selectedInstances,
      sceneDeltaX,
      sceneDeltaY,
      this.keyboardShortcuts.shouldResizeProportionally()
    );
  };

  _onRotateEnd = () => {
    if (!this.instancesRotator) return;
    this.instancesRotator.endRotate();

    const selectedInstances =
      this.props.instancesSelection.getSelectedInstances();
    this.props.onInstancesRotated(selectedInstances);
  };

  clearHighlightedInstance = () => {
    if (this.highlightedInstance) {
      this.highlightedInstance.setInstance(null);
    }
  };

  /**
   * Delete the temporary instances added while an object is dragged - ensuring
   * no reference to it is kept.
   */
  _deleteTemporaryInstances = () => {
    if (!this._instancesAdder) return;
    const instancesAdder = this._instancesAdder;
    // A temporary instance can be the highlighted one (it gets highlighted on
    // hover while being dragged over the canvas). Clear the reference before
    // it's deleted, otherwise the rendering would read the freed instance and
    // show a corrupted tooltip and a "phantom" default-texture instance.
    if (
      this.highlightedInstance &&
      instancesAdder.isTemporaryInstance(this.highlightedInstance.getInstance())
    ) {
      this.highlightedInstance.setInstance(null);
    }
    // Out of caution: a temporary instance is not expected to be selected
    // (selection only happens on a click on the canvas), but make sure the
    // selection never keeps a reference to a soon-to-be-freed instance.
    this.props.instancesSelection
      .getSelectedInstances()
      .slice()
      .forEach((instance) => {
        if (instancesAdder.isTemporaryInstance(instance)) {
          this.props.instancesSelection.unselectInstance(instance);
        }
      });
    instancesAdder.deleteTemporaryInstances();
  };

  // Debounce function to avoid storing history for each pixel move when user
  // keeps pressing an arrow key.
  onInstancesMovedDebounced = debounce(this.props.onInstancesMoved, 50, {
    trailing: true,
  });

  moveSelection = (x: number, y: number) => {
    this.fpsLimiter.notifyInteractionHappened();
    const selectedInstances =
      this.props.instancesSelection.getSelectedInstances();
    const unlockedSelectedInstances = selectedInstances.filter(
      (instance) => !instance.isLocked()
    );
    unlockedSelectedInstances.forEach((instance) => {
      instance.setX(instance.getX() + x);
      instance.setY(instance.getY() + y);
    });
    this.onInstancesMovedDebounced(unlockedSelectedInstances);
  };

  cancelClickInterception = (): boolean => {
    if (this.clickInterceptor && this.clickInterceptor.isIntercepting()) {
      this.clickInterceptor.cancelClickInterception();
      return true;
    }
    return false;
  };

  scrollBy(x: number, y: number) {
    if (!this.viewPosition) return;
    this.fpsLimiter.notifyInteractionHappened();
    this.viewPosition.scrollBy(x, y);

    if (this.props.onViewPositionChanged) {
      this.props.onViewPositionChanged(this.viewPosition);
    }
  }

  scrollTo(x: number, y: number) {
    if (!this.viewPosition) return;
    this.fpsLimiter.notifyInteractionHappened();
    this.viewPosition.scrollTo(x, y);
    if (this.props.onViewPositionChanged) {
      this.props.onViewPositionChanged(this.viewPosition);
    }
  }

  fitViewToRectangle(
    rectangle: Rectangle,
    {
      adaptZoom,
    }: {
      adaptZoom: boolean;
    }
  ) {
    if (!this.viewPosition) return;
    const idealZoom = this.viewPosition.fitToRectangle(rectangle);
    if (adaptZoom) this.setZoomFactor(idealZoom);
    if (this.props.onViewPositionChanged) {
      this.props.onViewPositionChanged(this.viewPosition);
    }
  }

  getBoundingClientRect(): {
    left: number;
    top: number;
    right: number;
    bottom: number;
  } {
    if (!this.canvasArea) return { left: 0, top: 0, right: 0, bottom: 0 };
    return this.canvasArea.getBoundingClientRect();
  }

  getContentAABB = (): Rectangle | null => {
    const { initialInstances } = this.props;
    if (initialInstances.getInstancesCount() === 0 || !this.instancesRenderer) {
      return null;
    }

    const instanceMeasurer = this.instancesRenderer.getInstanceMeasurer();
    let contentAABB: Rectangle | null = null;
    const getInstanceRectangle = new gd.InitialInstanceJSFunctor();
    // invoke is not writable
    getInstanceRectangle.invoke = (instancePtr) => {
      // wrapPointer is not exposed
      const instance: gdInitialInstance = gd.wrapPointer(
        instancePtr,
        gd.InitialInstance
      );
      if (!contentAABB) {
        contentAABB = instanceMeasurer.getInstanceAABB(
          instance,
          new Rectangle()
        );
      } else {
        contentAABB.union(
          instanceMeasurer.getInstanceAABB(instance, new Rectangle())
        );
      }
    };
    // JSFunctor is incompatible with Functor
    initialInstances.iterateOverInstances(getInstanceRectangle);
    getInstanceRectangle.delete();
    return contentAABB;
  };

  zoomToFitContent = () => {
    if (this.spatialViewport.current && this.instancesRenderer) {
      const instances = Object.values(
        this.instancesRenderer.layersRenderers
      ).flatMap((layer) =>
        Object.values(layer.renderedInstances).map((rendered) =>
          rendered.getInstance()
        )
      );
      this.spatialViewport.current.focus(instances);
      return;
    }
    const contentAABB = this.getContentAABB();
    if (contentAABB) this.fitViewToRectangle(contentAABB, { adaptZoom: true });
  };

  _getAreaRectangle = (): Rectangle => {
    const { eventsBasedObjectVariant, project } = this.props;
    return eventsBasedObjectVariant
      ? new Rectangle(
          eventsBasedObjectVariant.getAreaMinX(),
          eventsBasedObjectVariant.getAreaMinY(),
          eventsBasedObjectVariant.getAreaMaxX(),
          eventsBasedObjectVariant.getAreaMaxY()
        )
      : new Rectangle(
          0,
          0,
          project.getGameResolutionWidth(),
          project.getGameResolutionHeight()
        );
  };

  zoomToInitialPosition = () => {
    if (this.spatialViewport.current) {
      this.spatialViewport.current.exitCamera();
      this.getCamera().restore(this.createCamera().snapshot());
      this.fpsLimiter.forceNextUpdate();
      return;
    }
    const areaRectangle = this._getAreaRectangle();
    this.setZoomFactor(
      getRecommendedInitialZoomFactor(
        Math.max(areaRectangle.width(), areaRectangle.height())
      )
    );
    this.scrollTo(areaRectangle.centerX(), areaRectangle.centerY());
  };

  zoomToFitSelection = () => {
    if (this.spatialViewport.current)
      return this.spatialViewport.current.focus();
    if (!this.selectedInstances) return;
    const selectedInstancesRectangle =
      this.selectedInstances.getSelectionAABB();
    if (
      selectedInstancesRectangle.width() > 0 &&
      selectedInstancesRectangle.height() > 0
    ) {
      this.fitViewToRectangle(selectedInstancesRectangle, { adaptZoom: true });
    }
  };

  centerViewOnLastInstance = (
    instances: Array<gdInitialInstance>,
    offset?: [number, number] | null
  ) => {
    if (instances.length === 0 || !this.instancesRenderer) return;
    if (this.spatialViewport.current)
      return this.spatialViewport.current.focus(instances);

    const instanceMeasurer = this.instancesRenderer.getInstanceMeasurer();
    let lastInstanceRectangle = instanceMeasurer.getInstanceAABB(
      instances[instances.length - 1],
      new Rectangle()
    );
    this.fitViewToRectangle(lastInstanceRectangle, { adaptZoom: false });
    if (offset) this.scrollBy(offset[0], offset[1]);
  };

  getLastContextMenuSceneCoordinates = (): [number, number] => {
    if (!this.viewPosition) return [0, 0];
    return this.viewPosition.toSceneCoordinates(
      this.lastContextMenuX,
      this.lastContextMenuY
    );
  };

  getLastCursorSceneCoordinates = (): [number, number] | null => {
    if (
      !this.viewPosition ||
      this.lastCursorX === null ||
      this.lastCursorY === null
    ) {
      return null;
    }
    return this.viewPosition.toSceneCoordinates(
      this.lastCursorX,
      this.lastCursorY
    );
  };

  getCoordinatesToRenderTileMapPreview = (): Array<{
    x: number;
    y: number;
  }> => {
    const clickInterceptorPointerPathCoordinates = this.clickInterceptor
      ? this.clickInterceptor.getPointerPathCoordinates()
      : null;
    if (clickInterceptorPointerPathCoordinates) {
      return clickInterceptorPointerPathCoordinates;
    }
    const lastCursorSceneCoordinates = this.getLastCursorSceneCoordinates();
    if (!lastCursorSceneCoordinates) return [];
    return [
      { x: lastCursorSceneCoordinates[0], y: lastCursorSceneCoordinates[1] },
    ];
  };

  getViewPosition = (): ViewPosition | null | undefined => {
    return this.viewPosition;
  };

  _renderScene = () => {
    if (this.nextFrame) {
      cancelAnimationFrame(this.nextFrame);
      this.nextFrame = 0;
    }
    // Protect against rendering scheduled after the component is unmounted.
    if (
      this._unmounted ||
      !this.pixiRenderer ||
      !this.instancesRenderer ||
      !this.stagePixiContainer ||
      !this.viewPosition ||
      !this.canvasCursor ||
      !this.statusBar
    ) {
      return;
    }
    if (this._renderingPausedReasons.size > 0) return;

    // Avoid killing the CPU by limiting the rendering calls.
    try {
      if (
        this.fpsLimiter.shouldUpdate() &&
        !shouldPreventRenderingInstanceEditors()
      ) {
        const spatial =
          this.props.instancesEditorSettings.editorMode === '3d-editor';
        if (this.uiPixiContainer) this.uiPixiContainer.visible = !spatial;
        if (this.backgroundPixiContainer)
          this.backgroundPixiContainer.visible = !spatial;
        if (spatial) this.spatialViewport.current?.update();
        else {
          this.canvasCursor.render();
          if (this.grid) this.grid.render();
          if (this.highlightedInstance) this.highlightedInstance.render();
          if (this.hiddenInstancesDecorations)
            this.hiddenInstancesDecorations.render();
          if (this.tileMapPaintingPreview) this.tileMapPaintingPreview.render();
          if (this.clickInterceptor) this.clickInterceptor.render();
          if (this.selectedInstances) this.selectedInstances.render();
          if (this.selectionRectangle) this.selectionRectangle.render();
          if (this.windowBorder) this.windowBorder.render();
          if (this.windowMask) this.windowMask.render();
          this.statusBar.render();
          if (this.profilerBar) {
            this.profilerBar.render({
              basicProfilingCounters:
                this.instancesRenderer.getBasicProfilingCounters(),
              display: this.props.showBasicProfilingCounters,
            });
          }
          if (this.background) this.background.render();
        }

        this.instancesRenderer.render(
          this.pixiRenderer,
          this.viewPosition,
          this.stagePixiContainer,
          spatial ? this.getCamera() : undefined
        );
        this.spatialViewport.current?.draw();
      }

      // Modify the content directly to avoid to trigger rendering
      // and to avoid to send callbacks.
      const { editorViewPosition2D } = this.props;
      editorViewPosition2D.viewX = this.viewPosition.viewX;
      editorViewPosition2D.viewY = this.viewPosition.viewY;

      this.nextFrame = requestAnimationFrame(this._renderScene);
    } catch (error) {
      console.error('Exception caught while doing the rendering:', error);
      this.setState({
        renderingError: {
          error: error instanceof Error ? error : new Error(String(error)),
          uniqueErrorId: generateUUID(),
        },
      });
    }
  };

  pauseSceneRendering = (reason: string) => {
    if (this.nextFrame) {
      cancelAnimationFrame(this.nextFrame);
      this.nextFrame = 0;
    }
    this._renderingPausedReasons.add(reason);
    // Deactivate interactions when the scene is paused.
    // Useful when the scene is paused to reload textures. The event system
    // might try to check if pointer is over a PIXI object using the texture
    // of the object. If there is no texture, it will crash.
    // The PIXI.EventSystem is not based on the PIXI.Ticker.
    if (this.instancesRenderer) {
      this.instancesRenderer.getPixiContainer().eventMode = 'none';
    }
  };

  resumeSceneRendering = (reason: string) => {
    this._renderingPausedReasons.delete(reason);
    if (this._renderingPausedReasons.size > 0) {
      console.info(
        `Scene rendering is still paused (reasons: ${[
          ...this._renderingPausedReasons,
        ].join(', ')}) after reason "${reason}" is removed.`
      );
      return;
    }

    console.info(`Resuming scene rendering (last reason: ${reason}).`);
    // Restore the PixiJS v8 default ('passive') before rendering so pointer
    // hit-testing and scene state are consistent on resume.
    if (this.instancesRenderer) {
      this.instancesRenderer.getPixiContainer().eventMode = 'passive';
    }
    this._renderScene();
  };

  getInstanceSize = (
    initialInstance: gdInitialInstance
  ): [number, number, number] => {
    if (!this.instancesRenderer) return [0, 0, 0];
    return this.instancesRenderer
      .getInstanceMeasurer()
      .getUnrotatedInstanceSize(initialInstance);
  };

  private _placeDraggedObjects(
    offset: { x: number; y: number } | null,
    commit: boolean
  ) {
    const { _instancesAdder, viewPosition, canvasArea } = this;
    const camera = this.spatialViewport.current?.camera;
    if (!_instancesAdder || !canvasArea || !viewPosition) return;
    if (!offset || this.props.pauseRendering || camera?.lens) {
      this._deleteTemporaryInstances();
      return;
    }
    this.fpsLimiter.notifyInteractionHappened();
    const rect = canvasArea.getBoundingClientRect();
    const point: [number, number] = [offset.x - rect.left, offset.y - rect.top];
    const hit = camera?.placement(point, this.props.instancesEditorSettings);
    if (camera && !hit) {
      this._deleteTemporaryInstances();
      return;
    }
    const pos: [number, number] = hit
      ? [hit[0], hit[1]]
      : viewPosition.toSceneCoordinates(...point);
    if (!commit) {
      _instancesAdder.createOrUpdateTemporaryInstancesFromObjectNames(
        pos,
        this.props.selectedObjectNames,
        this.props.chosenLayer,
        hit?.[2]
      );
      return;
    }
    const instances = _instancesAdder.updateTemporaryInstancePositions(
      pos,
      hit?.[2]
    );
    _instancesAdder.commitTemporaryInstances();
    if (instances.length) this.props.onInstancesAdded(instances);
  }

  render(): React.ReactNode {
    if (!this.props.project) return null;

    if (this.state.renderingError) {
      return (
        <ErrorFallbackComponent
          error={this.state.renderingError.error}
          componentTitle={<Trans>Instances editor rendering</Trans>}
          componentStack="[InstancesEditor rendering]"
          uniqueErrorId={this.state.renderingError.uniqueErrorId}
        />
      );
    }

    return (
      <DropTarget
        canDrop={() =>
          !this.props.pauseRendering &&
          !this.spatialViewport.current?.camera.lens
        }
        hover={(monitor) =>
          this._placeDraggedObjects(monitor.getClientOffset(), false)
        }
        drop={(monitor) => {
          if (monitor.didDrop()) this._deleteTemporaryInstances();
          else this._placeDraggedObjects(monitor.getClientOffset(), true);
        }}
      >
        {({ connectDropTarget, isOver }) => {
          // The children are re-rendered when isOver change:
          // take this opportunity to delete any temporary instances
          // if the dragging is not done anymore over the canvas.
          if (this._instancesAdder && !isOver) {
            this._deleteTemporaryInstances();
          }

          return connectDropTarget(
            <div
              ref={(canvasArea) => (this.canvasArea = canvasArea)}
              style={styles.canvasArea}
              id={instancesEditorId}
            >
              <GameViewContext.Consumer>
                {(view) =>
                  view && (
                    <GameView
                      editor={this.props}
                      measure={this.getInstanceSize}
                      view={view}
                    />
                  )
                }
              </GameViewContext.Consumer>
              {this.props.instancesEditorSettings.editorMode ===
                '3d-editor' && (
                <SpatialViewport
                  key={[
                    this.props.project.ptr,
                    this.props.layout?.ptr,
                    this.props.initialInstances.ptr,
                  ].join('/')}
                  ref={this.spatialViewport}
                  camera={this.getCamera()}
                  editor={this.props}
                  renderer={() => this.instancesRenderer}
                  width={this.props.width}
                  height={this.props.height}
                  wake={() => this.fpsLimiter.notifyInteractionHappened()}
                />
              )}
            </div>
          );
        }}
      </DropTarget>
    );
  }
}
