import {
  enumerateEffectsMetadata,
  setEffectDefaultParameters,
} from './EnumerateEffects';
import { makeTestExtensions } from '../fixtures/TestExtensions';
import { makeTestProject } from '../fixtures/TestProject';
const gd: libGDevelop = global.gd;

describe('EnumerateEffects', () => {
  it('keeps automatic normal bias for a manually added directional light', () => {
    const extension = new gd.PlatformExtension();
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const metadata = extension.addEffect('DirectionalLight');
      metadata
        .getProperties()
        .getOrCreate('shadowNormalBias')
        .setType('number')
        .setValue('0');
      const sun = project
        .insertNewLayout('Scene', 0)
        .getLayer('')
        .getEffects()
        .insertNewEffect('Sun', 0);
      sun.setEffectType('Scene3D::DirectionalLight');
      setEffectDefaultParameters(sun, metadata);
      expect(sun.getDoubleParameter('shadowNormalBias')).toBe(0);
    } finally {
      extension.delete();
      project.delete();
    }
  });

  it('can enumerate effects for layers', () => {
    makeTestExtensions(gd);
    const { project } = makeTestProject(gd);
    const enumeratedEffectsMetadata = enumerateEffectsMetadata(project);

    expect(enumeratedEffectsMetadata).toContainEqual(
      expect.objectContaining({
        type: 'FakeSepia',
        fullName: 'Fake Sepia Effect',
        isMarkedAsNotWorkingForObjects: false,
      })
    );
    expect(enumeratedEffectsMetadata).toContainEqual(
      expect.objectContaining({
        type: 'FakeSepiaThatWouldWorkOnlyForLayers',
        fullName: 'Fake Sepia Effect only for layers',
        isMarkedAsNotWorkingForObjects: true,
      })
    );
    expect(enumeratedEffectsMetadata).toContainEqual(
      expect.objectContaining({
        type: 'FakeNight',
        fullName: 'Fake Night Effect',
        isMarkedAsNotWorkingForObjects: false,
      })
    );
  });
});
