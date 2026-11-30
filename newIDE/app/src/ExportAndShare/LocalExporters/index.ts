import { type Exporter } from '../ShareDialog';
import { toAnyExportPipeline } from '../ExportPipeline';
import { localCordovaExportPipeline } from './LocalCordovaExport';
import { localElectronExportPipeline } from './LocalElectronExport';
import { localHTML5ExportPipeline } from './LocalHTML5Export';
import { localFacebookInstantGamesExportPipeline } from './LocalFacebookInstantGamesExport';
import { localOnlineCordovaExportPipeline } from './LocalOnlineCordovaExport';
import { localOnlineCordovaIosExportPipeline } from './LocalOnlineCordovaIosExport';
import { localOnlineElectronExportPipeline } from './LocalOnlineElectronExport';
import { localOnlineWebExportPipeline } from './LocalOnlineWebExport';
import { cordovaExporter } from '../GenericExporters/CordovaExport';
import { onlineWebExporter } from '../GenericExporters/OnlineWebExport';
import { html5Exporter } from '../GenericExporters/HTML5Export';
import { facebookInstantGamesExporter } from '../GenericExporters/FacebookInstantGamesExport';
import { onlineCordovaExporter } from '../GenericExporters/OnlineCordovaExport';
import { onlineCordovaIosExporter } from '../GenericExporters/OnlineCordovaIosExport';
import { onlineElectronExporter } from '../GenericExporters/OnlineElectronExport';
import { electronExporter } from '../GenericExporters/ElectronExport';

export const localOnlineWebExporter: Exporter = {
  ...onlineWebExporter,
  key: 'onlinewebexport',
  exportPipeline: toAnyExportPipeline(localOnlineWebExportPipeline),
};

export const localAutomatedExporters: Array<Exporter> = [
  {
    ...html5Exporter,
    key: 'webexport',
    exportPipeline: toAnyExportPipeline(localHTML5ExportPipeline),
  },
  {
    ...onlineCordovaExporter,
    key: 'onlinecordovaexport',
    exportPipeline: toAnyExportPipeline(localOnlineCordovaExportPipeline),
  },
  {
    ...onlineCordovaIosExporter,
    key: 'onlinecordovaiosexport',
    exportPipeline: toAnyExportPipeline(localOnlineCordovaIosExportPipeline),
  },
  {
    ...onlineElectronExporter,
    key: 'onlineelectronexport',
    exportPipeline: toAnyExportPipeline(localOnlineElectronExportPipeline),
  },
  {
    ...facebookInstantGamesExporter,
    key: 'facebookinstantgamesexport',
    exportPipeline: toAnyExportPipeline(
      localFacebookInstantGamesExportPipeline
    ),
  },
];

export const localManualExporters: Array<Exporter> = [
  {
    ...html5Exporter,
    key: 'webexport',
    exportPipeline: toAnyExportPipeline(localHTML5ExportPipeline),
  },
  {
    ...cordovaExporter,
    key: 'cordovaexport',
    exportPipeline: toAnyExportPipeline(localCordovaExportPipeline),
  },
  {
    ...electronExporter,
    key: 'electronexport',
    exportPipeline: toAnyExportPipeline(localElectronExportPipeline),
  },
];
