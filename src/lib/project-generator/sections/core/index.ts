import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming, Folder } from '../../types';
import { f, folder } from '../../utils/structure';
import { generateDomainPart } from './domain';
import { generateApplicationPart } from './application';
import { generateInfrastructurePart } from './infrastructure';

/**
 * Generates the `src` folder structure for the primary context package.
 * This is the heart of a hexagonal module.
 */
export const generatePrimaryContextSrc = (config: ProjectConfig, n: Naming): Folder => {
  const { entities, useCases, externalApiPorts } = config;

  return folder(
    'src',
    f('index.ts', `export * from './domain';\nexport * from './application';\nexport * from './infrastructure';\n`),
    generateDomainPart(entities, n),
    generateApplicationPart({ entities, useCases, externalApis: externalApiPorts || [] }, n),
    generateInfrastructurePart(config, n)
  );
};
