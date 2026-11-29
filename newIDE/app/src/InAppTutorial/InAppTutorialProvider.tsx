import * as React from 'react';
import InAppTutorialContext from './InAppTutorialContext';
import { setCurrentlyRunningInAppTutorial } from '../Utils/Analytics/EventSender';
import {
  fetchInAppTutorial,
  fetchInAppTutorialShortHeaders,
  type InAppTutorialShortHeader,
  type InAppTutorial,
} from '../Utils/GDevelopServices/InAppTutorial';
import { IN_APP_TUTORIALS_FETCH_TIMEOUT } from '../Utils/GlobalFetchTimeouts';
import optionalRequire from '../Utils/OptionalRequire';
import Window from '../Utils/Window';
import { openFilePicker, readJSONFile } from '../Utils/FileSystem';
import { checkInAppTutorialFileJsonSchema } from './SchemaChecker';
import { isPlainRecord } from '../Utils/SafeExtractor';
const electron = optionalRequire('electron');

type Props = {
  children: React.ReactNode;
};

const InAppTutorialProvider = (props: Props): React.ReactNode => {
  const [tutorial, setTutorial] = React.useState<InAppTutorial | null>(null);
  const [fetchingError, setFetchingError] = React.useState<string | null>(null);
  const [startStepIndex, setStartStepIndex] = React.useState<number>(0);
  const [startProjectData, setStartProjectData] = React.useState<{
    [key: string]: string;
  }>({});
  const [inAppTutorialShortHeaders, setInAppTutorialShortHeaders] =
    React.useState<Array<InAppTutorialShortHeader> | null | undefined>(null);

  const getInAppTutorialShortHeader = React.useCallback(
    (tutorialId: string) => {
      if (!inAppTutorialShortHeaders) return null;
      const inAppTutorialShortHeader = inAppTutorialShortHeaders.find(
        (shortHeader) => shortHeader.id === tutorialId
      );
      return inAppTutorialShortHeader;
    },
    [inAppTutorialShortHeaders]
  );

  const startTutorial = React.useCallback(
    async ({
      tutorialId,
      initialStepIndex,
      initialProjectData,
      inAppTutorial,
    }: {
      tutorialId: string;
      initialStepIndex: number;
      initialProjectData: {
        [key: string]: string;
      };
      inAppTutorial?: InAppTutorial;
    }) => {
      let inAppTutorialToLoad = inAppTutorial;
      if (!inAppTutorialToLoad) {
        if (!inAppTutorialShortHeaders) return;

        const inAppTutorialShortHeader =
          getInAppTutorialShortHeader(tutorialId);

        if (!inAppTutorialShortHeader) return;

        inAppTutorialToLoad = await fetchInAppTutorial(
          inAppTutorialShortHeader
        );
        // The shouldRestrictUI information is only available in the short header, so we copy it here.
        inAppTutorialToLoad.shouldRestrictUI =
          inAppTutorialShortHeader.shouldRestrictUI;
      }
      setStartStepIndex(initialStepIndex);
      setStartProjectData(initialProjectData);
      setTutorial(inAppTutorialToLoad);
      setCurrentlyRunningInAppTutorial(tutorialId);
    },
    [getInAppTutorialShortHeader, inAppTutorialShortHeaders]
  );

  const endTutorial = React.useCallback(() => {
    setTutorial(null);
    setCurrentlyRunningInAppTutorial(null);
  }, []);

  const loadInAppTutorials = React.useCallback(async () => {
    setFetchingError(null);
    try {
      const fetchedInAppTutorialShortHeaders =
        await fetchInAppTutorialShortHeaders();
      setInAppTutorialShortHeaders(fetchedInAppTutorialShortHeaders);
    } catch (error) {
      console.error('An error occurred when fetching in app tutorials:', error);
      setFetchingError('fetching-error');
    }
  }, []);

  const onLoadInAppTutorialFromLocalFile = React.useCallback(async () => {
    if (!electron) {
      Window.showMessageBox(
        'This option is available on the desktop app only.'
      );
      return;
    }
    const filePath = await openFilePicker({
      title: 'Open a guided lesson',
      properties: ['openFile'],
      message: 'Choose a guided lesson (.json file)',
      filters: [{ name: 'GDevelop 5 in-app tutorial', extensions: ['json'] }],
    });
    if (!filePath) return;
    const parsedTutorial = await readJSONFile(filePath);
    const errors = checkInAppTutorialFileJsonSchema(parsedTutorial);
    if (errors.length || typeof parsedTutorial.id !== 'string') {
      console.error(
        "Guided lesson file doesn't respect the format. See errors:",
        errors
      );
      Window.showMessageBox(
        "Guided lesson file doesn't respect the format. Check developer console for details."
      );
      return;
    }
    const tutorialId = parsedTutorial.id;
    const initialTemplateUrl =
      typeof parsedTutorial.initialTemplateUrl === 'string'
        ? parsedTutorial.initialTemplateUrl
        : undefined;
    const rawInitialProjectData = isPlainRecord(
      parsedTutorial.initialProjectData
    )
      ? parsedTutorial.initialProjectData
      : null;
    const initialProjectData: { [key: string]: string } = {};
    if (rawInitialProjectData) {
      for (const [key, value] of Object.entries(rawInitialProjectData)) {
        if (typeof value === 'string') {
          initialProjectData[key] = value;
        }
      }
    }
    const inAppTutorial = parsedTutorial as InAppTutorial;
    if (initialTemplateUrl) {
      console.warn(
        'Starting tutorial from file. The tutorial has the field initialTemplateUrl set so make sure the project is already open in the editor.'
      );
    }
    startTutorial({
      tutorialId,
      initialProjectData,
      initialStepIndex: 0,
      inAppTutorial: {
        ...inAppTutorial,
        isMiniTutorial: true, // Force to true to avoid saving warning being triggered.
      },
    });
  }, [startTutorial]);

  // Preload the in-app tutorial short headers when the app loads.
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      console.info('Pre-fetching in-app tutorials...');
      loadInAppTutorials();
    }, IN_APP_TUTORIALS_FETCH_TIMEOUT);
    return () => clearTimeout(timeoutId);
  }, [loadInAppTutorials]);

  const value = React.useMemo(
    () => ({
      inAppTutorialShortHeaders,
      getInAppTutorialShortHeader,
      currentlyRunningInAppTutorial: tutorial,
      startTutorial,
      startProjectData,
      endTutorial,
      startStepIndex,
      inAppTutorialsFetchingError: fetchingError,
      fetchInAppTutorials: loadInAppTutorials,
      onLoadInAppTutorialFromLocalFile,
    }),
    [
      inAppTutorialShortHeaders,
      getInAppTutorialShortHeader,
      tutorial,
      startTutorial,
      startProjectData,
      endTutorial,
      startStepIndex,
      fetchingError,
      loadInAppTutorials,
      onLoadInAppTutorialFromLocalFile,
    ]
  );

  return (
    <InAppTutorialContext.Provider value={value}>
      {props.children}
    </InAppTutorialContext.Provider>
  );
};

export default InAppTutorialProvider;
