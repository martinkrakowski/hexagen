import type { Naming, File, Folder, ProjectNode } from '../../types';
import { f, folder } from '../../utils/structure';
import type { ProjectConfig } from '@/components/project-wizard/config';

export const generateDomainPart = (config: ProjectConfig, n: Naming): Folder => {
  const { entities: entityNames, useCases, withDomainEvents } = config;

  const modelFiles: File[] = entityNames.map(name =>
    f(
      `${n.kebab(name)}.ts`,
      `export class ${n.pascal(name)} {\n  constructor(\n    public readonly id: string,\n    // TODO: Add entity properties\n  ) {}\n}\n`
    )
  );

  const domainEventsFolderChildren: ProjectNode[] = [];
  const domainEventsIndexExports: string[] = [];

  if (withDomainEvents) {
    useCases.forEach(useCase => {
      const eventName = `${n.pascal(useCase)}Event`;
      const eventFileName = `${n.kebab(useCase)}.event`;
      domainEventsFolderChildren.push(
        f(
          `${eventFileName}.ts`,
          `import { BaseEvent } from '${n.pkg('shared')}';\n\n// Event emitted when ${useCase} is completed\nexport class ${eventName} extends BaseEvent {\n  constructor(public readonly data: any) {\n    super();\n  }\n}\n`
        )
      );
      domainEventsIndexExports.push(`export * from './${eventFileName}';`);
    });
  }
  
  if (domainEventsIndexExports.length > 0) {
      domainEventsFolderChildren.unshift(f('index.ts', domainEventsIndexExports.join('\n') + '\n'));
  } else {
    domainEventsFolderChildren.push(f('index.ts', '// Export domain events here\n'), f('.gitkeep', ''));
  }

  const domainIndexExports = [
    `export * from './model';`,
    `export * from './events';`,
    `export * from './services';`
  ];

  return folder(
    'domain',
    f(
      'index.ts',
      domainIndexExports.join('\n')
    ),
    folder(
      'model',
      f('index.ts', entityNames.map(name => `export * from './${n.kebab(name)}';`).join('\n')),
      ...modelFiles
    ),
    folder('events', ...domainEventsFolderChildren),
    folder('services', f('index.ts', '// Export domain services here\n'), f('.gitkeep', ''))
  );
};
