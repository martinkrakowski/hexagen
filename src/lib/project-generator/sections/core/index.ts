import type { ProjectConfig } from '@/components/project-wizard';
import type { Naming, Folder } from '../../types';
import { f, folder, json, basePkg, tsconfig } from '../../utils/structure';
import { generateDomainPart } from './domain';
import { generateApplicationPart } from './application';

/**
 * Generates the entire `packages/core` folder structure.
 * This is the heart of the hexagonal architecture.
 */
export const generateCorePackage = (config: ProjectConfig, n: Naming): Folder => {
  const entityNames = config.entities.split(',').map(e => e.trim()).filter(Boolean);
  const useCaseNames = config.useCases.split(',').map(u => u.trim()).filter(Boolean);
  const externalApiNames = (config.externalApiPorts || '').split(',').map(p => p.trim()).filter(Boolean);

  const pkg = basePkg(n.corePkg());
  // Add the exports map. This is crucial for proper module resolution in a monorepo.
  // It tells consumers where to find the compiled code for subpath imports.
  pkg.exports = {
    '.': { require: './dist/index.js', types: './dist/index.d.ts' },
    './application': { require: './dist/application/index.js', types: './dist/application/index.d.ts' },
    './domain': { require: './dist/domain/index.js', types: './dist/domain/index.d.ts' },
  };

  return folder(
    'core',
    folder(
      'src',
      f('index.ts', `export * from './domain';\nexport * from './application';\n`),
      generateDomainPart(entityNames, n),
      generateApplicationPart({ entities: entityNames, useCases: useCaseNames, externalApis: externalApiNames }, n)
    ),
    json('package.json', pkg),
    json('tsconfig.json', tsconfig()),
    json('tsconfig.build.json', tsconfig(true))
  );
};
