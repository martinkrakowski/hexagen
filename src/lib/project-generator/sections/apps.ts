import type { ProjectConfig } from '@/components/project-wizard';
import { DRIVER_MAP } from '@/lib/drivers';
import type { Naming, Folder } from '../types';
import { folder, json, createTreeFromTemplate } from '../utils/structure';

/**
 * Generates the `apps` folder, containing the API and UI drivers.
 */
export const generateAppsFolder = (config: ProjectConfig, n: Naming): Folder => {
  const { apiFramework, uiFramework, persistenceAdapter, messagingAdapter, telemetryProvider } = config;

  const apiDriver = DRIVER_MAP[apiFramework];
  const uiDriver = DRIVER_MAP[uiFramework];

  const api = folder(
    'api',
    ...createTreeFromTemplate(apiDriver.templates(config)),
    json('package.json', {
      name: 'api',
      version: '0.1.0',
      private: true,
      scripts: apiDriver.scripts,
      dependencies: {
        ...apiDriver.dependencies,
        [n.corePkg()]: 'workspace:*',
        [n.adapter(persistenceAdapter)]: 'workspace:*',
        [n.adapter(messagingAdapter)]: 'workspace:*',
        [n.adapter(telemetryProvider)]: 'workspace:*',
      },
      devDependencies: apiDriver.devDependencies,
    })
  );

  const frontend = folder(
    'frontend',
    ...createTreeFromTemplate(uiDriver.templates(config)),
    json('package.json', {
      name: 'frontend',
      version: '0.1.0',
      private: true,
      scripts: uiDriver.scripts,
      dependencies: { ...uiDriver.dependencies, [n.corePkg()]: 'workspace:*' },
      devDependencies: uiDriver.devDependencies,
    })
  );

  return folder('apps', api, frontend);
};
