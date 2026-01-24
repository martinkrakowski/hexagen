
import { json } from '../utils/structure';

/**
 * Generates the root package.json file for the monorepo.
 */
export const generateRootPackageJson = (rootName: string) => {
  return json('package.json', {
    name: rootName,
    private: true,
    workspaces: [
      "apps/*",
      "packages/*",
      "tools/*"
    ],
    scripts: {
      build: 'turbo build',
      dev: 'turbo dev',
      lint: 'turbo lint && yarn lint:arch',
      'lint:arch': 'yarn workspace arch-linter lint:arch',
      sync: 'yarn workspace arch-linter sync',
      test: 'turbo test',
      format: 'prettier --write "**/*.{ts,tsx,md}"',
    },
    devDependencies: {
      prettier: '^3.2.5',
      turbo: '^1.13.3',
      typescript: '^5.4.5',
      '@types/node': '^20.12.7',
      'eslint-config-turbo': '^1.13.3',
      eslint: '^8.57.0',
      'eslint-plugin-import': '^2.29.1',
      '@typescript-eslint/parser': '^7.8.0',
      '@typescript-eslint/eslint-plugin': '^7.8.0',
      vitest: '^2.0.0',
      '@vitest/coverage-v8': '^2.0.0',
      jsdom: '^24.0.0',
      vite: '^5.2.11',
      'vite-tsconfig-paths': '^4.3.2',
    },
    packageManager: 'yarn@1.22.22',
  });
};
