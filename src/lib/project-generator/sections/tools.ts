import { archLinterScriptContent } from '@/lib/templates/arch-linter.template';
import { archLinterSyncScriptContent } from '@/lib/templates/arch-linter-sync.template';
import type { Naming, Folder } from '../types';
import { f, folder, json } from '../utils/structure';

/**
 * Generates the `tools` folder, containing the architectural linter
 * and sync scripts.
 */
export const generateToolsFolder = (n: Naming): Folder =>
  folder(
    'tools',
    folder(
      'arch-linter',
      folder(
        'src',
        f('index.ts', archLinterScriptContent(n.projectScope)),
        f('sync.ts', archLinterSyncScriptContent)
      ),
      json('package.json', {
        name: 'arch-linter',
        version: '0.1.0',
        private: true,
        scripts: {
          'lint:arch': 'ts-node src/index.ts',
          sync: 'ts-node src/sync.ts',
        },
        dependencies: {
          'js-yaml': '^4.1.0',
          'ts-morph': '^22.0.0',
          'ts-node': '^10.9.2',
          typescript: '^5.4.5',
          lodash: '^4.17.21',
        },
        devDependencies: {
          '@types/js-yaml': '^4.0.9',
          '@types/node': '^20.12.12',
          '@types/lodash': '^4.17.0',
        },
      }),
      json('tsconfig.json', {
        extends: '../../tsconfig.base.json',
        compilerOptions: { moduleResolution: 'node', noEmit: true },
        include: ['src'],
      })
    )
  );
