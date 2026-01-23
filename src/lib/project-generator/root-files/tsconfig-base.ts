import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming } from '../types';
import { json } from '../utils/structure';

/**
 * Generates the tsconfig.base.json file with dynamic path aliases.
 */
export const generateTsConfigBase = (config: ProjectConfig, n: Naming) => {
  const { persistenceAdapter, messagingAdapter, telemetryProvider } = config;

  const persistencePkgName = `adapters-${n.kebab(persistenceAdapter)}`;
  const messagingPkgName = `adapters-${n.kebab(messagingAdapter)}`;
  const telemetryPkgName = `adapters-${n.kebab(telemetryProvider)}`;

  return json('tsconfig.base.json', {
    compilerOptions: {
      target: 'es2021',
      module: 'commonjs',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      baseUrl: '.',
      paths: {
        [n.corePkg()]: ['packages/core/src/index.ts'],
        [`${n.corePkg()}/application`]: ['packages/core/src/application/index.ts'],
        [`${n.corePkg()}/domain`]: ['packages/core/src/domain/index.ts'],
        [n.adapter(persistenceAdapter)]: [`packages/${persistencePkgName}/src/index.ts`],
        [n.adapter(messagingAdapter)]: [`packages/${messagingPkgName}/src/index.ts`],
        [n.adapter(telemetryProvider)]: [`packages/${telemetryPkgName}/src/index.ts`],
      },
      resolveJsonModule: true,
    },
    exclude: ['node_modules', 'dist'],
  });
};
