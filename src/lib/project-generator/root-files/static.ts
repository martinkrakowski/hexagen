import { f, folder, json } from '../utils/structure';

/**
 * Generates root-level files that are mostly static.
 */
export const generateStaticRootFiles = () => {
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
      json('tsconfig.json', { extends: './tsconfig.base.json' })
    ),
  ];
};
