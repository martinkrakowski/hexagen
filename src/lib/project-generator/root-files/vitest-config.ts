import { f } from '../utils/structure';

export const generateVitestConfig = () => {
    const content = `import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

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
});
`;
    return f('vitest.config.ts', content);
};