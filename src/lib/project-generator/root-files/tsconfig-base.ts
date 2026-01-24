import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming } from '../types';
import { json } from '../utils/structure';

/**
 * Generates the tsconfig.base.json file with dynamic path aliases for the modular monolith.
 */
export const generateTsConfigBase = (config: ProjectConfig, n: Naming) => {
  const primaryContextName = n.kebab(config.contextName);

  const paths: Record<string, string[]> = {
    [n.pkg('resources')]: [`packages/resources/src/index.ts`],
    [`${n.pkg('resources')}/*`]: [`packages/resources/src/*`],
    [n.pkg(primaryContextName)]: [`packages/${primaryContextName}/src/index.ts`],
    [`${n.pkg(primaryContextName)}/*`]: [`packages/${primaryContextName}/src/*`],
  };

  if (config.withBlockchain) {
    paths[n.pkg('provenance')] = ['packages/provenance/src/index.ts'];
  }
  if (config.withLlm) {
    paths[n.pkg('messaging')] = ['packages/messaging/src/index.ts'];
  }

  return json('tsconfig.base.json', {
    compilerOptions: {
      target: 'es2021',
      module: 'commonjs',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      baseUrl: '.',
      paths,
      resolveJsonModule: true,
    },
    exclude: ['node_modules', 'dist'],
  });
};
