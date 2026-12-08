import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import RenderedSprite3DInstance from './RenderedSprite3DInstance';
import PixiResourcesLoader from '../PixiResourcesLoader';

const gd: libGDevelop = global.gd;

describe('RenderedSprite3DInstance', () => {
  it('caches bounds to avoid per-frame clear() and destroys per-instance Geometry3D + Graphics while preserving shared material/textures', async () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const extension = project.insertNewEventsFunctionsExtension(
      'Sprite3DExt',
      0
    );
    const eventsBasedObject = extension
      .getEventsBasedObjects()
      .insertNew('Sprite3DObj', 0);
    eventsBasedObject.markAsRenderedIn3D(true);
    eventsBasedObject.markAsAnimatable(true);

    const layout = project.insertNewLayout('Scene', 0);
    const obj = layout
      .getObjects()
      .insertNewObject(project, 'Sprite3DExt::Sprite3DObj', 'Hero3D', 0);

    const textureSource = new PIXI.TextureSource({ width: 64, height: 32 });
    const sharedTexture = new PIXI.Texture({ source: textureSource });
    const materialTextureSource = new PIXI.TextureSource({
      width: 64,
      height: 32,
    });
    const sharedMaterialTexture = new PIXI.Texture({
      source: materialTextureSource,
    });
    const sharedMaterial = new PIXI3D.FlatMaterial({
      baseColorTexture: sharedMaterialTexture,
      alphaMode: 'blend',
    });

    const getPIXITextureSpy = jest
      .spyOn(PixiResourcesLoader, 'getPIXITexture')
      .mockReturnValue(sharedTexture);
    const get3DMaterialSpy = jest
      .spyOn(PixiResourcesLoader, 'get3DMaterial')
      .mockResolvedValue(sharedMaterial);

    const container2D = new PIXI.Container();
    const container3D = new PIXI3D.Container3D();
    const instance = new gd.InitialInstance();
    instance.setObjectName('Hero3D');
    const clearSpy = jest.spyOn(PIXI.Graphics.prototype, 'clear');

    try {
      const rendered = new RenderedSprite3DInstance(
        project,
        instance,
        obj.getConfiguration(),
        container2D,
        container3D,
        PixiResourcesLoader
      );

      await rendered.updateTextureAndSprite();

      const mesh3D = rendered.get3DObject() as PIXI3D.Mesh3D;
      const geometry = mesh3D.geometry;
      const graphics = rendered.getPixiObject() as PIXI.Graphics;
      const graphicsContext = graphics.context;
      expect(mesh3D.material).toBe(sharedMaterial);

      // First update draws the 2D bounds once.
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Subsequent updates with only position/rotation changes skip clear().
      instance.setX(100);
      instance.setY(200);
      instance.setZ(50);
      instance.setAngle(45);
      rendered.update();
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Teardown destroys per-instance Geometry3D and Graphics/GraphicsContext,
      // while leaving shared material and textures intact.
      rendered.onRemovedFromScene();
      expect(rendered._wasDestroyed).toBe(true);
      expect(container2D.children).toHaveLength(0);
      expect(container3D.children).toHaveLength(0);
      expect(graphics.destroyed).toBe(true);
      expect(graphicsContext.destroyed).toBe(true);
      expect(mesh3D.destroyed).toBe(true);
      expect(geometry.buffers).toBeNull();
      expect(sharedMaterial.destroyed).toBe(false);
      expect(sharedMaterialTexture.destroyed).toBe(false);
      expect(materialTextureSource.destroyed).toBe(false);
      expect(sharedTexture.destroyed).toBe(false);
      expect(textureSource.destroyed).toBe(false);

      // Idempotent teardown + safe post-teardown update.
      expect(() => rendered.onRemovedFromScene()).not.toThrow();
      expect(() => rendered.update()).not.toThrow();
    } finally {
      clearSpy.mockRestore();
      getPIXITextureSpy.mockRestore();
      get3DMaterialSpy.mockRestore();
      container2D.destroy({ children: true });
      container3D.destroy({ children: true });
      sharedMaterial.destroy();
      sharedMaterialTexture.destroy(true);
      sharedTexture.destroy(true);
      instance.delete();
      project.delete();
    }
  });
});
