import type { Naming } from '../types';
import { f, folder, json } from '../utils/structure';

/**
 * Generates root-level files that are mostly static.
 */
export const generateStaticRootFiles = (n: Naming) => {
  const gitignoreContent = `# dependencies
/node_modules
/.pnp
.pnp.js
.yarn/install-state.gz

# build cache
.turbo

# build output
dist
.next

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env
.env*.local

# Prisma
.env
`;

  return [
    f('.gitignore', gitignoreContent),
    json('turbo.json', {
      $schema: 'https://turbo.build/schema.json',
      globalDependencies: ['**/.env.*'],
      pipeline: {
        build: { dependsOn: ['^build'], outputs: ['dist/**', '.next/**', '!.next/cache/**'] },
        lint: { dependsOn: ['^build'] },
        test: { dependsOn: ['^build'] },
        dev: { cache: false, persistent: true },
      },
    }),
    folder(
      'config',
      json('eslint-preset.json', { extends: ['next/core-web-vitals', 'turbo', 'prettier'] }),
      json('tsconfig.json', { extends: '../tsconfig.base.json' })
    ),
    folder('shared', f('event-schemas/.gitkeep', '')),
    f(
      '.eslintrc.json',
      JSON.stringify(
        {
          root: true,
          extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'turbo', 'prettier'],
          parser: '@typescript-eslint/parser',
          plugins: ['@typescript-eslint', 'import'],
          rules: {
            'no-console': 'warn',
            'no-restricted-imports': [
              'error',
              {
                patterns: [
                  {
                    group: [`${n.pkg('*')}/*`, `!${n.pkg('shared')}/*`],
                    message: 'Cross-package imports must be done via the barrel file. Only deep imports from `shared` are allowed.',
                  },
                ],
              },
            ],
          },
          ignorePatterns: ['dist', 'node_modules', '**/*.js'],
        },
        null,
        2
      )
    ),
  ];
};
