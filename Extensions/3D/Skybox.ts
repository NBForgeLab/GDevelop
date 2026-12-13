namespace gdjs {
  const faceParameters = [
    'rightFaceResourceName',
    'leftFaceResourceName',
    'topFaceResourceName',
    'bottomFaceResourceName',
    'frontFaceResourceName',
    'backFaceResourceName',
  ] as const;

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::Skybox',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class extends gdjs.PixiFiltersTools.ViewSettingsFilter {
          private readonly faces = faceParameters.map(
            (key) => effectData.stringParameters[key]
          );
          private dirty = false;
          private _cubeTexture: PIXI.CubeTexture;
          constructor() {
            super();
            this._cubeTexture = this._getCubeTexture();
          }

          private _getCubeTexture(): PIXI.CubeTexture {
            return target
              .getRuntimeScene()
              .getGame()
              .getImageManager()
              .getCubeTexture(
                this.faces[0],
                this.faces[1],
                this.faces[2],
                this.faces[3],
                this.faces[4],
                this.faces[5]
              );
          }

          updateStringParameter(name: string, value: string): void {
            const face = faceParameters.findIndex((key) => key === name);
            if (face === -1 || this.faces[face] === value) return;
            this.faces[face] = value;
            this.dirty = true;
          }

          updatePreRender(target: EffectsTarget): void {
            if (
              this.isEnabled(target) &&
              (this.dirty || this._cubeTexture.destroyed)
            )
              this.refreshView();
          }

          getViewSettings() {
            // The image manager owns the shared cube. A six-face change in
            // one event frame must never cache the five intermediate cubes.
            if (this.dirty || this._cubeTexture.destroyed) {
              this._cubeTexture = this._getCubeTexture();
              this.dirty = false;
            }
            return {
              background: this._cubeTexture,
              skyEnvironment: this._cubeTexture,
            };
          }
          updateDoubleParameter(): void {}
          getDoubleParameter(): number {
            return 0;
          }
          getNetworkSyncData() {
            return { faces: this.faces.slice() };
          }
          updateFromNetworkSyncData(data: { faces: string[] }): void {
            faceParameters.forEach((key, i) =>
              this.updateStringParameter(key, data.faces[i])
            );
          }
        })();
      }
    })()
  );
}
