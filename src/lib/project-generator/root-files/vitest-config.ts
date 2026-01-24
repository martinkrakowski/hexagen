import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming } from '../types';
import { f } from '../utils/structure';

export const generateVitestConfig = (config: ProjectConfig, n: Naming) => {
    const content = `import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';
import path from 'path';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: [
        '**/node_modules/**',
        '**/dist/**',
        '**/tests/**',
        '**/*.config.ts',
        '**/*.template.ts',
        '**/types.ts',
        '**/index.ts',
      ]
    },
  },
  resolve: {
    alias: {
      '${n.pkg('resources')}': path.resolve(__dirname, './packages/resources/src/index.ts'),
    }
  }
});
`;
    return f('vitest.config.ts', content);
};
