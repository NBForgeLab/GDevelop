import * as PIXI from 'pixi.js';
import RenderedParticleEmitterInstance from './RenderedParticleEmitterInstance';
import PixiResourcesLoader from '../PixiResourcesLoader';

const gd: libGDevelop = global.gd;

describe('RenderedParticleEmitterInstance', () => {
  it('skips clear() on transform/NaN-color repeats, redraws when spray angle or colors change, and destroys owned context', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const layout = project.insertNewLayout('Scene', 0);
    const particleObj = layout
      .getObjects()
      .insertNewObject(
        project,
        'ParticleSystem::ParticleEmitter',
        'Particles',
        0
      );
    const particleConfig = gd.asParticleEmitterConfiguration(
      particleObj.getConfiguration()
    );
    particleConfig.setConeSprayAngle(45);
    particleConfig.setParticleColor1('255;0;0');
    particleConfig.setParticleColor2('0;255;0');

    const instance = new gd.InitialInstance();
    instance.setObjectName('Particles');
    const container = new PIXI.Container();
    const clearSpy = jest.spyOn(PIXI.Graphics.prototype, 'clear');

    try {
      const rendered = new RenderedParticleEmitterInstance(
        project,
        instance,
        particleObj.getConfiguration(),
        container,
        PixiResourcesLoader
      );
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Moving/rotating/changing opacity without changing visual properties must skip clear().
      instance.setX(120);
      instance.setY(240);
      instance.setAngle(30);
      instance.setOpacity(180);
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Changing spray angle redraws once, then subsequent updates skip clear().
      particleConfig.setConeSprayAngle(90);
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(2);
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(2);

      // Changing color1 or color2 redraws once.
      particleConfig.setParticleColor1('0;0;255');
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(3);

      particleConfig.setParticleColor2('255;255;0');
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(4);

      // NaN spray angle must redraw once and then cache hit via Object.is(NaN, NaN).
      particleConfig.setConeSprayAngle(Number.NaN);
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(5);
      rendered.update();
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(5);

      const graphics = rendered.getPixiObject() as PIXI.Graphics;
      const context = graphics.context;
      expect(graphics.destroyed).toBe(false);
      expect(context.destroyed).toBe(false);

      rendered.onRemovedFromScene();
      expect(rendered._wasDestroyed).toBe(true);
      expect(container.children).toHaveLength(0);
      expect(graphics.destroyed).toBe(true);
      expect(context.destroyed).toBe(true);

      // Calling onRemovedFromScene again is safe.
      expect(() => rendered.onRemovedFromScene()).not.toThrow();
    } finally {
      clearSpy.mockRestore();
      container.destroy({ children: true });
      instance.delete();
      project.delete();
    }
  });
});
