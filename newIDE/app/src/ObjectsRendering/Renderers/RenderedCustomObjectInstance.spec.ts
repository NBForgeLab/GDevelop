import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import RenderedCustomObjectInstance from './RenderedCustomObjectInstance';
import LegacyRenderedCustomObjectInstance from './LegacyRenderedCustomObjectInstance';
import PixiResourcesLoader from '../PixiResourcesLoader';

const gd: libGDevelop = global.gd;

describe('RenderedCustomObjectInstance', () => {
  it('isolates child z-ordering per variant layer, uses passive eventMode, supports layouting, and tears down cleanly', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const extension = project.insertNewEventsFunctionsExtension('UiExt', 0);
    const eventsBasedObject = extension
      .getEventsBasedObjects()
      .insertNew('MultiLayerCard', 0);

    const variant = eventsBasedObject.getDefaultVariant();
    variant.setAreaMinX(0);
    variant.setAreaMinY(0);
    variant.setAreaMaxX(100);
    variant.setAreaMaxY(100);

    // Layer 0 ("") already exists on the default variant; add Layer 1 ("Foreground").
    const layers = variant.getLayers();
    layers.insertNewLayer('Foreground', 1);

    const childSpriteObj = variant
      .getObjects()
      .insertNewObject(project, 'Sprite', 'CardSprite', 0);
    const childParticlesObj = variant
      .getObjects()
      .insertNewObject(
        project,
        'ParticleSystem::ParticleEmitter',
        'CardParticles',
        1
      );

    // Add an animation frame on CardSprite so RenderedSpriteInstance resolves a texture.
    const spriteConfig = gd.asSpriteConfiguration(
      childSpriteObj.getConfiguration()
    );
    const anim = new gd.Animation();
    const dir = new gd.Direction();
    const spr = new gd.Sprite();
    spr.setImageName('SharedCardTex');
    dir.addSprite(spr);
    anim.setDirectionsCount(1);
    anim.setDirection(dir, 0);
    spriteConfig.getAnimations().addAnimation(anim);
    spr.delete();
    dir.delete();
    anim.delete();

    // Child on Layer 0 with high zOrder = 10, another on Layer 0 with zOrder = 5,
    // and Child on Layer 1 with low zOrder = 1.
    const initialInstances = variant.getInitialInstances();
    const bgHighZ = initialInstances.insertNewInitialInstance();
    bgHighZ.setObjectName('CardSprite');
    bgHighZ.setLayer('');
    bgHighZ.setZOrder(10);

    const bgLowZ = initialInstances.insertNewInitialInstance();
    bgLowZ.setObjectName('CardSprite');
    bgLowZ.setLayer('');
    bgLowZ.setZOrder(5);

    const fgLowZ = initialInstances.insertNewInitialInstance();
    fgLowZ.setObjectName('CardParticles');
    fgLowZ.setLayer('Foreground');
    fgLowZ.setZOrder(1);

    const layout = project.insertNewLayout('Scene', 0);
    const customObj = layout
      .getObjects()
      .insertNewObject(project, 'UiExt::MultiLayerCard', 'Card', 0);
    const parentInstance = new gd.InitialInstance();
    parentInstance.setObjectName('Card');

    const sharedSource = new PIXI.TextureSource({ width: 32, height: 32 });
    const sharedTexture = new PIXI.Texture({ source: sharedSource });
    const getPIXITextureSpy = jest
      .spyOn(PixiResourcesLoader, 'getPIXITexture')
      .mockReturnValue(sharedTexture);

    const container2D = new PIXI.Container();
    const container3D = new PIXI3D.Container3D();

    try {
      const rendered = new RenderedCustomObjectInstance(
        project,
        parentInstance,
        customObj.getConfiguration(),
        container2D,
        container3D,
        PixiResourcesLoader
      );

      rendered.update();

      const rootPixi = rendered.getPixiObject() as PIXI.Container;
      expect(rootPixi.sortableChildren).toBe(true);
      expect(rootPixi.children).toHaveLength(2);

      rootPixi.sortChildren();
      const layer0Container = rootPixi.children[0] as PIXI.Container;
      const layer1Container = rootPixi.children[1] as PIXI.Container;
      expect(layer0Container.zIndex).toBe(0);
      expect(layer1Container.zIndex).toBe(1);
      expect(layer0Container.sortableChildren).toBe(true);
      expect(layer1Container.sortableChildren).toBe(true);

      // Layer 0 child with zOrder 10 is inside layer0Container (behind layer1Container),
      // while Layer 1 child with zOrder 1 is inside layer1Container.
      layer0Container.sortChildren();
      layer1Container.sortChildren();
      expect(layer0Container.children).toHaveLength(2);
      expect(layer1Container.children).toHaveLength(1);

      const bgLowRenderer = rendered.getRendererOfInstance(bgLowZ);
      const bgHighRenderer = rendered.getRendererOfInstance(bgHighZ);
      const fgLowRenderer = rendered.getRendererOfInstance(fgLowZ);
      expect(layer0Container.children[0]).toBe(bgLowRenderer.getPixiObject());
      expect(layer0Container.children[1]).toBe(bgHighRenderer.getPixiObject());
      expect(layer1Container.children[0]).toBe(fgLowRenderer.getPixiObject());

      // Child renderers use 'passive' eventMode instead of v7 'auto'.
      expect(bgLowRenderer.getPixiObject()?.eventMode).toBe('passive');
      expect(bgHighRenderer.getPixiObject()?.eventMode).toBe('passive');
      expect(fgLowRenderer.getPixiObject()?.eventMode).toBe('passive');

      // Moving bgHighZ to 'Foreground' re-parents it into layer1Container on update.
      bgHighZ.setLayer('Foreground');
      bgHighZ.setZOrder(0);
      rendered.update();
      layer0Container.sortChildren();
      layer1Container.sortChildren();
      expect(layer0Container.children).toHaveLength(1);
      expect(layer1Container.children).toHaveLength(2);
      expect(layer1Container.children[0]).toBe(bgHighRenderer.getPixiObject());
      expect(layer1Container.children[1]).toBe(fgLowRenderer.getPixiObject());

      // Move bgHighZ back to layer 0, then hide Foreground layer and verify
      // Foreground container + particle GraphicsContext are destroyed cleanly.
      bgHighZ.setLayer('');
      bgHighZ.setZOrder(10);
      rendered.update();
      expect(layer1Container.children).toHaveLength(1);

      const fgGraphics = fgLowRenderer.getPixiObject() as PIXI.Graphics;
      const fgContext = fgGraphics.context;
      layers.getLayer('Foreground').setVisibility(false);
      rendered.update();

      expect(rootPixi.children).toHaveLength(1);
      expect(layer1Container.destroyed).toBe(true);
      expect(fgLowRenderer._wasDestroyed).toBe(true);
      expect(fgGraphics.destroyed).toBe(true);
      expect(fgContext.destroyed).toBe(true);
      expect(sharedTexture.destroyed).toBe(false);

      // Test layouted child mode (isInnerAreaFollowingParentSize = true) too.
      eventsBasedObject.markAsInnerAreaFollowingParentSize(true);
      layers.getLayer('Foreground').setVisibility(true);
      rendered.update();
      expect(rootPixi.children).toHaveLength(2);
      const layoutedFgRenderer = rendered.getRendererOfInstance(
        rendered.getLayoutedInstance(fgLowZ) as unknown as gdInitialInstance
      );
      expect(layoutedFgRenderer.getPixiObject()?.eventMode).toBe('passive');

      // Capture resources before teardown.
      const object3D = rendered.get3DObject() as PIXI3D.Container3D;
      const functor = rendered.instancesRenderer!;
      const deleteFunctorSpy = jest.spyOn(functor, 'delete');

      rendered.onRemovedFromScene();
      expect(rendered._wasDestroyed).toBe(true);
      expect(container2D.children).toHaveLength(0);
      expect(container3D.children).toHaveLength(0);
      expect(rootPixi.destroyed).toBe(true);
      expect(object3D.destroyed).toBe(true);
      expect(rendered.renderedInstances.size).toBe(0);
      expect(rendered.layoutedInstances.size).toBe(0);
      expect(deleteFunctorSpy).toHaveBeenCalledTimes(1);
      expect(sharedTexture.destroyed).toBe(false);
      expect(sharedSource.destroyed).toBe(false);

      // Idempotent teardown must not double-delete InitialInstanceJSFunctor
      // or call container destruction again.
      const pixiDestroySpy = jest.spyOn(PIXI.Container.prototype, 'destroy');
      try {
        expect(() => rendered.onRemovedFromScene()).not.toThrow();
        expect(deleteFunctorSpy).toHaveBeenCalledTimes(1);
        expect(pixiDestroySpy).not.toHaveBeenCalled();
      } finally {
        pixiDestroySpy.mockRestore();
      }
      expect(childParticlesObj).toBeDefined();
    } finally {
      getPIXITextureSpy.mockRestore();
      container2D.destroy({ children: true });
      container3D.destroy({ children: true });
      sharedTexture.destroy(true);
      parentInstance.delete();
      project.delete();
    }
  });
});

describe('LegacyRenderedCustomObjectInstance', () => {
  it('cleans up container/3D node and child GraphicsContext on teardown without destroying shared textures', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    const extension = project.insertNewEventsFunctionsExtension('LegacyExt', 0);
    const eventsBasedObject = extension
      .getEventsBasedObjects()
      .insertNew('LegacyCard', 0);
    eventsBasedObject.makAsUsingLegacyInstancesRenderer(true);
    eventsBasedObject
      .getObjects()
      .insertNewObject(
        project,
        'ParticleSystem::ParticleEmitter',
        'Particles',
        0
      );

    const layout = project.insertNewLayout('Scene', 0);
    const customObj = layout
      .getObjects()
      .insertNewObject(project, 'LegacyExt::LegacyCard', 'LegacyCardInst', 0);
    const parentInstance = new gd.InitialInstance();
    parentInstance.setObjectName('LegacyCardInst');

    const container2D = new PIXI.Container();
    const container3D = new PIXI3D.Container3D();

    try {
      const rendered = new LegacyRenderedCustomObjectInstance(
        project,
        parentInstance,
        customObj.getConfiguration(),
        container2D,
        container3D,
        PixiResourcesLoader
      );

      const rootPixi = rendered.getPixiObject() as PIXI.Container;
      const object3D = rendered.get3DObject() as PIXI3D.Container3D;
      const childRenderer = rendered.childrenRenderedInstances[0];
      const childGraphics = childRenderer.getPixiObject() as PIXI.Graphics;
      const childContext = childGraphics.context;
      expect(childGraphics.eventMode).toBe('passive');

      rendered.onRemovedFromScene();
      expect(rendered._wasDestroyed).toBe(true);
      expect(childRenderer._wasDestroyed).toBe(true);
      expect(container2D.children).toHaveLength(0);
      expect(container3D.children).toHaveLength(0);
      expect(rootPixi.destroyed).toBe(true);
      expect(object3D.destroyed).toBe(true);
      expect(childGraphics.destroyed).toBe(true);
      expect(childContext.destroyed).toBe(true);

      expect(() => rendered.onRemovedFromScene()).not.toThrow();

      // Empty legacy custom object replaces temporary container with placeholder sprite without orphan leak.
      const emptyEbo = extension
        .getEventsBasedObjects()
        .insertNew('EmptyLegacyCard', 1);
      emptyEbo.makAsUsingLegacyInstancesRenderer(true);
      const emptyObj = layout
        .getObjects()
        .insertNewObject(
          project,
          'LegacyExt::EmptyLegacyCard',
          'EmptyCardInst',
          1
        );
      const emptyInstance = new gd.InitialInstance();
      emptyInstance.setObjectName('EmptyCardInst');
      try {
        const emptyRendered = new LegacyRenderedCustomObjectInstance(
          project,
          emptyInstance,
          emptyObj.getConfiguration(),
          container2D,
          container3D,
          PixiResourcesLoader
        );
        expect(container2D.children).toHaveLength(1);
        expect(container2D.children[0]).toBe(emptyRendered.getPixiObject());
        emptyRendered.onRemovedFromScene();
        expect(container2D.children).toHaveLength(0);
        expect(PixiResourcesLoader.getInvalidPIXITexture().destroyed).toBe(
          false
        );
      } finally {
        emptyInstance.delete();
      }
    } finally {
      container2D.destroy({ children: true });
      container3D.destroy({ children: true });
      parentInstance.delete();
      project.delete();
    }
  });
});
