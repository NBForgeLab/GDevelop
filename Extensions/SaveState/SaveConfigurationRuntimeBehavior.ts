namespace gdjs {
  // const logger = new gdjs.Logger('Save State');

  export type SaveConfigurationBehaviorData = BehaviorData & {
    defaultProfilePersistence?: 'Persisted' | 'DoNotSave';
    persistedInProfiles?: string;
  };

  /**
   * @category Behaviors > Save State
   */
  export class SaveConfigurationRuntimeBehavior extends gdjs.RuntimeBehavior {
    private readonly _defaultProfilePersistence: 'Persisted' | 'DoNotSave' =
      'Persisted';
    private readonly _persistedInProfiles: string = '';

    constructor(
      instanceContainer: gdjs.RuntimeInstanceContainer,
      behaviorData: SaveConfigurationBehaviorData,
      owner: RuntimeObject
    ) {
      super(instanceContainer, behaviorData, owner);
      this._defaultProfilePersistence =
        behaviorData.defaultProfilePersistence || 'Persisted';
      this._persistedInProfiles = behaviorData.persistedInProfiles || '';
    }

    getDefaultProfilePersistence() {
      return this._defaultProfilePersistence;
    }

    getPersistedInProfiles() {
      return this._persistedInProfiles;
    }
  }
  gdjs.registerBehavior(
    'SaveState::SaveConfiguration',
    gdjs.SaveConfigurationRuntimeBehavior
  );
}
