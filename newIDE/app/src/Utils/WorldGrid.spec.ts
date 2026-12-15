import { prepareInstancesEditorSettings } from '../InstancesEditor/InstancesEditorSettings';
import { roundPositionsToGrid } from './GridHelpers';

describe('WorldGrid preferences', () => {
  it('preserves 3D snapping across visibility, plane and adaptive spacing changes', () => {
    const settings = prepareInstancesEditorSettings(
      {
        editorMode: '3d-editor',
        snap: true,
        grid: false,
        gridType: 'isometric',
        gridWidth: 20,
        gridHeight: 12,
        gridDepth: 8,
        gridOffsetX: -3,
        gridOffsetY: 5,
        gridOffsetZ: 8,
        rotationSnapDegrees: 15,
        scaleSnapPercent: 10,
        worldGridMajor: 4,
        worldGridPlane: 'XZ',
        worldGridVisible: false,
        worldGridAxes: false,
        worldGridAdaptive: false,
        gridAlpha: 0,
      },
      1280
    );
    const restored = prepareInstancesEditorSettings(
      JSON.parse(JSON.stringify(settings)),
      1280
    );
    expect(restored).toEqual(settings);
    expect(restored).toMatchObject({
      rotationSnapDegrees: 15,
      scaleSnapPercent: 10,
      worldGridMajor: 4,
      worldGridPlane: 'XZ',
      worldGridVisible: false,
      worldGridAxes: false,
      worldGridAdaptive: false,
      gridAlpha: 0,
    });
    expect(roundPositionsToGrid([11, -10], restored)).toEqual([17, -7]);
    expect(
      roundPositionsToGrid([11, -10], {
        ...restored,
        worldGridVisible: true,
        worldGridAdaptive: true,
        worldGridPlane: 'YZ',
      })
    ).toEqual([17, -7]);
    expect(
      roundPositionsToGrid([11, -10], { ...restored, editorMode: '2d-editor' })
    ).toEqual([11, -10]);
  });
});
