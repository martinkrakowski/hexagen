import type { ProjectConfig } from '@/components/project-wizard';
import type { Naming, ProjectNode } from '../types';
import { getReadmeContent } from '@/lib/templates/readme.template';
import { f } from '../utils/structure';
import { generateRootPackageJson } from './package';
import { generateTsConfigBase } from './tsconfig-base';
import { generateStaticRootFiles } from './static';

/**
 * Generates all files and folders for the root of the monorepo.
 */
export const generateRootFiles = (config: ProjectConfig, n: Naming): ProjectNode[] => {
  return [
    f('README.md', getReadmeContent(config.rootName, config.apiFramework, config.uiFramework)),
    generateRootPackageJson(config.rootName),
    generateTsConfigBase(config, n),
    ...generateStaticRootFiles(),
  ];
};
