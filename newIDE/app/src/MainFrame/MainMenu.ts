import { t } from '@lingui/macro';
import { type I18n as I18nType } from '@lingui/core';
import { type ElectronUpdateStatus } from './UpdaterTools';
import {
  type FileMetadata,
  type FileMetadataAndStorageProviderName,
} from '../ProjectsStorage';
import { type ShortcutMap } from '../KeyboardShortcuts/DefaultShortcuts';
import {
  type MenuDeclarativeItemTemplate,
  type MenuItemTemplate,
} from '../UI/Menu/Menu';
import { getElectronAccelerator } from '../KeyboardShortcuts';
import { isMacLike } from '../Utils/Platform';
import Window from '../Utils/Window';
import optionalRequire from '../Utils/OptionalRequire';
const electron = optionalRequire('electron');

const isDesktop = !!electron;

export type BuildMainMenuProps = {
  i18n: I18nType;
  project: gdProject | null | undefined;
  canSaveProjectAs: boolean;
  recentProjectFiles: Array<FileMetadataAndStorageProviderName>;
  shortcutMap: ShortcutMap;
  isApplicationTopLevelMenu: boolean;
  hideAskAi: boolean;
};

export type MainMenuCallbacks = {
  onChooseProject: () => void;
  onOpenRecentFile: (
    fileMetadataAndStorageProviderName: FileMetadataAndStorageProviderName
  ) => Promise<void>;
  onSaveProject: () => Promise<FileMetadata | null | undefined>;
  onSaveProjectAs: () => void;
  onShowVersionHistory: () => void;
  onCloseProject: () => Promise<boolean>;
  onCloseApp: () => void;
  onExportProject: () => void;
  onInviteCollaborators: () => void;
  onCreateProject: () => void;
  onOpenProjectManager: (open?: boolean) => void;
  onOpenHomePage: () => void;
  onOpenDebugger: () => void;
  onOpenGlobalSearch: () => void;
  onOpenAbout: (open?: boolean) => void;
  onOpenPreferences: (open?: boolean) => void;
  onOpenLanguage: (open?: boolean) => void;
  onOpenProfile: (open?: boolean) => void;
  onOpenAskAi: () => void;
  onSelectAll: () => void;
  setElectronUpdateStatus: (electronUpdateStatus: ElectronUpdateStatus) => void;
};

export type MainMenuExtraCallbacks = {
  onClosePreview?: ((windowId: number) => void) | null;
};

export type MainMenuEvent =
  | 'main-menu-open'
  | 'main-menu-open-recent'
  | 'main-menu-save'
  | 'main-menu-save-as'
  | 'main-menu-show-version-history'
  | 'main-menu-close'
  | 'main-menu-close-app'
  | 'main-menu-export'
  | 'main-menu-invite-collaborators'
  | 'main-menu-create-project'
  | 'main-menu-create-blank'
  | 'main-menu-open-project-manager'
  | 'main-menu-open-home-page'
  | 'main-menu-open-debugger'
  | 'main-menu-open-global-search'
  | 'main-menu-open-about'
  | 'main-menu-open-preferences'
  | 'main-menu-open-language'
  | 'main-menu-open-profile'
  | 'main-menu-open-ask-ai'
  | 'main-menu-select-all'
  | 'update-status';

const triggerMainMenuEvent = (
  mainMenuEvent: string,
  callbacks: MainMenuCallbacks,
  eventArgs?: FileMetadataAndStorageProviderName
): void => {
  switch (mainMenuEvent) {
    case 'main-menu-open':
      callbacks.onChooseProject();
      return;
    case 'main-menu-open-recent':
      if (eventArgs) callbacks.onOpenRecentFile(eventArgs);
      return;
    case 'main-menu-save':
      callbacks.onSaveProject();
      return;
    case 'main-menu-save-as':
      callbacks.onSaveProjectAs();
      return;
    case 'main-menu-show-version-history':
      callbacks.onShowVersionHistory();
      return;
    case 'main-menu-close':
      callbacks.onCloseProject();
      return;
    case 'main-menu-close-app':
      callbacks.onCloseApp();
      return;
    case 'main-menu-export':
      callbacks.onExportProject();
      return;
    case 'main-menu-invite-collaborators':
      callbacks.onInviteCollaborators();
      return;
    case 'main-menu-create-project':
      callbacks.onCreateProject();
      return;
    case 'main-menu-open-project-manager':
      callbacks.onOpenProjectManager();
      return;
    case 'main-menu-open-home-page':
      callbacks.onOpenHomePage();
      return;
    case 'main-menu-open-debugger':
      callbacks.onOpenDebugger();
      return;
    case 'main-menu-open-global-search':
      callbacks.onOpenGlobalSearch();
      return;
    case 'main-menu-open-about':
      callbacks.onOpenAbout();
      return;
    case 'main-menu-open-preferences':
      callbacks.onOpenPreferences();
      return;
    case 'main-menu-open-language':
      callbacks.onOpenLanguage();
      return;
    case 'main-menu-open-profile':
      callbacks.onOpenProfile();
      return;
    case 'main-menu-open-ask-ai':
      callbacks.onOpenAskAi();
      return;
    case 'main-menu-select-all':
      callbacks.onSelectAll();
      return;
    default:
      return;
  }
};

export const buildMainMenuDeclarativeTemplate = ({
  shortcutMap,
  i18n,
  recentProjectFiles,
  project,
  canSaveProjectAs,
  isApplicationTopLevelMenu,
  hideAskAi,
}: BuildMainMenuProps): Array<MenuDeclarativeItemTemplate> => {
  const fileTemplate: MenuDeclarativeItemTemplate = {
    label: i18n._(t`File`),
    submenu: [
      {
        label: i18n._(t`Create a game`),
        accelerator: getElectronAccelerator(
          shortcutMap['CREATE_NEW_PROJECT'] || ''
        ),
        onClickSendEvent: 'main-menu-create-project',
      },
      { type: 'separator' },
      {
        label: i18n._(t`Open...`),
        accelerator: getElectronAccelerator(shortcutMap['OPEN_PROJECT'] || ''),
        onClickSendEvent: 'main-menu-open',
      },
      {
        label: i18n._(t`Open Recent`),
        submenu:
          recentProjectFiles.length > 0
            ? recentProjectFiles.map((item) => ({
                label: item.fileMetadata.fileIdentifier,
                onClickSendEvent: 'main-menu-open-recent',
                eventArgs: item,
              }))
            : [
                {
                  label: i18n._(t`No recent project`),
                  enabled: false,
                },
              ],
      },
      { type: 'separator' },
      {
        label: i18n._(t`Save`),
        accelerator: getElectronAccelerator(shortcutMap['SAVE_PROJECT'] || ''),
        onClickSendEvent: 'main-menu-save',
        enabled: !!project,
      },
      {
        label: i18n._(t`Save as...`),
        accelerator: getElectronAccelerator(
          shortcutMap['SAVE_PROJECT_AS'] || ''
        ),
        onClickSendEvent: 'main-menu-save-as',
        enabled: canSaveProjectAs,
      },
      {
        label: i18n._(t`Show version history`),
        onClickSendEvent: 'main-menu-show-version-history',
        enabled: !!project,
      },
      { type: 'separator' },
      {
        label: i18n._(t`Invite collaborators`),
        accelerator: getElectronAccelerator(
          shortcutMap['INVITE_COLLABORATORS'] || ''
        ),
        onClickSendEvent: 'main-menu-invite-collaborators',
        enabled: !!project,
      },
      {
        label: i18n._(t`Export (web, iOS, Android)...`),
        accelerator: getElectronAccelerator(shortcutMap['EXPORT_GAME'] || ''),
        onClickSendEvent: 'main-menu-export',
        enabled: !!project,
      },
      { type: 'separator' },
      {
        label: i18n._(t`Close Project`),
        accelerator: getElectronAccelerator(shortcutMap['CLOSE_PROJECT'] || ''),
        onClickSendEvent: 'main-menu-close',
        enabled: !!project,
      },
      ...(!isMacLike() || !isApplicationTopLevelMenu
        ? [
            { type: 'separator' as const },
            {
              label: i18n._(t`Preferences`),
              onClickSendEvent: 'main-menu-open-preferences',
            },
          ]
        : []),
    ],
  };

  // The window is only useful on the desktop app. It will be skipped on the web-app.
  const editTemplate: {
    label: string;
    submenu: Array<MenuDeclarativeItemTemplate>;
  } = {
    label: i18n._(t`Edit`),
    submenu: [
      { label: i18n._(t`Undo`), role: 'undo' },
      { label: i18n._(t`Redo`), role: 'redo' },
      { type: 'separator' },
      { label: i18n._(t`Cut`), role: 'cut' },
      { label: i18n._(t`Copy`), role: 'copy' },
      { label: i18n._(t`Paste`), role: 'paste' },
      { label: i18n._(t`Paste and Match Style`), role: 'pasteandmatchstyle' },
      { label: i18n._(t`Delete`), role: 'delete' },
      {
        label: i18n._(t`Select All`),
        accelerator: 'CmdOrCtrl+A',
        onClickSendEvent: 'main-menu-select-all',
      },
    ],
  };

  const viewTemplate: MenuDeclarativeItemTemplate = {
    label: i18n._(t`View`),
    submenu: [
      {
        label: i18n._(t`Show Project Manager`),
        accelerator: getElectronAccelerator(
          shortcutMap['OPEN_PROJECT_MANAGER'] || ''
        ),
        onClickSendEvent: 'main-menu-open-project-manager',
        enabled: !!project,
      },
      {
        label: i18n._(t`Show Home`),
        onClickSendEvent: 'main-menu-open-home-page',
      },
      {
        label: i18n._(t`Open Debugger`),
        onClickSendEvent: 'main-menu-open-debugger',
        enabled: !!project,
      },
      {
        label: i18n._(t`Global search`),
        onClickSendEvent: 'main-menu-open-global-search',
        enabled: !!project,
        accelerator: getElectronAccelerator(
          shortcutMap['OPEN_GLOBAL_SEARCH'] || ''
        ),
      },
      // Some Electron specific menu items, not shown in the web-app.
      ...(!!electron
        ? [
            { type: 'separator' as const },
            {
              label: i18n._(t`Toggle Developer Tools`),
              role: 'toggledevtools' as const,
            },
            { type: 'separator' as const },
            {
              label: i18n._(t`Toggle Fullscreen`),
              role: 'togglefullscreen' as const,
            },
          ]
        : []),
    ],
  };

  // The window is only useful on the desktop app. It will be skipped on the web-app.
  const windowTemplate: {
    label: string;
    role: 'window';
    submenu: Array<MenuDeclarativeItemTemplate>;
  } = {
    label: i18n._(t`Window`),
    role: 'window',
    submenu: [{ label: i18n._(t`Minimize`), role: 'minimize' }],
  };

  // The help menu is mostly a collection of links.
  const helpTemplate: MenuDeclarativeItemTemplate = {
    label: i18n._(t`Help`),
    role: 'help',
    submenu: [
      ...(hideAskAi
        ? []
        : [
            {
              label: i18n._(t`Ask AI (AI agent and chatbot)`),
              onClickSendEvent: 'main-menu-open-ask-ai',
            },
          ]),
      {
        label: i18n._(t`GDevelop website`),
        onClickOpenLink: 'http://gdevelop.io',
      },
      { type: 'separator' },
      {
        label: i18n._(t`GDevelop games on gd.games`),
        onClickOpenLink: 'https://gd.games',
      },
      {
        label: i18n._(t`Community Forums`),
        onClickOpenLink: 'https://forum.gdevelop.io',
      },
      {
        label: i18n._(t`Community Discord Chat`),
        onClickOpenLink: 'https://discord.gg/gdevelop',
      },
      { type: 'separator' },
      {
        label: i18n._(t`YouTube channel (tutorials and more)`),
        onClickOpenLink: 'https://www.youtube.com/c/gdevelopapp',
      },
      {
        label: i18n._(t`TikTok`),
        onClickOpenLink: 'https://tiktok.com/@gdevelop',
      },
      {
        label: i18n._(t`Twitter`),
        onClickOpenLink: 'https://twitter.com/gdevelopapp',
      },
      {
        label: i18n._(t`Instagram`),
        onClickOpenLink: 'https://www.instagram.com/gdevelopapp',
      },
      {
        label: i18n._(t`Facebook`),
        onClickOpenLink: 'https://facebook.com/gdevelopapp',
      },
      {
        label: i18n._(t`Reddit`),
        onClickOpenLink: 'https://www.reddit.com/r/gdevelop',
      },
      {
        label: i18n._(t`GitHub repository`),
        onClickOpenLink: 'https://github.com/4ian/GDevelop',
      },
      { type: 'separator' },
      {
        label: i18n._(t`Buy GDevelop goodies and swag`),
        onClickOpenLink: 'https://goodies.gdevelop.io',
      },
      {
        label: i18n._(t`Contribute to GDevelop`),
        onClickOpenLink: 'https://gdevelop.io/page/contribute',
      },
      {
        label: i18n._(t`Create Extensions for GDevelop`),
        onClickOpenLink:
          'https://github.com/4ian/GDevelop/blob/master/newIDE/README-extensions.md',
      },
      { type: 'separator' },
      {
        label: i18n._(t`Help translate GDevelop`),
        onClickOpenLink: 'https://crowdin.com/project/gdevelop',
      },
      {
        label: i18n._(t`Report a wrong translation`),
        onClickOpenLink: 'https://github.com/4ian/GDevelop/issues/969',
      },
      ...(isMacLike() && isDesktop
        ? []
        : [
            { type: 'separator' as const },
            {
              label: i18n._(t`About GDevelop`),
              onClickSendEvent: 'main-menu-open-about',
            },
          ]),
    ],
  };

  // Structure of the menu. Some electron specific menus are not even shown
  // on the web-app, because they would not work and make sense at all.
  // View (with Global search, Debugger, etc.) is shown in top menu and in drawer when project is open.
  const template: Array<MenuDeclarativeItemTemplate> = [
    fileTemplate,
    ...(!!electron && isApplicationTopLevelMenu ? [editTemplate] : []),
    ...(!!electron && isApplicationTopLevelMenu
      ? [viewTemplate]
      : project
        ? [viewTemplate]
        : []),
    ...(!!electron && isApplicationTopLevelMenu ? [windowTemplate] : []),
    helpTemplate,
  ];

  // macOS has a menu with the name of the app.
  if (isMacLike() && isApplicationTopLevelMenu) {
    template.unshift({
      label: i18n._(t`GDevelop 5`),
      submenu: [
        {
          label: i18n._(t`About GDevelop`),
          onClickSendEvent: 'main-menu-open-about',
        },
        { type: 'separator' },
        {
          label: i18n._(t`My Profile`),
          onClickSendEvent: 'main-menu-open-profile',
        },
        {
          label: i18n._(t`Preferences`),
          onClickSendEvent: 'main-menu-open-preferences',
        },
        {
          label: i18n._(t`Language`),
          onClickSendEvent: 'main-menu-open-language',
        },
        { type: 'separator' },
        { role: 'services', submenu: [] },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideothers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    });

    // submenu is guaranteed to exist.
    editTemplate.submenu.push(
      { type: 'separator' },
      {
        label: i18n._(t`Speech`),
        submenu: [{ role: 'startspeaking' }, { role: 'stopspeaking' }],
      }
    );

    // submenu is guaranteed to exist.
    windowTemplate.submenu = [
      { role: 'minimize' },
      { role: 'zoom' },
      { type: 'separator' },
      { role: 'front' },
    ];
  }

  return template;
};

export const adaptFromDeclarativeTemplate = (
  menuDeclarativeTemplate: Array<MenuDeclarativeItemTemplate>,
  callbacks: MainMenuCallbacks
): Array<MenuItemTemplate> => {
  const adaptMenuDeclarativeItemTemplate = (
    menuTemplate: Array<MenuDeclarativeItemTemplate>
  ): Array<MenuItemTemplate> =>
    menuTemplate.map((menuItemTemplate: MenuDeclarativeItemTemplate) => {
      const {
        onClickSendEvent,
        onClickOpenLink,
        eventArgs,
        ...menuItemTemplateRest
      } = menuItemTemplate as MenuDeclarativeItemTemplate & {
        onClickSendEvent?: string;
        onClickOpenLink?: string;
        eventArgs?: FileMetadataAndStorageProviderName;
      };

      const hasOnClick = onClickSendEvent || onClickOpenLink;

      // we're putting both a click and a submenu, so not strictly following the schema.
      return {
        ...menuItemTemplateRest,
        click: hasOnClick
          ? function () {
              if (onClickSendEvent) {
                triggerMainMenuEvent(onClickSendEvent, callbacks, eventArgs);
              }

              if (onClickOpenLink) {
                Window.openExternalURL(onClickOpenLink);
              }
            }
          : undefined,
        submenu:
          'submenu' in menuItemTemplate && menuItemTemplate.submenu
            ? adaptMenuDeclarativeItemTemplate(menuItemTemplate.submenu)
            : undefined,
      } as MenuItemTemplate;
    });

  return adaptMenuDeclarativeItemTemplate(menuDeclarativeTemplate);
};
