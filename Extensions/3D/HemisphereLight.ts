namespace gdjs {
  interface HemisphereLightFilterNetworkSyncData {
    i: number;
    sc: number;
    gc: number;
    e: number;
    r: number;
    t: string;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::HemisphereLight',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class extends gdjs.PixiFiltersTools.ViewSettingsFilter {
          _top: string = 'Z+';
          _elevation: float = 90;
          _rotation: float = 0;
          _skyColor: number = 0xffffff;
          _groundColor: number = 0x7f7f7f;
          _intensity: number = 0.5;
          _up = { x: 0, y: 1, z: 0 };

          _environment: PIXI3D.Hemisphere;

          constructor() {
            super();
            this._environment = {
              skyColor: this._skyColor,
              groundColor: this._groundColor,
              up: this._up,
              intensity: this._intensity,
            };
            this.updateRotation();
          }

          getViewSettings() {
            return { environment: this._environment };
          }
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'intensity') {
              const clampedIntensity = Math.max(
                0,
                Number.isFinite(value) ? value : 0
              );
              this._intensity = clampedIntensity;
              this._environment.intensity = clampedIntensity;
            } else if (parameterName === 'elevation') {
              this._elevation = value;
              this.updateRotation();
            } else if (parameterName === 'rotation') {
              this._rotation = value;
              this.updateRotation();
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'intensity') {
              return this._intensity;
            } else if (parameterName === 'elevation') {
              return this._elevation;
            } else if (parameterName === 'rotation') {
              return this._rotation;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (parameterName === 'skyColor') {
              this._skyColor = gdjs.rgbOrHexStringToNumber(value);
              this._environment.skyColor = this._skyColor;
            }
            if (parameterName === 'groundColor') {
              this._groundColor = gdjs.rgbOrHexStringToNumber(value);
              this._environment.groundColor = this._groundColor;
            }
            if (parameterName === 'top') {
              this._top = value;
              this.updateRotation();
            }
          }
          updateColorParameter(parameterName: string, value: number): void {
            if (parameterName === 'skyColor') {
              this._skyColor = value;
              this._environment.skyColor = value;
            }
            if (parameterName === 'groundColor') {
              this._groundColor = value;
              this._environment.groundColor = value;
            }
          }
          getColorParameter(parameterName: string): number {
            if (parameterName === 'skyColor') {
              return this._skyColor;
            }
            if (parameterName === 'groundColor') {
              return this._groundColor;
            }
            return 0;
          }
          updateRotation() {
            if (this._top === 'Y-') {
              // In @pixi/3d world coordinates, Y+ corresponds to GDevelop Y-.
              this._up.x =
                Math.cos(gdjs.toRad(-this._rotation + 90)) *
                Math.cos(gdjs.toRad(this._elevation));
              this._up.y = Math.sin(gdjs.toRad(this._elevation));
              this._up.z =
                Math.sin(gdjs.toRad(-this._rotation + 90)) *
                Math.cos(gdjs.toRad(this._elevation));
            } else {
              // `rotation` at 0° is a light from the right of the screen.
              this._up.x =
                Math.cos(gdjs.toRad(this._rotation)) *
                Math.cos(gdjs.toRad(this._elevation));
              this._up.y =
                -Math.sin(gdjs.toRad(this._rotation)) *
                Math.cos(gdjs.toRad(this._elevation));
              this._up.z = Math.sin(gdjs.toRad(this._elevation));
            }
          }
          getNetworkSyncData(): HemisphereLightFilterNetworkSyncData {
            return {
              i: this._intensity,
              sc: this._skyColor,
              gc: this._groundColor,
              e: this._elevation,
              r: this._rotation,
              t: this._top,
            };
          }
          updateFromNetworkSyncData(
            syncData: HemisphereLightFilterNetworkSyncData
          ): void {
            const clampedIntensity = Math.max(
              0,
              Number.isFinite(syncData.i) ? syncData.i : 0
            );
            this._intensity = clampedIntensity;
            this._environment.intensity = clampedIntensity;
            this._skyColor = syncData.sc;
            this._environment.skyColor = syncData.sc;
            this._groundColor = syncData.gc;
            this._environment.groundColor = syncData.gc;
            this._elevation = syncData.e;
            this._rotation = syncData.r;
            this._top = syncData.t;
            this.updateRotation();
          }
        })();
      }
    })()
  );
}
