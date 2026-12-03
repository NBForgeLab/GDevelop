namespace gdjs {
  const logger = new gdjs.Logger('Firebase (setup)');
  export namespace evtTools {
    /**
     * Firebase Event Tools
     * @namespace
     */
    export namespace firebaseTools {
      /**
       * An array of callbacks to call when the app gets initialized.
       */
      export const onAppCreated: Array<() => void> = [];

      /**
       * Sets up the Firebase SDK. Only exported for testing purposes.
       * @internal
       */
      export const _setupFirebase = async (runtimeScene: gdjs.RuntimeScene) => {
        const firebaseConfigProperty = runtimeScene
          .getGame()
          .getExtensionProperty('Firebase', 'FirebaseConfig');
        if (firebaseConfigProperty === null) {
          logger.error('The Firebase configuration is invalid!');
          return;
        }
        let firebaseConfig: unknown;
        try {
          firebaseConfig = JSON.parse(firebaseConfigProperty);
        } catch (e) {
          logger.error('The Firebase configuration is invalid! Error: ' + e);
          return;
        }
        if (typeof firebaseConfig !== 'object' || firebaseConfig === null)
          return;
        if (firebase.apps.length !== 0) await firebase.app().delete();
        firebase.initializeApp(firebaseConfig);
        for (let func of onAppCreated) {
          try {
            func();
          } catch (e) {
            logger.error('An error occurred while running a callback: ' + e);
          }
        }
      };

      gdjs.registerFirstRuntimeSceneLoadedCallback(_setupFirebase);
    }
  }
}
