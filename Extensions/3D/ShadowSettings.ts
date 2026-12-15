namespace gdjs {
  type SceneShadowSettings = {
    shadowsEnabled: boolean;
    shadowQuality: PIXI3D.ShadowQuality;
    shadowFilter: PIXI3D.View3D['shadowFilter'];
  };

  class ShadowSettingsFilter extends gdjs.PixiFiltersTools.ViewSettingsFilter {
    private _settings: SceneShadowSettings = {
      shadowsEnabled: true,
      shadowQuality: 'medium',
      shadowFilter: 'pcf',
    };

    // Disabling scene shadows keeps the quality owner attached.
    isEnabled(target: gdjs.EffectsTarget): boolean {
      return super.isEnabled(target) && this._settings.shadowsEnabled;
    }

    setEnabled(target: gdjs.EffectsTarget, enabled: boolean): boolean {
      if (!this.isViewSettingsAttached(target)) return false;
      this.updateBooleanParameter('shadowsEnabled', enabled);
      return true;
    }

    updateBooleanParameter(name: string, value: boolean): void {
      if (name !== 'shadowsEnabled' || value === this._settings.shadowsEnabled) return;
      this._settings.shadowsEnabled = value;
      this.refreshView();
    }

    getViewSettings(): SceneShadowSettings {
      return this._settings;
    }

    updateStringParameter(name: string, value: string): void {
      if (name === 'shadowQuality' && value !== this._settings.shadowQuality &&
          (value === 'low' || value === 'medium' || value === 'high' || value === 'ultra')) {
        this._settings.shadowQuality = value;
      } else if (name === 'shadowFilter' && value !== this._settings.shadowFilter &&
          (value === 'hard' || value === 'pcf' || value === 'pcf-high')) {
        this._settings.shadowFilter = value;
      } else return;
      this.refreshView();
    }

    updateDoubleParameter(): void {}
    getDoubleParameter(): number { return 0; }
    getNetworkSyncData(): SceneShadowSettings {
      return { ...this._settings };
    }
    updateFromNetworkSyncData(data: SceneShadowSettings): void {
      this.updateBooleanParameter('shadowsEnabled', data.shadowsEnabled ?? true);
      this.updateStringParameter('shadowQuality', data.shadowQuality);
      this.updateStringParameter('shadowFilter', data.shadowFilter);
    }
  }

  gdjs.PixiFiltersTools.registerFilterCreator('Scene3D::ShadowSettings', {
    makeFilter: () => typeof PIXI3D === 'undefined'
      ? new gdjs.PixiFiltersTools.EmptyFilter()
      : new ShadowSettingsFilter(),
  });
}
