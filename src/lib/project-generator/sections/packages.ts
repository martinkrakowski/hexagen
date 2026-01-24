import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming, Folder } from '../types';
import { folder, json, basePkg, tsconfig, f } from '../utils/structure';
import { generatePrimaryContextSrc } from './core';

/**
 * Generates all packages for the `packages` directory.
 */
export const generatePackagesFolder = (config: ProjectConfig, n: Naming): Folder => {
  const primaryContext = generatePrimaryContextPackage(config, n);
  const shared = generateSharedPackage(n);

  const placeholderPackages: Folder[] = [];
  if (config.withLlm) {
    placeholderPackages.push(generatePlaceholderPackage('messaging', 'Handles cross-module communication.', n));
  }
  if (config.withBlockchain) {
    placeholderPackages.push(generatePlaceholderPackage('provenance', 'Handles blockchain interactions.', n));
  }

  return folder('packages', primaryContext, shared, ...placeholderPackages);
};

/**
 * Generates the primary feature module package.
 */
const generatePrimaryContextPackage = (config: ProjectConfig, n: Naming): Folder => {
  const primaryContextName = n.kebab(config.contextName);
  const deps: Record<string, string> = { [n.pkg('shared')]: 'workspace:*' };

  // Add adapter dependencies
  const { persistenceAdapter, messagingAdapter, telemetryProvider, llmProviders, blockchainNetworks } = config;
  const { persistenceAdapterMap, messagingAdapterMap, telemetryProviderMap, externalApiAdapterMap } = require('@/lib/adapters');
  
  Object.assign(deps, persistenceAdapterMap[persistenceAdapter]?.deps);
  Object.assign(deps, messagingAdapterMap[messagingAdapter]?.deps);
  Object.assign(deps, telemetryProviderMap[telemetryProvider]?.deps);
  
  (llmProviders || []).forEach(p => Object.assign(deps, externalApiAdapterMap[p]?.deps));
  (blockchainNetworks || []).forEach(p => Object.assign(deps, externalApiAdapterMap[p]?.deps));


  const devDeps: Record<string, string> = {};
  Object.assign(devDeps, persistenceAdapterMap[persistenceAdapter]?.devDeps);
  Object.assign(devDeps, messagingAdapterMap[messagingAdapter]?.devDeps);
  Object.assign(devDeps, telemetryProviderMap[telemetryProvider]?.devDeps);

  return folder(
    primaryContextName,
    generatePrimaryContextSrc(config, n),
    folder('tests', f('.gitkeep', '')),
    json('package.json', basePkg(n.pkg(primaryContextName), deps, devDeps)),
    json('tsconfig.json', tsconfig([{ path: '../shared' }]))
  );
};

/**
 * Generates the `shared` package.
 */
const generateSharedPackage = (n: Naming): Folder => {
  return folder(
    'shared',
    folder(
      'src',
      f('index.ts', `export * from './events';\nexport * from './types';\nexport * from './errors';\n`),
      folder('events', f('base.event.ts', 'export abstract class BaseEvent {}'), f('index.ts', `export * from './base.event';`)),
      folder('types', f('branded.types.ts', "export type Branded<T, B> = T & { __brand: B };\nexport type UserId = Branded<string, 'UserId'>;"), f('index.ts', `export * from './branded.types';`)),
      folder('errors', f('base.error.ts', 'export abstract class BaseError extends Error {}'), f('index.ts', `export * from './base.error';`))
    ),
    folder('tests', f('.gitkeep', '')),
    json('package.json', basePkg(n.pkg('shared'))),
    json('tsconfig.json', tsconfig())
  );
};

/**
 * Generates a placeholder package (e.g., for messaging or provenance).
 */
const generatePlaceholderPackage = (name: string, description: string, n: Naming): Folder => {
  return folder(
    n.kebab(name),
    folder('src', f('index.ts', `// ${description}\n`)),
    folder('tests', f('.gitkeep', '')),
    json('package.json', basePkg(n.pkg(name), { [n.pkg('shared')]: 'workspace:*' })),
    json('tsconfig.json', tsconfig([{ path: '../shared' }]))
  );
};
