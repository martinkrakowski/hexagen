import type { ProjectConfig } from '@/components/project-wizard/config';
import { generateRootFiles } from './root-files';
import { generateAdapterPackages } from './sections/adapters';
import { generateAppsFolder } from './sections/apps';
import { generateCorePackage } from './sections/core';
import { generateToolsFolder } from './sections/tools';
import type { Folder } from './types';
import { createNaming } from './utils/naming';
import { folder } from './utils/structure';

/**
 * Main orchestrator for project generation.
 * Takes a project configuration and returns a complete file/folder structure.
 */
export const generateProjectData = (config: ProjectConfig): Folder => {
  // 1. Basic validation to ensure required fields are present.
  if (!config.rootName?.trim()) throw new Error('Project name (rootName) is required.');
  if (!config.workspaceScope?.trim()) throw new Error('Workspace scope is required.');
  if (!config.contextName?.trim()) throw new Error('Context name is required.');
  if (!config.entities?.trim()) throw new Error('At least one entity is required.');
  if (!config.useCases?.trim()) throw new Error('At least one use case is required.');

  // 2. Create naming convention helpers.
  const n = createNaming(config);

  // 3. Generate each major section of the monorepo.
  const rootFiles = generateRootFiles(config, n);
  const apps = generateAppsFolder(config, n);
  const packages = folder('packages', generateCorePackage(config, n), ...generateAdapterPackages(config, n));
  const tools = generateToolsFolder();

  // 4. Assemble the final project structure.
  const project = folder(config.rootName, ...rootFiles, apps, packages, tools);

  // 5. Apply a workaround for Yarn v1 compatibility.
  // It replaces the modern "workspace:*" protocol with a fixed version "0.1.0".
  // This is done on the stringified version to handle the "double stringification"
  // from the json() helper.
  const jsonStr = JSON.stringify(project);
  const correctedStr = jsonStr.replace(/workspace:\*/g, '0.1.0');

  return JSON.parse(correctedStr);
};
