import type { ProjectConfig } from '@/components/project-wizard/config';
import { generateRootFiles } from './root-files';
import { generateAppsFolder } from './sections/apps';
import { generatePackagesFolder } from './sections/packages';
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
  if (!config.entities?.length) throw new Error('At least one entity is required.');
  if (!config.useCases?.length) throw new Error('At least one use case is required.');

  // 2. Create naming convention helpers.
  const n = createNaming(config);

  // 3. Generate each major section of the monorepo.
  const rootFiles = generateRootFiles(config, n);
  const apps = generateAppsFolder(config, n);
  const packages = generatePackagesFolder(config, n);
  const tools = generateToolsFolder(n);

  // 4. Assemble the final project structure.
  const project = folder(n.kebab(config.rootName), ...rootFiles, apps, packages, tools);

  return project;
};
