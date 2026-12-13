import { t } from '@lingui/macro';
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

export const addDefaultLightToLayer = (layer: gdLayer): void => {
  if (layer.getRenderingType() === '2d' || layer.isLightingLayer()) return;

  const settings = default3DLighting;
  const effects = layer.getEffects();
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
  directionalLight.setStringParameter('shadowQuality', 'medium');
  directionalLight.setDoubleParameter('minimumShadowBias', 0);
  directionalLight.setDoubleParameter('shadowNormalBias', 0);
  directionalLight.setStringParameter('shadowFilter', 'pcf');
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

export const addDefaultLightToAllLayers = (layout: gdLayout): void => {
  for (let layerIndex = 0; layerIndex < layout.getLayersCount(); layerIndex++) {
    const layer = layout.getLayerAt(layerIndex);
    addDefaultLightToLayer(layer);
  }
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
}: {
  creationSource: NewProjectCreationSource;
}): NewProjectSource => {
  const project: gdProject = gd.ProjectHelper.createNewGDJSProject();
  // Projects loaded from a file get these folders when they don't have any.
  project.addDefaultEventsFunctionsExtensionsFolders();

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
