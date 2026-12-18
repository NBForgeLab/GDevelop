import { DirectionalLight, type View3D } from '@pixi/3d';
import { default3DLighting } from '../ProjectCreation/Default3DLighting';

/** Set up once per preview view. Raw glTF thumbnails are Y-up, scenes Z-up. */
export const setupDefault3DPreviewLighting = (
  view: View3D,
  top: 'Y-' | 'Z+'
) => {
  const settings = default3DLighting;
  const rotation = (settings.rotation * Math.PI) / 180;
  const elevation = (settings.elevation * Math.PI) / 180;
  const horizontal = Math.cos(elevation);
  const x = horizontal * Math.cos(rotation);
  const y = horizontal * Math.sin(rotation);
  const z = Math.sin(elevation);
  // Match the runtime light orientation in Pixi world coordinates (Y up).
  const direction = top === 'Z+' ? { x, y: -y, z } : { x: y, y: z, z: x };
  view.environment = {
    skyColor: settings.skyColor,
    groundColor: settings.groundColor,
    up: direction,
    intensity: settings.hemisphereIntensity,
  };
  view.exposure = settings.exposure;
  const sun = new DirectionalLight({
    color: settings.sunColor,
    intensity: settings.sunIntensity,
    position: direction,
    parent: view.root,
  });
  sun.lookAt({ x: 0, y: 0, z: 0 });
  return sun;
};
