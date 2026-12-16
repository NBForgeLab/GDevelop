import * as React from 'react';
import { act, create } from 'react-test-renderer';
import SceneEditor from '.';
import UnsavedChangesContext, {
  UnsavedChangesContextProvider,
} from '../MainFrame/UnsavedChangesContext';
import { createBlankScene } from '../ProjectCreation/CreateProject';
import { saveSnapshotToHistory } from '../Utils/History';
import { captureEnvironment } from './EnvironmentHistory';
import { captureSceneCameras } from './SceneCameraHistory';

jest.mock('react-mosaic-component/react-mosaic-component.css', () => ({}));

describe('scene history after saving', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each(['cameras', 'environment'])(
    'marks %s undo and redo as unsaved',
    (kind) => {
      const project = global.gd.ProjectHelper.createNewGDJSProject();
      const layout = createBlankScene(project, 'A', 0, '3d');
      // Exercise React's real state updates without mounting the Pixi viewport.
      jest.spyOn(SceneEditor.prototype, 'render').mockReturnValue(null);
      jest
        .spyOn(SceneEditor.prototype, 'componentDidMount')
        .mockImplementation(() => {});
      jest
        .spyOn(SceneEditor.prototype, 'componentWillUnmount')
        .mockImplementation(() => {});
      const props = {
        project,
        layout,
        initialInstances: layout.getInitialInstances(),
        getInitialInstancesEditorSettings: () => ({}),
        onEffectAdded: jest.fn(),
      } as unknown as React.ComponentProps<typeof SceneEditor>;
      const tree = create(
        <UnsavedChangesContextProvider>
          <UnsavedChangesContext.Consumer>
            {(changes) => <SceneEditor {...props} unsavedChanges={changes} />}
          </UnsavedChangesContext.Consumer>
        </UnsavedChangesContextProvider>
      );
      try {
        const editor = tree.root.findByType(SceneEditor)
          .instance as SceneEditor;
        editor.updateToolbar = jest.fn();
        editor.forceUpdatePropertiesEditor = jest.fn();
        editor._sendHotReloadLayers = jest.fn();
        const camera = captureSceneCameras(layout);
        const environment = captureEnvironment(layout);
        if (kind === 'cameras') layout.addSceneCamera('Second');
        else layout.getEnvironmentEffects().insertNewEffect('Extra', 0);
        const { history } = editor.state;
        act(() => {
          editor.setState({
            history: saveSnapshotToHistory(
              history,
              history.currentValue,
              'EDIT',
              kind === 'cameras'
                ? {
                    kind: 'cameras',
                    before: camera,
                    after: captureSceneCameras(layout),
                  }
                : {
                    kind: 'environment',
                    before: environment,
                    after: captureEnvironment(layout),
                  }
            ),
          });
        });
        act(() => editor.props.unsavedChanges!.sealUnsavedChanges());
        expect(editor.props.unsavedChanges!.hasUnsavedChanges).toBe(false);
        act(() => {
          editor.undo();
        });
        expect(editor.props.unsavedChanges!.hasUnsavedChanges).toBe(true);
        expect(editor.props.unsavedChanges!.getChangesCount()).toBe(1);
        expect(captureSceneCameras(layout)).toEqual(camera);
        expect(captureEnvironment(layout)).toEqual(environment);
        act(() => editor.props.unsavedChanges!.sealUnsavedChanges());
        expect(editor.props.unsavedChanges!.hasUnsavedChanges).toBe(false);
        act(() => {
          editor.redo();
        });
        expect(editor.props.unsavedChanges!.hasUnsavedChanges).toBe(true);
        expect(editor.props.unsavedChanges!.getChangesCount()).toBe(1);
        if (kind === 'cameras')
          expect(captureSceneCameras(layout)).not.toEqual(camera);
        else expect(captureEnvironment(layout)).not.toEqual(environment);
      } finally {
        tree.unmount();
        project.delete();
      }
    }
  );
});
