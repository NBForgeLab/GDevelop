import { type Exporter } from '../ShareDialog';
import { toAnyExportPipeline } from '../ExportPipeline';
import { browserOnlineCordovaExportPipeline } from './BrowserOnlineCordovaExport';
import { browserOnlineCordovaIosExportPipeline } from './BrowserOnlineCordovaIosExport';
import { browserOnlineElectronExportPipeline } from './BrowserOnlineElectronExport';
import { browserOnlineWebExportPipeline } from './BrowserOnlineWebExport';
import { browserHTML5ExportPipeline } from './BrowserHTML5Export';
import { browserCordovaExportPipeline } from './BrowserCordovaExport';
import { browserElectronExportPipeline } from './BrowserElectronExport';
import { browserFacebookInstantGamesExportPipeline } from './BrowserFacebookInstantGamesExport';
import { cordovaExporter } from '../GenericExporters/CordovaExport';
import { onlineWebExporter } from '../GenericExporters/OnlineWebExport';
import { html5Exporter } from '../GenericExporters/HTML5Export';
import { facebookInstantGamesExporter } from '../GenericExporters/FacebookInstantGamesExport';
import { onlineCordovaExporter } from '../GenericExporters/OnlineCordovaExport';
import { onlineCordovaIosExporter } from '../GenericExporters/OnlineCordovaIosExport';
import { onlineElectronExporter } from '../GenericExporters/OnlineElectronExport';
import { electronExporter } from '../GenericExporters/ElectronExport';

export const browserOnlineWebExporter: Exporter = {
  ...onlineWebExporter,
  key: 'onlinewebexport',
  exportPipeline: toAnyExportPipeline(browserOnlineWebExportPipeline),
};

export const browserAutomatedExporters: Array<Exporter> = [
  {
    ...html5Exporter,
    key: 'webexport',
    exportPipeline: toAnyExportPipeline(browserHTML5ExportPipeline),
  },
  {
    ...onlineCordovaExporter,
    key: 'onlinecordovaexport',
    exportPipeline: toAnyExportPipeline(browserOnlineCordovaExportPipeline),
  },
  {
    ...onlineCordovaIosExporter,
    key: 'onlinecordovaiosexport',
    exportPipeline: toAnyExportPipeline(browserOnlineCordovaIosExportPipeline),
  },
  {
    ...onlineElectronExporter,
    key: 'onlineelectronexport',
    exportPipeline: toAnyExportPipeline(browserOnlineElectronExportPipeline),
  },
  {
    ...facebookInstantGamesExporter,
    key: 'facebookinstantgamesexport',
    exportPipeline: toAnyExportPipeline(
      browserFacebookInstantGamesExportPipeline
    ),
  },
];

export const browserManualExporters: Array<Exporter> = [
  {
    ...html5Exporter,
    key: 'webexport',
    exportPipeline: toAnyExportPipeline(browserHTML5ExportPipeline),
  },
  {
    ...cordovaExporter,
    key: 'cordovaexport',
    exportPipeline: toAnyExportPipeline(browserCordovaExportPipeline),
  },
  {
    ...electronExporter,
    key: 'electronexport',
    exportPipeline: toAnyExportPipeline(browserElectronExportPipeline),
  },
];
