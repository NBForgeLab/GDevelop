import { rgbToHexNumber } from '../Utils/ColorTransformer';

export type InstancesEditorSettings = {
  /** Is grid shown? */
  worldGridVisible?: boolean;
  worldGridPlane?: 'XY' | 'XZ' | 'YZ';
  worldGridAxes?: boolean;
  worldGridAdaptive?: boolean;
  worldGridMajor?: number;
  rotationSnapDegrees?: number;
  scaleSnapPercent?: number;
  grid: boolean;
  gridType: 'isometric' | 'rectangular';
  gridWidth: number;
  gridHeight: number;
  gridDepth: number;
  gridOffsetX: number;
  gridOffsetY: number;
  gridOffsetZ: number;
  gridColor: number;
  gridAlpha: number;
  /** Is snap to grid activated? */
  snap: boolean;
  /** The zoom of the editor, 1 by default. */
  zoomFactor: number;
  /** Is the window mask shown? */
  windowMask: boolean;
  /** The name of the layer selected to place instances on. */
  selectedLayer: string;
  gameEditorMode: 'embedded-game' | 'instances-editor';
  editorMode: '2d-editor' | '3d-editor';
};

export const getRecommendedInitialZoomFactor = (
  largestSizeInPixels: number
): number => {
  // 700 is an empirical value obtained multiplying the largest size (1920) with
  // the zoom factor (0.36) so that the screen black rectangle fits nicely on the canvas
  // with only the left and right side panels opened on a Macbook screen.
  return 700 / largestSizeInPixels;
};

export const prepareInstancesEditorSettings = (
  object: Record<string, unknown>,
  projectLargestResolutionSizeInPixels: number
): InstancesEditorSettings => {
  return {
    worldGridVisible: object.worldGridVisible !== false,
    worldGridPlane:
      object.worldGridPlane === 'XZ' || object.worldGridPlane === 'YZ'
        ? object.worldGridPlane
        : 'XY',
    worldGridAxes: object.worldGridAxes !== false,
    worldGridAdaptive: object.worldGridAdaptive !== false,
    worldGridMajor:
      typeof object.worldGridMajor === 'number'
        ? Math.max(2, Math.min(10, Math.round(object.worldGridMajor)))
        : 5,
    rotationSnapDegrees:
      typeof object.rotationSnapDegrees === 'number'
        ? Math.max(0, Math.min(180, object.rotationSnapDegrees))
        : 45,
    scaleSnapPercent:
      typeof object.scaleSnapPercent === 'number'
        ? Math.max(0, object.scaleSnapPercent)
        : 0,
    grid: typeof object.grid === 'boolean' ? object.grid : false,
    gridType:
      object.gridType === 'isometric' || object.gridType === 'rectangular'
        ? object.gridType
        : 'rectangular',
    gridWidth:
      typeof object.gridWidth === 'number' && object.gridWidth
        ? object.gridWidth
        : 32,
    gridHeight:
      typeof object.gridHeight === 'number' && object.gridHeight
        ? object.gridHeight
        : 32,
    gridDepth:
      typeof object.gridDepth === 'number' && object.gridDepth
        ? object.gridDepth
        : 32,
    gridOffsetX:
      typeof object.gridOffsetX === 'number' ? object.gridOffsetX : 0,
    gridOffsetY:
      typeof object.gridOffsetY === 'number' ? object.gridOffsetY : 0,
    gridOffsetZ:
      typeof object.gridOffsetZ === 'number' ? object.gridOffsetZ : 0,
    gridColor:
      typeof object.gridColor === 'number'
        ? object.gridColor
        : rgbToHexNumber(158, 180, 255),
    gridAlpha: typeof object.gridAlpha === 'number' ? object.gridAlpha : 0.8,
    snap: typeof object.snap === 'boolean' ? object.snap : false,
    zoomFactor: Math.max(
      typeof object.zoomFactor === 'number' && object.zoomFactor
        ? object.zoomFactor
        : getRecommendedInitialZoomFactor(projectLargestResolutionSizeInPixels),
      0.01
    ),
    windowMask:
      typeof object.windowMask === 'boolean' ? object.windowMask : false,
    selectedLayer:
      typeof object.selectedLayer === 'string' ? object.selectedLayer : '',
    gameEditorMode:
      object.gameEditorMode === 'embedded-game' ||
      object.gameEditorMode === 'instances-editor'
        ? object.gameEditorMode
        : 'instances-editor',
    editorMode:
      object.editorMode === '2d-editor' || object.editorMode === '3d-editor'
        ? object.editorMode
        : // Compatibility with GD <= 5.6.286
          object.gameEditorMode === 'embedded-game'
          ? '3d-editor'
          : '2d-editor',
    // end of compatibility code
  };
};

export const cloneInstancesEditorSettings = (
  instancesEditorSettings: InstancesEditorSettings
): InstancesEditorSettings => {
  return { ...instancesEditorSettings };
};
