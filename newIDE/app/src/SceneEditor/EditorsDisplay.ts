import type { SceneCameraChange } from './SceneCameraHistory';
import { type I18n as I18nType } from '@lingui/core';

import {
  type GroupWithContext,
  type ObjectWithContext,
} from '../ObjectsList/EnumerateObjects';
import { type UnsavedChanges } from '../MainFrame/UnsavedChangesContext';
import { type HotReloadPreviewButtonProps } from '../HotReload/HotReloadPreviewButton';
import { type ResourceManagementProps } from '../ResourcesList/ResourceSource';
import { type InstancesEditorSettings } from '../InstancesEditor/InstancesEditorSettings';
import InstancesSelection from '../InstancesEditor/InstancesSelection';
import { type ObjectEditorTab } from '../ObjectEditor/ObjectEditorDialog';
import { type HistoryHandler } from '../VariablesList/VariablesList';
import { type InstancesEditorShortcutsCallbacks } from '../InstancesEditor';
import { type EditorId } from './utils';
import Rectangle from '../Utils/Rectangle';
import ViewPosition from '../InstancesEditor/ViewPosition';
import { type ObjectFolderOrObjectWithContext } from '../ObjectsList/EnumerateObjectFolderOrObject';
import { ProjectScopedContainersAccessor } from '../InstructionOrExpression/EventsScope';
import { type TileMapTileSelection } from '../InstancesEditor/TileSetVisualizer';
import { type EditorViewPosition2D } from '../InstancesEditor';
import { type ObjectGroupEditorTab } from '../ObjectGroupEditor/EditedObjectGroupEditorDialog';
import { type PreviewDebuggerServer } from '../ExportAndShare/PreviewLauncher';

export type LastSelectionType = 'instance' | 'object' | 'layer' | 'objectGroup';

export type SceneEditorsDisplayProps = {
  gameView: boolean;
  gameEditorMode: 'embedded-game' | 'instances-editor';
  project: gdProject;
  layout: gdLayout | null;
  eventsFunctionsExtension: gdEventsFunctionsExtension | null;
  eventsBasedObject: gdEventsBasedObject | null;
  eventsBasedObjectVariant: gdEventsBasedObjectVariant | null;
  layersContainer: gdLayersContainer;
  globalObjectsContainer: gdObjectsContainer | null;
  objectsContainer: gdObjectsContainer;
  projectScopedContainersAccessor: ProjectScopedContainersAccessor;
  initialInstances: gdInitialInstancesContainer;
  lastSelectionType: LastSelectionType;
  instancesSelection: InstancesSelection;
  onSelectInstances: (
    instances: Array<gdInitialInstance>,
    multiSelect: boolean,
    targetPosition?: 'center' | 'upperCenter'
  ) => void;
  onInstancesModified?: (arg0: Array<gdInitialInstance>) => void;
  editInstanceVariables: (
    instance: gdInitialInstance | null | undefined
  ) => void;
  editObjectByName: (arg0: {
    objectName: string;
    initialTab: ObjectEditorTab;
    shouldSelectTheObject: boolean;
  }) => void;
  editObjectInPropertiesPanel: (objectName: string) => void;
  onEditObject: (
    object: gdObject,
    initialTab: ObjectEditorTab | null | undefined
  ) => void;
  onEffectAdded: () => void;
  onSceneCamerasChanged: (change: SceneCameraChange) => void;
  onEnvironmentChanged: () => void;
  onOpenEventBasedObjectEditor: (
    extensionName: string,
    eventsBasedObjectName: string
  ) => void;
  onOpenEventBasedObjectVariantEditor: (
    extensionName: string,
    eventsBasedObjectName: string,
    variantName: string
  ) => void;
  onDeleteEventsBasedObjectVariant: (
    eventsFunctionsExtension: gdEventsFunctionsExtension,
    eventBasedObject: gdEventsBasedObject,
    variant: gdEventsBasedObjectVariant
  ) => void;
  selectedObjectFolderOrObjectsWithContext: ObjectFolderOrObjectWithContext[];
  chosenLayer: string;
  onChooseLayer: (layerName: string) => void;
  selectedLayer: gdLayer | null;
  onSelectLayer: (layer: gdLayer | null) => void;
  editLayerEffects: (layer: gdLayer | null | undefined) => void;
  editLayer: (layer: gdLayer | null | undefined) => void;
  onRemoveLayer: (layerName: string, done: (arg0: boolean) => void) => void;
  onLayerRenamed: (oldName: string, newName: string) => void;
  onLayersModified: () => void;
  onLayersVisibilityInEditorChanged: () => void;
  onBackgroundColorChanged: () => void;
  onRenderer3DWorldScaleFieldChanged: () => void;
  selectedObjectGroup: gdObjectGroup | null;
  onSelectObjectGroup: (objectGroup: gdObjectGroup | null) => void;
  openSceneVariables: () => void;
  onObjectCreated: (
    objects: Array<gdObject>,
    isTheFirstOfItsTypeInProject: boolean
  ) => void;
  onObjectsModified: (objects: Array<gdObject>) => void;
  onObjectEdited: (
    objectWithContext: ObjectWithContext,
    hasResourceChanged: boolean
  ) => void;
  onObjectFolderOrObjectsWithContextSelected: (
    arg0: Array<ObjectFolderOrObjectWithContext>
  ) => void;
  onSetAsGlobalObject: (object: gdObject) => void;
  onExportAssets: (
    objectFolderOrObjectsWithContext: Array<ObjectFolderOrObjectWithContext> | null
  ) => void;
  onImportAssets: () => void;
  onDeleteObjects: (
    i18n: I18nType,
    objectsWithContext: ObjectWithContext[],
    cb: (arg0: boolean) => void
  ) => void;
  onAddObjectInstance: (
    objectName: string,
    targetPosition?: 'center' | 'upperCenter'
  ) => void;
  onRenameObjectFolderOrObjectWithContextFinish: (
    objectFolderOrObjectWithContext: ObjectFolderOrObjectWithContext,
    newName: string,
    done: (arg0: boolean) => void
  ) => void;
  onCreateObjectGroup: () => void;
  onEditObjectGroup: (
    objectGroup: gdObjectGroup,
    initialTab?: ObjectGroupEditorTab | null
  ) => void;
  onDeleteObjectGroup: (
    groupWithContext: GroupWithContext,
    done: (arg0: boolean) => void
  ) => void;
  onRenameObjectGroup: (
    groupWithContext: GroupWithContext,
    newName: string,
    done: (arg0: boolean) => void
  ) => void;
  getValidatedObjectOrGroupName: (
    newName: string,
    global: boolean,
    i18n: I18nType
  ) => string;
  canObjectOrGroupBeGlobal: (
    i18n: I18nType,
    objectOrGroupName: string
  ) => boolean;
  onWillInstallExtension: (extensionNames: Array<string>) => void;
  onExtensionInstalled: (extensionNames: Array<string>) => void;
  onCreateNewExtensionWithBehavior:
    ((project: gdProject, object: gdObject) => void) | null;
  updateBehaviorsSharedData: () => void;
  onInstancesAdded: (arg0: Array<gdInitialInstance>) => void;
  onInstancesSelected: (arg0: Array<gdInitialInstance>) => void;
  onInstanceDoubleClicked: (initialInstance: gdInitialInstance) => void;
  onInstancesMoved: (arg0: Array<gdInitialInstance>) => void;
  onInstancesResized: (arg0: Array<gdInitialInstance>) => void;
  onInstancesRotated: (arg0: Array<gdInitialInstance>) => void;
  isInstanceOf3DObject: (initialInstance: gdInitialInstance) => boolean;
  onSelectAllInstancesOfObjectInLayout: (arg0: string) => void;
  tileMapTileSelection: TileMapTileSelection | null | undefined;
  onSelectTileMapTile: (arg0: TileMapTileSelection | null | undefined) => void;
  instancesEditorSettings: InstancesEditorSettings;
  onInstancesEditorSettingsMutated: (
    instancesEditorSettings: InstancesEditorSettings
  ) => void;
  editorViewPosition2D: EditorViewPosition2D;
  historyHandler: HistoryHandler;
  unsavedChanges?: UnsavedChanges | null;
  hotReloadPreviewButtonProps: HotReloadPreviewButtonProps;
  onContextMenu: (
    x: number,
    y: number,
    ignoreSelectedObjectsForContextMenu?: boolean,
    spatialPosition?: [number, number, number]
  ) => void;
  resourceManagementProps: ResourceManagementProps;
  isActive: boolean;
  instancesEditorShortcutsCallbacks: InstancesEditorShortcutsCallbacks;
  onOpenedEditorsChanged: () => void;
  onRestartInGameEditor: (reason: string) => void;
  onSwitchToInstancesEditor: () => void;
  showRestartInGameEditorAfterErrorButton: boolean;
  onEventsBasedObjectChildrenEdited: (
    eventsBasedObject: gdEventsBasedObject,
    options?: {
      editedObject?: gdObject | null;
      hasResourceChanged?: boolean;
    }
  ) => void;
  previewDebuggerServer: PreviewDebuggerServer | null | undefined;
};

export type SceneEditorsDisplayInterface = {
  getName: () => 'mosaic' | 'swipeableDrawer';
  forceUpdateInstancesList: () => void;
  forceUpdatePropertiesEditor: () => void;
  forceUpdateObjectsList: () => void;
  scrollObjectsListToObjectFolderOrObject: (
    objectFolderOrObjectWithContext: ObjectFolderOrObjectWithContext
  ) => void;
  forceUpdateObjectGroupsList: () => void;
  scrollObjectGroupsListToObjectGroup: (objectGroup: gdObjectGroup) => void;
  forceUpdateLayersList: () => void;
  openNewObjectDialog: () => void;
  toggleEditorView: (editorId: EditorId) => void;
  isEditorVisible: (editorId: EditorId) => boolean;
  ensureEditorVisible: (editorId: EditorId) => void;
  viewControls: {
    zoomBy: (factor: number) => void;
    setZoomFactor: (factor: number) => void;
    zoomToInitialPosition: () => void;
    zoomToFitContent: () => void;
    zoomToFitSelection: () => void;
    centerViewOnLastInstance: (
      arg0: Array<gdInitialInstance>,
      offset?: [number, number] | null
    ) => void;
    getLastCursorSceneCoordinates: () => [number, number] | null;
    getLastContextMenuSceneCoordinates: () => [number, number];
    getViewPosition: () => ViewPosition | null | undefined;
  };
  startSceneRendering: (start: boolean, reason: string) => void;
  instancesHandlers: {
    getContentAABB: () => Rectangle | null;
    getSelectionAABB: () => Rectangle;
    addInstances: (
      pos: [number, number],
      objectNames: Array<string>,
      layer: string,
      z?: number
    ) => Array<gdInitialInstance>;
    clearHighlightedInstance: () => void;
    cancelClickInterception: () => boolean;
    resetInstanceRenderersFor: (objectName: string) => void;
    forceRemountInstancesRenderers: () => void;
    addSerializedInstances: (arg0: {
      position: [number, number];
      copyReferential: [number, number];
      serializedInstances: Array<Record<string, unknown>>;
      addInstancesInTheForeground?: boolean;
      doesObjectExistInContext: (arg0: string) => boolean;
    }) => Array<gdInitialInstance>;
    snapSelection: (instances: gdInitialInstance[]) => void;
  };
};
