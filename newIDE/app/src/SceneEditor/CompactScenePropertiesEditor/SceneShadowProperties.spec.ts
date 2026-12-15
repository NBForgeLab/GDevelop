import { captureEnvironment, restoreEnvironment } from '../EnvironmentHistory';
import { createBlankScene } from '../../ProjectCreation/CreateProject';
import {
  canAddEnvironmentEffect,
  ensureShadowSettings,
  isLightFieldVisible,
  readShadowState,
} from '../../EffectsList/EnvironmentEffects';

const gd: libGDevelop = global.gd;
describe('Scene shadow inspector', () => {
  it('undoes a linked global switch without overwriting a detached copy', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const scene = createBlankScene(project, 'World', 0, '3d');
      const linked = createBlankScene(project, 'Linked', 1, '3d');
      expect(project.shareEnvironment(scene, 'Studio')).toBe(true);
      expect(project.linkEnvironment(linked, scene.getEnvironmentId())).toBe(
        true
      );
      const before = captureEnvironment(scene);
      const settings = ensureShadowSettings(scene.getEnvironmentEffects());
      settings.setBooleanParameter('shadowsEnabled', false);
      const after = captureEnvironment(scene);
      expect(readShadowState(linked.getEnvironmentEffects()).enabled).toBe(
        false
      );
      linked.makeEnvironmentLocal();
      restoreEnvironment(scene, before, project, after);
      expect(
        readShadowState(scene.getEnvironmentEffects()).casting
      ).toHaveLength(1);
      expect(
        readShadowState(linked.getEnvironmentEffects()).casting
      ).toHaveLength(0);
      restoreEnvironment(scene, after, project, before);
      expect(readShadowState(scene.getEnvironmentEffects()).enabled).toBe(
        false
      );
    } finally {
      project.delete();
    }
  });

  it('reserves one fixed section and counts only effective lights', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const effects = createBlankScene(
        project,
        'World',
        0,
        '3d'
      ).getEnvironmentEffects();
      effects.removeEffect('3D Shadows');
      expect(canAddEnvironmentEffect(effects, 'Scene3D::ShadowSettings')).toBe(
        false
      );
      expect(
        canAddEnvironmentEffect(effects, 'Scene3D::DirectionalLight')
      ).toBe(true);
      expect(readShadowState(effects).casting).toHaveLength(1);
      expect(effects.getEffectsCount()).toBe(3);
      const settings = ensureShadowSettings(effects);
      expect(ensureShadowSettings(effects).ptr).toBe(settings.ptr);
      const fill = effects.insertNewEffect('Fill', 0);
      fill.setEffectType('Scene3D::DirectionalLight');
      fill.setBooleanParameter('isCastingShadow', true);
      expect(readShadowState(effects).casting).toHaveLength(2);
      settings.setBooleanParameter('shadowsEnabled', false);
      expect(readShadowState(effects).casting).toHaveLength(0);
      fill.setEnabled(false);
      settings.setBooleanParameter('shadowsEnabled', true);
      expect(readShadowState(effects).casting).toHaveLength(1);
      expect(fill.getBooleanParameter('isCastingShadow')).toBe(true);
      const visible = (key: string) => isLightFieldVisible(fill, key);
      fill.setDoubleParameter('shadowCascades', 1);
      expect(visible('shadowLambda')).toBe(false);
      fill.setDoubleParameter('shadowCascades', 2);
      expect(visible('shadowLambda')).toBe(true);
      fill.setStringParameter('shadowRenderingMode', 'cameraBox');
      expect(visible('shadowBoxSize')).toBe(true);
      expect(visible('shadowDistance')).toBe(false);
      fill.setStringParameter('shadowRenderingMode', 'fitToCasters');
      expect(visible('shadowBoxSize')).toBe(false);
      expect(visible('shadowCascades')).toBe(false);
      expect(visible('minimumShadowBias')).toBe(false);
      fill.setStringParameter('shadowBiasMode', 'manual');
      expect(visible('minimumShadowBias')).toBe(true);
      expect(fill.getDoubleParameter('shadowCascades')).toBe(2);
    } finally {
      project.delete();
    }
  });
});
