import {
  serializeToJSObject,
  unserializeFromJSObject,
} from '../Utils/Serializer';
import { createBlankScene } from '../ProjectCreation/CreateProject';
import { captureEnvironment } from './EnvironmentHistory';
import {
  captureSceneCameras,
  type SceneCameraChange,
} from './SceneCameraHistory';
import {
  addCamera,
  deleteCamera,
  findCameraReferences,
  restoreCameraChange,
} from './SceneCameraCommands';

const gd: libGDevelop = global.gd;
describe('SceneCamera commands', () => {
  it('replaces scoped literal references and restores them with the camera list', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'A', 0, '3d');
      const other = createBlankScene(project, 'B', 1, '3d');
      const environment = captureEnvironment(scene);
      const start = scene.getActiveSceneCameraId();
      const added = addCamera(project, scene, 'Survey', {
        x: 23,
        y: -8,
        z: 120,
        rotationX: 5,
        rotationY: 10,
        rotationZ: 90,
      });
      expect(added).toBeTruthy();
      expect(scene.getActiveSceneCameraId()).toBe(start);
      expect(scene.findSceneCamera(added).getX()).toBe(23);
      expect(addCamera(project, scene, ' Survey ')).toBe('');
      const external = project.insertNewExternalEvents('Shots', 0);
      external.setAssociatedLayout('A');
      const action = new gd.Instruction();
      action.setType('Scene3D::CutCamera');
      action.setParametersCount(2);
      action.setParameter(1, JSON.stringify(added));
      const add = (events: gdEventsList) =>
        gd
          .asStandardEvent(
            events.insertNewEvent(
              project,
              'BuiltinCommonInstructions::Standard',
              0
            )
          )
          .getActions()
          .insert(action, 0);
      const local = add(scene.getEvents());
      const shared = add(external.getEvents());
      const foreign = add(other.getEvents());
      action.setType('Unrelated');
      const unrelated = add(scene.getEvents());
      action.delete();
      const read = (i: gdInstruction) => i.getParameter(1).getPlainString();
      const before = captureSceneCameras(scene);
      // Match the scene tree's duplicate and clipboard serialization path.
      const copy = project.insertNewLayout('Copy', 2);
      unserializeFromJSObject(
        copy,
        serializeToJSObject(scene),
        'unserializeFrom',
        project
      );
      copy.setName('Copy');
      expect(captureSceneCameras(copy)).toEqual(before);
      expect(findCameraReferences(project, copy, added)).toHaveLength(1);
      const changes: SceneCameraChange[] = [];
      expect(findCameraReferences(project, scene, added)).toHaveLength(2);
      expect(
        deleteCamera(project, scene, added, '', (c) => changes.push(c))
      ).toBe(false);
      expect(
        deleteCamera(project, scene, added, start, (c) => changes.push(c))
      ).toBe(true);
      expect(changes).toHaveLength(1);
      expect(read(local)).toBe(JSON.stringify(start));
      expect(read(shared)).toBe(JSON.stringify(start));
      expect(read(foreign)).toBe(JSON.stringify(added));
      expect(read(unrelated)).toBe(JSON.stringify(added));
      expect(captureSceneCameras(copy)).toEqual(before);
      expect(findCameraReferences(project, copy, added)).toHaveLength(1);
      shared.setParameter(1, '"changed-by-event-editor"');
      expect(restoreCameraChange(project, scene, changes[0], 'undo')).toBe(
        false
      );
      expect(read(local)).toBe(JSON.stringify(start));
      expect(captureSceneCameras(scene)).toEqual(changes[0].after);
      shared.setParameter(1, JSON.stringify(start));
      expect(restoreCameraChange(project, scene, changes[0], 'undo')).toBe(
        true
      );
      expect(read(local)).toBe(JSON.stringify(added));
      expect(read(shared)).toBe(JSON.stringify(added));
      expect(captureSceneCameras(scene)).toEqual(before);
      restoreCameraChange(project, scene, changes[0], 'redo');
      expect(read(local)).toBe(JSON.stringify(start));
      expect(captureEnvironment(scene)).toEqual(environment);
    } finally {
      project.delete();
    }
  });
});
