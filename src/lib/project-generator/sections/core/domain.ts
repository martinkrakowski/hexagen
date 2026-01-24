import type { Naming, File, Folder } from '../../types';
import { f, folder } from '../../utils/structure';

export const generateDomainPart = (entityNames: string[], n: Naming): Folder => {
  const modelFiles: File[] = entityNames.map(name =>
    f(
      `${n.kebab(name)}.ts`,
      `export class ${n.pascal(name)} {\n  constructor(\n    public readonly id: string,\n    // TODO: Add entity properties\n  ) {}\n}\n`
    )
  );

  return folder(
    'domain',
    f(
      'index.ts',
      `export * from './model';
export * from './events';
export * from './services';
`
    ),
    folder(
      'model',
      f('index.ts', entityNames.map(name => `export * from './${n.kebab(name)}';`).join('\n')),
      ...modelFiles
    ),
    folder('events', f('index.ts', '// Export domain events here\n'), f('.gitkeep', '')),
    folder('services', f('index.ts', '// Export domain services here\n'), f('.gitkeep', ''))
  );
};
