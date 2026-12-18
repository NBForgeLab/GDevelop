import { BloomEffect, SsaoEffect } from '@pixi/3d/extras';
import { CubeTexture } from 'pixi.js';
import PixiResourcesLoader from '../../ObjectsRendering/PixiResourcesLoader';
import { serializeToJSON } from '../../Utils/Serializer';
import { ColorAdjustment } from './ColorAdjustment';
import {
  Box,
  AmbientLight,
  DirectionalLight,
  type Pass3D,
  type View3D,
} from '@pixi/3d';
import { readShadowState } from '../../EffectsList/EnvironmentEffects';
import { rgbOrHexToHexNumber } from '../../Utils/ColorTransformer';
import { setupDefault3DPreviewLighting } from '../../ObjectsRendering/Default3DPreviewLighting';
import { default3DLighting } from '../../ProjectCreation/Default3DLighting';

function number(effect: gdEffect, key: string, fallback: number) {
  return effect.hasDoubleParameter(key)
    ? effect.getDoubleParameter(key)
    : fallback;
}
function text(effect: gdEffect, key: string, fallback: string) {
  return effect.hasStringParameter(key)
    ? effect.getStringParameter(key)
    : fallback;
}
function direction(e: gdEffect) {
  const rotation = (number(e, 'rotation', 300) * Math.PI) / 180;
  const elevation = (number(e, 'elevation', 40) * Math.PI) / 180;
  const x = Math.cos(rotation) * Math.cos(elevation),
    y = Math.sin(rotation) * Math.cos(elevation),
    z = Math.sin(elevation);
  return text(e, 'top', 'Z+') === 'Y-' ? { x: y, y: z, z: x } : { x, y: -y, z };
}

// The editor world uses scene units directly. No runtime-world scale conversion
// is needed for shadow distances or offsets.
export class SceneLighting {
  private lights: (AmbientLight | DirectionalLight)[] = [];
  private follow: { light: DirectionalLight; radius: number; bounds: Box }[] =
    [];
  private active = false;
  private configuration: string | null | undefined;
  private skyNames: string[] = [];
  private skyResources: (Promise<unknown> | undefined)[] = [];
  dirty = true;
  private revision = 0;
  private sky: CubeTexture | null = null;
  constructor(
    private view: View3D,
    private project: gdProject
  ) {}
  clear() {
    this.revision++;
    this.configuration = undefined;
    this.skyNames = [];
    this.skyResources = [];
    const view = this.view;
    view.fog = null;
    view.background = null;
    view.environment = null;
    this.sky?.destroy();
    this.sky = null;
    const passes = view.passes;
    view.passes = [];
    passes.forEach((pass) => pass.destroy());
    this.lights.forEach((light) => light.destroy());
    this.lights = [];
    this.follow = [];
  }
  private async loadSky(
    names: string[],
    revision: number,
    useForLighting: boolean
  ) {
    if (
      !names.every(
        (name) => name && this.project.getResourcesManager().hasResource(name)
      )
    )
      return;
    try {
      this.skyNames = names;
      const loading = names.map((name) =>
        PixiResourcesLoader.get3DTexture(this.project, name)
      );
      this.skyResources = names.map((name) =>
        PixiResourcesLoader.getCached3DTexture(name)
      );
      const textures = await Promise.all(loading);
      if (revision !== this.revision) return;
      const [right, left, top, bottom, front, back] = textures.map(
        (t) => t.source.resource
      );
      const sky = CubeTexture.from({
        faces: { right, left, top, bottom, front, back },
        scaleMode: textures[0].source.scaleMode,
      });
      this.sky = sky;
      this.view.background = sky;
      if (useForLighting) this.view.environment = sky;
    } catch (error) {
      if (revision === this.revision) {
        this.skyResources = names.map((name) =>
          PixiResourcesLoader.getCached3DTexture(name)
        );
        console.warn('Unable to load scene skybox', error);
      }
    }
  }
  update(layout: gdLayout | null, spatial: boolean) {
    const skyChanged = this.skyNames.some(
      (name, index) =>
        this.skyResources[index] !==
        PixiResourcesLoader.getCached3DTexture(name)
    );
    if (this.active !== spatial || this.dirty || skyChanged) {
      this.active = spatial;
      this.dirty = false;
      // Effects are mutable native objects. Compare content only when React
      // signals a possible edit, never serialize on every animation frame.
      const effects = spatial && layout ? layout.getEnvironmentEffects() : null;
      const configuration = effects
        ? effects.getEffectsCount()
          ? serializeToJSON(effects)
          : ''
        : null;
      if (configuration !== this.configuration || skyChanged) {
        this.configure(effects);
        this.configuration = configuration;
      }
    }
    for (const { light, radius: r, bounds } of this.follow) {
      const { x, y, z } = this.view.camera.position;
      bounds.min.set(x - r, y - r, z - r);
      bounds.max.set(x + r, y + r, z + r);
      light.shadow.bounds = bounds;
    }
  }
  private configure(effects: gdEffectsContainer | null) {
    const view = this.view;
    this.clear();
    if (!effects) {
      this.lights.push(setupDefault3DPreviewLighting(view, 'Z+'));
      view.toneMapping = default3DLighting.toneMapping;
      return;
    }
    const { casting, settings } = readShadowState(effects);
    const quality = settings && text(settings, 'shadowQuality', 'medium');
    view.shadowQuality =
      quality === 'low' || quality === 'high' || quality === 'ultra'
        ? quality
        : 'medium';
    const filter = settings && text(settings, 'shadowFilter', 'pcf');
    view.shadowFilter =
      filter === 'hard' || filter === 'pcf-high' ? filter : 'pcf';
    view.environment = { skyColor: 0, groundColor: 0, intensity: 0 };
    view.exposure = 1;
    view.toneMapping = 'none';
    const passes: Pass3D[] = [];
    let sky: string[] | null = null;
    let hemisphere = false;
    let exposure: number | undefined;
    for (let i = 0; i < effects.getEffectsCount(); i++) {
      const e = effects.getEffectAt(i);
      if (!e.isEnabled()) continue;
      switch (e.getEffectType()) {
        case 'Scene3D::AmbientLight':
          this.lights.push(
            new AmbientLight({
              color: rgbOrHexToHexNumber(text(e, 'color', '255;255;255')),
              intensity: number(e, 'intensity', 0.75),
              parent: view.root,
            })
          );
          break;
        case 'Scene3D::LinearFog':
          view.fog = {
            type: 'linear',
            color: rgbOrHexToHexNumber(text(e, 'color', '255;255;255')),
            near: number(e, 'near', 200),
            far: number(e, 'far', 2000),
          };
          break;
        case 'Scene3D::ExponentialFog':
          view.fog = {
            type:
              text(e, 'mode', 'exp2') === 'exponential'
                ? 'exponential'
                : 'exp2',
            color: rgbOrHexToHexNumber(text(e, 'color', '255;255;255')),
            density: number(e, 'density', 0.0012),
          };
          break;
        case 'Scene3D::Skybox':
          sky = ['right', 'left', 'top', 'bottom', 'front', 'back'].map(
            (side) => text(e, side + 'FaceResourceName', '')
          );
          break;
        case 'Scene3D::HueAndSaturation':
          passes.push(
            ColorAdjustment.hue(number(e, 'hue', 0), number(e, 'saturation', 0))
          );
          break;
        case 'Scene3D::BrightnessAndContrast':
          passes.push(
            ColorAdjustment.brightness(
              number(e, 'brightness', 0),
              number(e, 'contrast', 0)
            )
          );
          break;
        case 'Scene3D::Bloom':
          passes.push(
            new BloomEffect({
              threshold: number(e, 'threshold', 0.85),
              intensity: number(e, 'strength', 0.5),
              radius: number(e, 'radius', 0.4),
              levels: number(e, 'levels', 5),
              resolution: number(e, 'resolution', 0.5),
            })
          );
          break;
        case 'Scene3D::SSAO': {
          const resolution = Number(text(e, 'resolution', 'inherit'));
          const ao = new SsaoEffect({
            resolution: [0.5, 0.75, 1].includes(resolution)
              ? resolution
              : 'inherit',
            sceneNormals:
              e.hasBooleanParameter('sceneNormals') &&
              e.getBooleanParameter('sceneNormals'),
          });
          ao.radius = number(e, 'radius', 100);
          ao.maxDistance = number(e, 'maxDistance', 100);
          ao.bias = number(e, 'bias', 2.5);
          ao.intensity = number(e, 'intensity', 3);
          ao.power = number(e, 'power', 1.5);
          ao.blurStep = number(e, 'blurStep', 1.5);
          const quality = text(e, 'quality', 'High');
          ao.samples =
            new Map([
              ['Performance', 4],
              ['Low', 8],
              ['Medium', 12],
              ['High', 16],
              ['Ultra', 32],
            ]).get(quality) ?? 16;
          const start = number(e, 'fadeStart', 0),
            end = number(e, 'fadeEnd', 0);
          ao.fadeDistance = end > start ? [start, end] : null;
          passes.push(ao);
          break;
        }
        case 'Scene3D::HemisphereLight':
          hemisphere = true;
          view.environment = {
            skyColor: rgbOrHexToHexNumber(text(e, 'skyColor', '255;255;255')),
            groundColor: rgbOrHexToHexNumber(
              text(e, 'groundColor', '127;127;127')
            ),
            intensity: number(e, 'intensity', 0.45),
            up: direction(e),
          };
          break;
        case 'Scene3D::Exposure':
          exposure = number(e, 'exposure', 1);
          break;
        case 'Scene3D::ToneMapping': {
          view.exposure = number(e, 'exposure', 1);
          const mode = text(e, 'mode', 'none').toLowerCase();
          if (
            mode === 'aces' ||
            mode === 'reinhard' ||
            mode === 'uncharted2' ||
            mode === 'none'
          )
            view.toneMapping = mode;
          break;
        }
        case 'Scene3D::DirectionalLight': {
          const light = new DirectionalLight({
            color: rgbOrHexToHexNumber(text(e, 'color', '255;255;255')),
            intensity: number(e, 'intensity', 0.5),
            position: direction(e),
            parent: view.root,
            castShadow: casting.some((c) => c.ptr === e.ptr),
          });
          light.lookAt({ x: 0, y: 0, z: 0 });
          this.lights.push(light);
          if (!light.castShadow) break;
          const shadow = light.shadow;
          const manual = text(e, 'shadowBiasMode', 'automatic') === 'manual';
          shadow.bias = manual ? number(e, 'minimumShadowBias', 0) : 0.001;
          shadow.normalBias = manual
            ? number(e, 'shadowNormalBias', 0)
            : undefined;
          const mode = text(e, 'shadowRenderingMode', 'fittedToCameraView');
          if (mode === 'cameraBox') {
            this.follow.push({
              light,
              radius: number(e, 'shadowBoxSize', 2000) / 2,
              bounds: new Box(),
            });
          } else if (mode === 'fittedToCameraView') {
            const count = number(e, 'shadowCascades', 3);
            shadow.cascades =
              count === 1 || count === 2 || count === 4 ? count : 3;
            shadow.lambda = number(e, 'shadowLambda', 0.5);
            shadow.maxDistance = number(e, 'shadowDistance', 2000);
          } else light.fitShadowBounds();
          break;
        }
      }
    }
    view.passes = passes;
    if (exposure !== undefined) view.exposure = exposure;
    if (sky) {
      void this.loadSky(sky, this.revision, !hemisphere);
    }
  }
}
