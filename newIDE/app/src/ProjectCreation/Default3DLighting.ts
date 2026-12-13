/** Pixi-native lighting shared by new layers and editor previews. */
export const default3DLighting = {
  sunColor: 0xffffff,
  sunIntensity: 1.65,
  skyColor: 0xffffff,
  groundColor: 0x7f7f7f,
  hemisphereIntensity: 0.45,
  elevation: 40,
  rotation: 300,
  toneMapping: 'aces',
  exposure: 1,
} as const;
