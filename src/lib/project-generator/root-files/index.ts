import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming, ProjectNode } from '../types';
import { getModularMonolithReadmeContent } from '@/lib/templates/readme.template';
import { f } from '../utils/structure';
import { generateRootPackageJson } from './package';
import { generateTsConfigBase } from './tsconfig-base';
import { generateStaticRootFiles } from './static';
import { generateArchitectureYaml } from '../sections/architecture-yaml';
import { generateVitestConfig } from './vitest-config';

/**
 * Generates all files and folders for the root of the monorepo.
 */
export const generateRootFiles = (config: ProjectConfig, n: Naming): ProjectNode[] => {
  return [
    generateArchitectureYaml(config, n),
    f('README.md', getModularMonolithReadmeContent(config, n)),
    generateRootPackageJson(config.rootName),
    generateTsConfigBase(config, n),
    generateVitestConfig(config, n),
    ...generateStaticRootFiles(n),
  ];
};
