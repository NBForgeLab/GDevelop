import {
  changeSceneLayerKind,
  chooseSceneKind,
  createBlankScene,
  createNewEmptyProject,
  insertSceneLayer,
} from './CreateProject';

import {
  captureEnvironment,
  restoreEnvironment,
} from '../SceneEditor/EnvironmentHistory';
import {
  getHistoryInitialState,
  saveSnapshotToHistory,
  undoSnapshot,
  redoSnapshot,
} from '../Utils/History';
import {
  serializeToJSObject,
  unserializeFromJSObject,
} from '../Utils/Serializer';

const gd: libGDevelop = global.gd;

describe('initial scene camera', () => {
  it('keeps an intentionally empty linked environment when adding the first camera', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const source = createBlankScene(project, 'Source', 0, '2d');
      const target = createBlankScene(project, 'Target', 1, '2d');
      expect(project.shareEnvironment(source, 'Empty')).toBe(true);
      expect(project.linkEnvironment(target, source.getEnvironmentId())).toBe(
        true
      );
      insertSceneLayer(project, target, 'World', 1, '3d');
      expect(source.getSceneCamerasCount()).toBe(0);
      expect(target.getSceneCamerasCount()).toBe(1);
      expect(source.getEnvironmentEffects().getEffectsCount()).toBe(0);
      expect(target.getEnvironmentId()).toBe(source.getEnvironmentId());
    } finally {
      project.delete();
    }
  });

  it.each(['project', 'layer', 'conversion'] as const)(
    'frames the portrait game area on first spatial %s creation only',
    (path) => {
      const { project } = createNewEmptyProject({
        creationSource: 'default',
        sceneName: 'Level',
        sceneKind: path === 'project' ? undefined : '2d',
        resolution: { width: 720, height: 1280 },
      });
      if (!project) throw new Error('Missing project');
      try {
        const scene = project.getLayout('Level');
        if (path !== 'project') expect(scene.getSceneCamerasCount()).toBe(0);
        const layer =
          path === 'layer'
            ? insertSceneLayer(project, scene, 'World', 1, '3d')
            : scene.getLayerAt(0);
        if (path === 'conversion')
          expect(changeSceneLayerKind(project, scene, layer, '3d')).toBe(true);
        const id = scene.getActiveSceneCameraId();
        const camera = scene.findSceneCamera(id);
        expect(camera.getName()).toBe('Main');
        expect(camera.hasPose()).toBe(true);
        expect(camera.getOrthographicExtent()).toBe(1280);
        expect(camera.getZoom()).toBe(1);
        expect([camera.getX(), camera.getY()]).toEqual([360, 640]);
        expect(camera.getZ()).toBeCloseTo(
          640 / Math.tan((camera.getFieldOfView() * Math.PI) / 360)
        );
        expect(camera.setPose(23, -8, 120, 10, 20, 30)).toBe(true);
        expect(changeSceneLayerKind(project, scene, layer, '2d')).toBe(true);
        project.setGameResolutionSize(1600, 900);
        expect(changeSceneLayerKind(project, scene, layer, '3d')).toBe(true);
        expect(scene.getSceneCamerasCount()).toBe(1);
        expect(scene.getActiveSceneCameraId()).toBe(id);
        const restored = scene.findSceneCamera(id);
        expect([restored.getX(), restored.getY(), restored.getZ()]).toEqual([
          23, -8, 120,
        ]);
      } finally {
        project.delete();
      }
    }
  );
});

describe('scene-owned environment', () => {
  it('undoes a detach without overwriting later edits from a linked scene', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const a = createBlankScene(project, 'A', 0, '3d');
      const b = createBlankScene(project, 'B', 1, '3d');
      expect(project.shareEnvironment(a, 'Daylight')).toBe(true);
      expect(project.linkEnvironment(b, a.getEnvironmentId())).toBe(true);
      const linked = captureEnvironment(b);
      b.makeEnvironmentLocal();
      const local = captureEnvironment(b);
      a.getEnvironmentEffects().removeEffect('3D Sun Light');
      restoreEnvironment(b, linked, project, local);
      expect(b.getEnvironmentId()).toBe(a.getEnvironmentId());
      expect(b.getEnvironmentEffects().getEffectsCount()).toBe(3);
      restoreEnvironment(b, local, project, linked);
      expect(b.getEnvironmentId()).toBe('');
      expect(b.getEnvironmentEffects().getEffectsCount()).toBe(4);
      expect(a.getEnvironmentEffects().getEffectsCount()).toBe(3);
    } finally {
      project.delete();
    }
  });

  it('does not insert a scene when the user cancels', async () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const kind = await chooseSceneKind(async () => 2);
      expect(kind).toBeNull();
      if (kind) createBlankScene(project, 'Cancelled', 0, kind);
      expect(project.getLayoutsCount()).toBe(0);
      expect(await chooseSceneKind(async () => 0)).toBe('2d');
      expect(await chooseSceneKind(async () => 1)).toBe('3d');
    } finally {
      project.delete();
    }
  });

  it('undoes lighting independently of the camera, then reopens an edited project', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const reopened = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'Level', 0, '3d');
      insertSceneLayer(project, scene, 'Props', 1, '3d');
      insertSceneLayer(project, scene, 'HUD', 2, '2d');
      const initial = getHistoryInitialState(scene.getInitialInstances(), {
        historyMaxSize: 50,
      });
      const before = captureEnvironment(scene);
      const id = scene.getActiveSceneCameraId();
      expect(
        scene.findSceneCamera(id).setProjection(false, 71, 0.25, 8000)
      ).toBe(true);
      scene.getEnvironmentEffects().removeEffect('3D Sun Light');
      const after = captureEnvironment(scene);
      const edited = saveSnapshotToHistory(
        initial,
        initial.currentValue,
        'EDIT',
        { before, after }
      );
      const undone = undoSnapshot(edited);
      restoreEnvironment(scene, before);
      expect(scene.findSceneCamera(id).getFieldOfView()).toBe(71);
      expect(captureEnvironment(scene)).toEqual(before);
      const redone = redoSnapshot(undone);
      restoreEnvironment(scene, after);
      expect(redone.currentValue).toBe(initial.currentValue);
      expect(captureEnvironment(scene)).toEqual(after);
      unserializeFromJSObject(
        reopened,
        JSON.parse(JSON.stringify(serializeToJSObject(project)))
      );
      const loaded = reopened.getLayout('Level');
      expect(loaded.getActiveSceneCameraId()).toBe(id);
      expect(loaded.findSceneCamera(id).getFieldOfView()).toBe(71);
      expect(captureEnvironment(loaded)).toEqual(after);
      expect(loaded.getLayer('HUD').getRenderingType()).toBe('2d');
      expect(loaded.getLayer('Props').getRenderingType()).toBe('3d');
      expect(loaded.getLayer('Props').getEffects().getEffectsCount()).toBe(0);
    } finally {
      reopened.delete();
      project.delete();
    }
  });

  it.each(['2d', '3d'] as const)('starts with one %s layer', (kind) => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'Level', 0, kind);
      expect(scene.getLayersCount()).toBe(1);
      expect(
        serializeToJSObject(scene.getAssociatedEditorSettings())
      ).toMatchObject({
        gridColor: 0x9eb4ff,
        gridAlpha: 0.8,
        gridWidth: 32,
        gridHeight: 32,
        gridDepth: 32,
        zoomFactor: expect.any(Number),
      });
      expect(
        serializeToJSObject(scene.getAssociatedEditorSettings()).editorMode
      ).toBe(kind + '-editor');
      expect(scene.getLayerAt(0).getRenderingType()).toBe(kind);
      expect(scene.getLayerAt(0).getEffects().getEffectsCount()).toBe(0);
      expect(scene.getSceneCamerasCount()).toBe(kind === '3d' ? 1 : 0);
      expect(scene.getEnvironmentEffects().getEffectsCount()).toBe(
        kind === '3d' ? 4 : 0
      );
      if (kind === '2d') insertSceneLayer(project, scene, 'World', 0, '3d');
      const id = scene.getActiveSceneCameraId();
      expect(id).toBeTruthy();
      const effects = scene.getEnvironmentEffects();
      expect(effects.getEffectsCount()).toBe(4);
      effects.removeEffect('3D Sun Light');
      insertSceneLayer(project, scene, 'Props', 1, '3d');
      insertSceneLayer(project, scene, 'HUD', scene.getLayersCount(), '2d');
      expect(scene.getActiveSceneCameraId()).toBe(id);
      expect(scene.getSceneCamerasCount()).toBe(1);
      expect(effects.getEffectsCount()).toBe(3);
      expect(() => insertSceneLayer(project, scene, 'HUD', 0, '3d')).toThrow();
      expect(scene.getLayer('HUD').getRenderingType()).toBe('2d');
    } finally {
      project.delete();
    }
  });
});

describe('default scene lighting', () => {
  it('adds the balanced Pixi lighting and tone curve once on the scene', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const layout = project.insertNewLayout('Scene', 0);
      layout.insertNewLayer('World', 1);
      layout.insertNewLayer('HUD', 3);
      layout.insertNewLayer('Lights', 4);
      expect(
        changeSceneLayerKind(project, layout, layout.getLayer('World'), '3d')
      ).toBe(true);
      layout.getLayer('HUD').setRenderingType('2d');
      layout.getLayer('Lights').setLightingLayer(true);
      {
        const effects = layout.getEnvironmentEffects();
        expect(effects.getEffectsCount()).toBe(4);
        const sun = effects.getEffect('3D Sun Light');
        expect(sun.getEffectType()).toBe('Scene3D::DirectionalLight');
        expect(sun.getDoubleParameter('intensity')).toBeCloseTo(1.65);
        expect(sun.getDoubleParameter('shadowNormalBias')).toBe(0);
        expect(sun.hasDoubleParameter('distanceFromCamera')).toBe(false);
        expect(sun.hasDoubleParameter('frustumSize')).toBe(false);
        expect(
          effects.getEffect('3D Shadows').getStringParameter('shadowFilter')
        ).toBe('pcf');
        expect(sun.getDoubleParameter('shadowCascades')).toBe(3);
        expect(sun.getDoubleParameter('shadowLambda')).toBe(0.5);
        const sky = effects.getEffect('3D Ambient Hemisphere Light');
        expect(sky.getEffectType()).toBe('Scene3D::HemisphereLight');
        expect(sky.getDoubleParameter('intensity')).toBeCloseTo(0.45);
        expect(sky.getStringParameter('groundColor')).toBe('127;127;127');
        const tone = effects.getEffect('3D Tone Mapping');
        expect(tone.getEffectType()).toBe('Scene3D::ToneMapping');
        expect(tone.getStringParameter('mode')).toBe('ACES');
        expect(tone.getDoubleParameter('exposure')).toBe(1);
      }
      for (const name of ['', 'World', 'HUD', 'Lights']) {
        expect(layout.getLayer(name).getEffects().getEffectsCount()).toBe(0);
      }
    } finally {
      project.delete();
    }
  });
});
