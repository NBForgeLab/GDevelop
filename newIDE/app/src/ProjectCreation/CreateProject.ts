import { ensureShadowSettings } from '../EffectsList/EnvironmentEffects';
import { t } from '@lingui/macro';
import type { ShowYesNoCancelDialogOptions } from '../UI/Alert/AlertContext';
import { type StorageProvider, type FileMetadata } from '../ProjectsStorage';
import { getExample } from '../Utils/GDevelopServices/Example';
import UrlStorageProvider from '../ProjectsStorage/UrlStorageProvider';
import { showErrorBox } from '../UI/Messages/MessageBox';
import {
  type ExampleProjectSetup,
  type NewProjectCreationSource,
} from './NewProjectSetupDialog';
import { retryIfFailed } from '../Utils/RetryIfFailed';
import { hexNumberToRGBString } from '../Utils/ColorTransformer';
import { default3DLighting } from './Default3DLighting';
import { unserializeFromJSObject } from '../Utils/Serializer';
import { prepareInstancesEditorSettings } from '../InstancesEditor/InstancesEditorSettings';

const gd: libGDevelop = global.gd;

// Metadata for the `new_game_creation` analytics event. The event itself is sent
// later (from `useCreateProject`), once the project has its final UUID assigned.
export type NewProjectAnalyticsMetadata = {
  exampleUrl: string;
  exampleSlug: string;
  exampleCompositeSlug: string;
  creationSource: NewProjectCreationSource;
};

export type NewProjectSource = {
  project: gdProject | null | undefined;
  storageProvider: StorageProvider | null | undefined;
  fileMetadata: FileMetadata | null | undefined;
  templateSlug?: string | null;
  analyticsMetadata: NewProjectAnalyticsMetadata;
};

const getNewProjectSourceFromUrl = (
  projectUrl: string,
  analyticsMetadata: NewProjectAnalyticsMetadata
): NewProjectSource => {
  return {
    project: null,
    storageProvider: UrlStorageProvider,
    fileMetadata: {
      fileIdentifier: projectUrl,
    },
    analyticsMetadata,
  };
};

export type SceneLayerKind = '2d' | '3d';

export const chooseSceneKind = async (
  ask: (options: ShowYesNoCancelDialogOptions) => Promise<number>
): Promise<SceneLayerKind | null> => {
  const choice = await ask({
    title: t`Create a scene`,
    message: t`Choose the base layer. You can add separate 2D and 3D layers later.`,
    yesButtonLabel: t`2D scene`,
    noButtonLabel: t`3D scene`,
    cancelButtonLabel: t`Cancel`,
  });
  return choice === 0 ? '2d' : choice === 1 ? '3d' : null;
};

const validateSceneLayerKind = (
  sceneName: string,
  layerName: string,
  kind: SceneLayerKind
): void => {
  if (kind !== '2d' && kind !== '3d')
    throw new Error(
      `Invalid rendering type "${kind}" for layer "${layerName}" in scene "${sceneName}".`
    );
};

const initializeSceneLayer = (
  project: gdProject,
  scene: gdLayout,
  layer: gdLayer,
  kind: SceneLayerKind
): void => {
  layer.setRenderingType(kind);
  if (kind !== '3d') return;

  const createdCamera = scene.ensureSceneCamera(
    project.getGameResolutionWidth(),
    project.getGameResolutionHeight()
  );
  // Shared environments belong to all linked scenes, even when empty.
  if (!createdCamera || scene.getEnvironmentId()) return;
  const environment = scene.getEnvironmentEffects();
  if (environment.getEffectsCount() === 0)
    addDefaultEnvironmentEffects(environment);
};

export const createBlankScene = (
  project: gdProject,
  name: string,
  position: number,
  kind: SceneLayerKind
): gdLayout => {
  validateSceneLayerKind(name, '', kind);
  const scene = project.insertNewLayout(name, position);
  initializeSceneLayer(project, scene, scene.getLayerAt(0), kind);
  const settings = prepareInstancesEditorSettings(
    {
      editorMode: kind === '3d' ? '3d-editor' : '2d-editor',
      gameEditorMode: kind === '3d' ? 'embedded-game' : 'instances-editor',
    },
    Math.max(project.getGameResolutionWidth(), project.getGameResolutionHeight())
  );
  unserializeFromJSObject(scene.getAssociatedEditorSettings(), settings);
  scene.updateBehaviorsSharedData(project);
  return scene;
};

export const insertSceneLayer = (
  project: gdProject,
  scene: gdLayout,
  name: string,
  position: number,
  kind: SceneLayerKind
): gdLayer => {
  validateSceneLayerKind(scene.getName(), name, kind);
  if (scene.hasLayerNamed(name))
    throw new Error(
      `Layer "${name}" already exists in scene "${scene.getName()}".`
    );
  scene.insertNewLayer(name, position);
  const layer = scene.getLayer(name);
  initializeSceneLayer(project, scene, layer, kind);
  return layer;
};

const addDefaultEnvironmentEffects = (effects: gdEffectsContainer): void => {
  const settings = default3DLighting;
  const directionalLight = effects.insertNewEffect('3D Sun Light', 0);
  directionalLight.setEffectType('Scene3D::DirectionalLight');
  directionalLight.setStringParameter(
    'color',
    hexNumberToRGBString(settings.sunColor)
  );
  directionalLight.setDoubleParameter('intensity', settings.sunIntensity);
  directionalLight.setStringParameter('top', 'Z+');
  directionalLight.setDoubleParameter('elevation', settings.elevation);
  directionalLight.setDoubleParameter('rotation', settings.rotation);
  directionalLight.setBooleanParameter('isCastingShadow', true);
  ensureShadowSettings(effects);
  directionalLight.setStringParameter('shadowBiasMode', 'automatic');
  directionalLight.setDoubleParameter('minimumShadowBias', 0);
  directionalLight.setDoubleParameter('shadowNormalBias', 0);
  directionalLight.setDoubleParameter('shadowCascades', 3);
  directionalLight.setDoubleParameter('shadowLambda', 0.5);
  directionalLight.setStringParameter(
    'shadowRenderingMode',
    'fittedToCameraView'
  );
  directionalLight.setDoubleParameter('shadowDistance', 2000);

  const ambientLight = effects.insertNewEffect(
    '3D Ambient Hemisphere Light',
    0
  );
  ambientLight.setEffectType('Scene3D::HemisphereLight');
  ambientLight.setStringParameter(
    'skyColor',
    hexNumberToRGBString(settings.skyColor)
  );
  ambientLight.setStringParameter(
    'groundColor',
    hexNumberToRGBString(settings.groundColor)
  );
  ambientLight.setDoubleParameter('intensity', settings.hemisphereIntensity);
  ambientLight.setStringParameter('top', 'Z+');
  ambientLight.setDoubleParameter('elevation', settings.elevation);
  ambientLight.setDoubleParameter('rotation', settings.rotation);

  const toneMapping = effects.insertNewEffect('3D Tone Mapping', 2);
  toneMapping.setEffectType('Scene3D::ToneMapping');
  toneMapping.setStringParameter('mode', settings.toneMapping.toUpperCase());
  toneMapping.setDoubleParameter('exposure', settings.exposure);
};

export const canChangeLayerKind = (
  project: gdProject,
  scene: gdLayout,
  layer: gdLayer
): boolean => {
  if (layer.isLightingLayer() || layer.getEffects().getEffectsCount()) return false;
  const finder = new gd.HighestZOrderFinder();
  try {
    finder.restrictSearchToLayer(layer.getName());
    scene.getInitialInstances().iterateOverInstances(finder);
    if (finder.getInstancesCount()) return false;
    for (let i = 0; i < project.getExternalLayoutsCount(); ++i) {
      const external = project.getExternalLayoutAt(i);
      if (external.getAssociatedLayout() !== scene.getName()) continue;
      external.getInitialInstances().iterateOverInstances(finder);
      if (finder.getInstancesCount()) return false;
    }
    return true;
  } finally {
    finder.delete();
  }
};

export const changeSceneLayerKind = (
  project: gdProject,
  scene: gdLayout,
  layer: gdLayer,
  kind: SceneLayerKind
): boolean => {
  validateSceneLayerKind(scene.getName(), layer.getName(), kind);
  if (layer.getRenderingType() === kind) return true;
  if (!canChangeLayerKind(project, scene, layer)) return false;
  initializeSceneLayer(project, scene, layer, kind);
  return true;
};

const getCompositeSlug = (
  creationSource: NewProjectCreationSource,
  exampleShortHeaderSlug: string
) => {
  if (creationSource === 'ai-agent-request')
    return `ai-${exampleShortHeaderSlug}`;
  if (creationSource === 'mcp') return `mcp-${exampleShortHeaderSlug}`;
  if (creationSource === 'course-chapter')
    return `course-${exampleShortHeaderSlug}`;
  if (creationSource === 'in-app-tutorial')
    return `in-app-tutorial-${exampleShortHeaderSlug}`;
  return exampleShortHeaderSlug; // 'default'.
};

export const createNewEmptyProject = ({
  creationSource,
  sceneName,
  sceneKind,
  resolution,
}: {
  creationSource: NewProjectCreationSource;
  sceneName: string;
  sceneKind: SceneLayerKind;
  resolution?: { width: number; height: number };
}): NewProjectSource => {
  const project: gdProject = gd.ProjectHelper.createNewGDJSProject();
  if (resolution) project.setGameResolutionSize(resolution.width, resolution.height);
  // Projects loaded from a file get these folders when they don't have any.
  project.addDefaultEventsFunctionsExtensionsFolders();
  createBlankScene(project, sceneName, 0, sceneKind);

  const exampleSlug = 'empty-project';

  return {
    project,
    storageProvider: null,
    fileMetadata: null,
    analyticsMetadata: {
      exampleUrl: '',
      exampleSlug,
      creationSource,
      exampleCompositeSlug: getCompositeSlug(creationSource, exampleSlug),
    },
  };
};

export const createNewProjectFromTutorialTemplate = (
  tutorialTemplateUrl: string,
  tutorialId: string
): NewProjectSource => {
  const newProjectSource = getNewProjectSourceFromUrl(tutorialTemplateUrl, {
    exampleUrl: tutorialTemplateUrl,
    exampleSlug: tutorialId,
    creationSource: 'in-app-tutorial',
    exampleCompositeSlug: getCompositeSlug('in-app-tutorial', tutorialId),
  });
  newProjectSource.templateSlug = tutorialId;
  return newProjectSource;
};

export const createNewProjectFromCourseChapterTemplate = (
  templateUrl: string,
  courseChapterId: string
): NewProjectSource => {
  const newProjectSource = getNewProjectSourceFromUrl(templateUrl, {
    exampleUrl: templateUrl,
    exampleSlug: courseChapterId,
    creationSource: 'course-chapter',
    exampleCompositeSlug: getCompositeSlug('course-chapter', courseChapterId),
  });
  newProjectSource.templateSlug = courseChapterId;
  return newProjectSource;
};

export const createNewProjectFromPrivateGameTemplate = (
  privateGameTemplateUrl: string,
  privateGameTemplateTag: string
): NewProjectSource => {
  const newProjectSource = getNewProjectSourceFromUrl(privateGameTemplateUrl, {
    exampleUrl: privateGameTemplateUrl,
    exampleSlug: privateGameTemplateTag,
    creationSource: 'default',
    exampleCompositeSlug: getCompositeSlug('default', privateGameTemplateTag),
  });
  newProjectSource.templateSlug = privateGameTemplateTag;
  return newProjectSource;
};

export const createNewProjectFromExampleShortHeader = async ({
  i18n,
  exampleShortHeader,
  newProjectSetup,
}: ExampleProjectSetup): Promise<NewProjectSource | null | undefined> => {
  try {
    const example = await retryIfFailed({ times: 3 }, () =>
      getExample(exampleShortHeader)
    );
    const creationSource = newProjectSetup.creationSource;

    const newProjectSource = getNewProjectSourceFromUrl(
      newProjectSetup.projectFileUrl || example.projectFileUrl,
      {
        exampleUrl: example.projectFileUrl,
        exampleSlug: exampleShortHeader.slug,
        exampleCompositeSlug: getCompositeSlug(
          creationSource,
          exampleShortHeader.slug
        ),
        creationSource,
      }
    );
    newProjectSource.templateSlug = exampleShortHeader.slug;
    return newProjectSource;
  } catch (error) {
    showErrorBox({
      message:
        i18n._(t`Unable to fetch the example.`) +
        ' ' +
        i18n._(t`Verify your internet connection or try again later.`),
      rawError: error as Error,
      errorId: 'local-example-load-error',
    });
    return;
  }
};
