import {
  createBlankScene,
  insertSceneLayer,
} from '../ProjectCreation/CreateProject';
import {
  getHistoryInitialState,
  saveSnapshotToHistory,
  saveToHistory,
  undo,
  redo,
  undoSnapshot,
  redoSnapshot,
} from '../Utils/History';
import { captureEnvironment } from './EnvironmentHistory';
import {
  captureSceneCameras,
  applySceneCameraEdit,
  restoreSceneCameras,
  type SceneCameraChange,
} from './SceneCameraHistory';

const gd: libGDevelop = global.gd;

describe('scene camera history', () => {
  it('restores inactive poses, lenses and the start ID without reverting shared lighting', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'A', 0, '3d');
      const linked = createBlankScene(project, 'B', 1, '3d');
      expect(project.shareEnvironment(scene, 'Day')).toBe(true);
      expect(project.linkEnvironment(linked, scene.getEnvironmentId())).toBe(
        true
      );
      const lighting = captureEnvironment(scene);
      const initial = getHistoryInitialState<SceneCameraChange>(
        scene.getInitialInstances(),
        { historyMaxSize: 10 }
      );
      const firstId = scene.getActiveSceneCameraId();
      const before = captureSceneCameras(scene);
      const second = scene.addSceneCamera('Reverse');
      const secondId = second.getPersistentUuid();
      expect(second.setPose(23, -8, 120, 10, 20, 30)).toBe(true);
      expect(second.setProjection(true, 72, 2, 9000)).toBe(true);
      expect(second.setOptics(2, 480)).toBe(true);
      expect(scene.setActiveSceneCameraId(secondId)).toBe(true);
      expect(scene.findSceneCamera(firstId).setPose(4, 5, 6, 7, 8, 9)).toBe(
        true
      );
      const after = captureSceneCameras(scene);
      expect(after.sceneCameras[1]).toMatchObject({
        persistentUuid: secondId,
        x: 23,
        y: -8,
        z: 120,
        rotationX: 10,
        rotationY: 20,
        rotationZ: 30,
        zoom: 2,
        orthographicExtent: 480,
        orthographic: true,
        fieldOfView: 72,
        nearPlane: 2,
        farPlane: 9000,
      });
      expect(captureEnvironment(scene)).toEqual(lighting);
      const edited = saveSnapshotToHistory(
        initial,
        initial.currentValue,
        'EDIT',
        {
          kind: 'cameras',
          before,
          after,
        }
      );
      linked.getEnvironmentEffects().removeEffect('3D Sun Light');
      const updated = captureEnvironment(linked);
      expect(updated).not.toEqual(lighting);
      const undone = undoSnapshot(edited);
      restoreSceneCameras(scene, undone.futureActions[0].changeContext!.before);
      expect(captureSceneCameras(scene)).toEqual(before);
      expect(scene.getActiveSceneCameraId()).toEqual(firstId);
      expect(captureEnvironment(scene)).toEqual(updated);
      const redone = redoSnapshot(undone);
      restoreSceneCameras(
        scene,
        redone.previousActions[0].changeContext!.after
      );
      expect(captureSceneCameras(scene)).toEqual(after);
      expect(scene.findSceneCamera(firstId).getX()).toBe(4);
      expect(scene.getActiveSceneCameraId()).toEqual(secondId);
      expect(captureEnvironment(linked)).toEqual(updated);
      expect(redone.currentValue).toBe(initial.currentValue);
    } finally {
      project.delete();
    }
  });

  it('commits only changed gestures and reads fresh native references after undo', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'A', 0, '3d');
      const id = scene.getActiveSceneCameraId();
      const changes: SceneCameraChange[] = [];
      const edit = (fov: number) =>
        applySceneCameraEdit(
          scene,
          () => scene.findSceneCamera(id).setProjection(false, fov, 2, 9000),
          (change) => changes.push(change)
        );
      expect(edit(0)).toBe(false);
      expect(edit(67)).toBe(true);
      expect(edit(67)).toBe(true);
      expect(changes).toHaveLength(1);
      restoreSceneCameras(scene, changes[0].before);
      expect(edit(71)).toBe(true);
      expect(changes).toHaveLength(2);
      expect(changes[1].before).toEqual(changes[0].before);
      expect(changes[1].after.sceneCameras[0].fieldOfView).toBe(71);
    } finally {
      project.delete();
    }
  });

  it('interleaves camera switches and ordinary instance edits in one timeline', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'A', 0, '3d');
      insertSceneLayer(project, scene, 'HUD', 1, '2d');
      scene.getObjects().insertNewObject(project, 'Sprite', 'Icon', 0);
      const first = scene.getActiveSceneCameraId();
      const second = scene.addSceneCamera('Reverse').getPersistentUuid();
      const instances = scene.getInitialInstances();
      let history = getHistoryInitialState<SceneCameraChange>(instances, {
        historyMaxSize: 10,
      });
      const addIcon = () => {
        const instance = instances.insertNewInitialInstance();
        instance.setObjectName('Icon');
        instance.setLayer('HUD');
        history = saveToHistory(history, instances, 'ADD');
      };
      addIcon();
      const switchTo = (id: string) =>
        applySceneCameraEdit(
          scene,
          () => scene.setActiveSceneCameraId(id),
          (change) => {
            history = saveSnapshotToHistory(
              history,
              history.currentValue,
              'EDIT',
              change
            );
          }
        );
      expect(switchTo('missing')).toBe(false);
      expect(scene.getActiveSceneCameraId()).toBe(first);
      expect(history.previousActions).toHaveLength(1);
      expect(switchTo(second)).toBe(true);
      addIcon();
      history = undo(history, instances, project);
      expect(instances.getInstancesCount()).toBe(1);
      expect(scene.getActiveSceneCameraId()).toBe(second);
      const change = history.previousActions[1].changeContext!;
      restoreSceneCameras(scene, change.before);
      history = undoSnapshot(history);
      expect(scene.getActiveSceneCameraId()).toBe(first);
      expect(instances.getInstancesCount()).toBe(1);
      history = undo(history, instances, project);
      expect(instances.getInstancesCount()).toBe(0);
      history = redo(history, instances, project);
      expect(instances.getInstancesCount()).toBe(1);
      restoreSceneCameras(scene, change.after);
      history = redoSnapshot(history);
      expect(scene.getActiveSceneCameraId()).toBe(second);
      expect(instances.getInstancesCount()).toBe(1);
      history = redo(history, instances, project);
      expect(instances.getInstancesCount()).toBe(2);
      expect(scene.getActiveSceneCameraId()).toBe(second);
      expect(history.futureActions).toHaveLength(0);
    } finally {
      project.delete();
    }
  });

  it('sends an explicit empty camera list for 2D scenes', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'HUD', 0, '2d');
      const snapshot = captureSceneCameras(scene);
      expect(snapshot).toEqual({ activeSceneCameraId: '', sceneCameras: [] });
      restoreSceneCameras(scene, snapshot);
      expect(scene.getSceneCamerasCount()).toBe(0);
    } finally {
      project.delete();
    }
  });

  it('rejects an invalid snapshot without partly replacing the list', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'A', 0, '3d');
      scene.addSceneCamera('Reverse');
      const before = captureSceneCameras(scene);
      expect(() =>
        restoreSceneCameras(scene, {
          ...before,
          activeSceneCameraId: 'missing',
        })
      ).toThrow();
      expect(captureSceneCameras(scene)).toEqual(before);
      expect(() =>
        restoreSceneCameras(scene, {
          ...before,
          sceneCameras: [before.sceneCameras[1], before.sceneCameras[1]],
        })
      ).toThrow();
      expect(captureSceneCameras(scene)).toEqual(before);
    } finally {
      project.delete();
    }
  });
});
