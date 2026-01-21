import type { File, Folder, ProjectNode } from '../types';

/** Creates a File node. */
export const f = (name: string, content: string): File => ({ type: 'file', name, content });

/** Creates a Folder node. */
export const folder = (name: string, ...children: ProjectNode[]): Folder =>
  ({ type: 'folder', name, children: children.flat() });

/** Creates a File node with JSON content. */
export const json = (name: string, obj: object): File =>
  f(name, JSON.stringify(obj, null, 2) + '\n');

/**
 * Creates a base package.json object for a package within the monorepo.
 */
export const basePkg = (
  name: string,
  deps: Record<string, string> = {},
  devDeps: Record<string, string> = {},
  extraScripts: Record<string, string> = {}
): Record<string, any> => ({
  name,
  version: '0.1.0',
  private: true,
  main: 'dist/index.js',
  types: 'dist/index.d.ts',
  scripts: {
    build: 'tsc',
    lint: 'eslint .',
    test: 'jest',
    ...extraScripts,
  },
  dependencies: deps,
  devDependencies: {
    typescript: '^5.4.5',
    ...devDeps,
  },
});

/**
 * Creates a base tsconfig.json object for a package.
 * Can generate a standard or a build-specific version.
 */
export const tsconfig = (refs: { path: string }[] = []) => {
  // This config is self-contained and does not extend the root tsconfig.base.json.
  // This is crucial to avoid inheriting the root 'paths' aliases, which break
  // tsc builds by pointing to source files instead of compiled outputs.
  return {
    compilerOptions: {
      target: 'es2021',
      module: 'commonjs',
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true,
      // Build-specific options for project references to work
      outDir: './dist',
      composite: true,
      declaration: true,
    },
    include: ['src'],
    exclude: ['node_modules', 'dist', 'test', '**/*spec.ts', '**/*.test.ts'],
    // References to other packages in the monorepo, enabling incremental builds.
    ...(refs.length > 0 && { references: refs }),
  };
};


/**
 * Utility to create a file tree from a simple key-value template,
 * where keys are file paths.
 */
export const createTreeFromTemplate = (template: Record<string, string>): ProjectNode[] => {
  const root = folder('');
  Object.entries(template).forEach(([filePath, content]) => {
    const parts = filePath.split('/');
    let current: Folder = root;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      let next = current.children.find(
        c => c.type === 'folder' && c.name === part
      ) as Folder | undefined;

      if (!next) {
        next = folder(part);
        current.children.push(next);
      }
      current = next;
    }

    current.children.push(f(parts[parts.length - 1], content));
  });

  return root.children;
};
