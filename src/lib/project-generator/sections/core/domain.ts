
import type { Naming, File, Folder, ProjectNode } from '../../types';
import { f, folder } from '../../utils/structure';
import type { ProjectConfig } from '@/components/project-wizard/config';

/** Generates the content for a generic domain entity with a title. */
const generateEntityContent = (entityName: string, n: Naming): string => `
import { DomainValidationError } from '${n.pkg('resources')}';

export class ${n.pascal(entityName)} {
  private constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  /**
   * Factory method to create a new ${n.pascal(entityName)} instance.
   * Enforces validation and sets default values.
   */
  public static create(
    id: string,
    title: string,
  ): ${n.pascal(entityName)} {
    if (!title?.trim()) {
      throw new DomainValidationError('${n.pascal(entityName)} title cannot be empty.');
    }

    const now = new Date();
    return new ${n.pascal(entityName)}(
      id,
      title.trim(),
      now,
      now,
    );
  }

  // --- Behavior Methods (Immutable) ---

  public withTitle(newTitle: string): ${n.pascal(entityName)} {
    if (!newTitle?.trim()) {
      throw new DomainValidationError('${n.pascal(entityName)} title cannot be empty.');
    }
    return new ${n.pascal(entityName)}(
      this.id,
      newTitle.trim(),
      this.createdAt,
      new Date(), // new updated at
    );
  }
}
`;

/** Generates the content for a domain event. */
const generateEventContent = (entityName: string, useCaseName: string, n: Naming): string => `
import { BaseEvent } from '${n.pkg('resources')}';

type ${n.pascal(useCaseName)}EventPayload = {
  ${n.camel(entityName)}Id: string;
  title: string;
  timestamp: Date;
};

/**
 * Event emitted when a ${n.pascal(entityName)} is successfully created.
 */
export class ${n.pascal(useCaseName)}Event extends BaseEvent<${n.pascal(useCaseName)}EventPayload> {
  constructor(payload: ${n.pascal(useCaseName)}EventPayload) {
    super(payload);
  }
}
`;

export const generateDomainPart = (config: ProjectConfig, n: Naming): Folder => {
  const { entities: entityNames, useCases, withDomainEvents } = config;

  // --- Domain Model & Value Objects ---
  const modelFiles: ProjectNode[] = [];
  entityNames.forEach(name => {
    modelFiles.push(f(`${n.kebab(name)}.ts`, generateEntityContent(name, n)));
  });

  const modelFolder = folder(
    'model',
    f('index.ts', entityNames.map(name => `export * from './${n.kebab(name)}';`).join('\n')),
    ...modelFiles
  );
  
  const typesFolder = folder('types', f('index.ts', '// Define your value objects and custom types here\nexport {};\n'));

  // --- Domain Events ---
  const domainEventsFolderChildren: ProjectNode[] = [];
  const domainEventsIndexExports: string[] = [];

  if (withDomainEvents) {
    useCases.forEach(useCaseName => {
      // Only generate events for "Create" use cases for now
      if (useCaseName.startsWith('Create')) {
        const entityName = useCaseName.replace('Create', '');
        const eventFileName = `${n.kebab(useCaseName)}.event`;
        domainEventsFolderChildren.push(f(eventFileName + '.ts', generateEventContent(entityName, useCaseName, n)));
        domainEventsIndexExports.push(`export * from './${eventFileName}';`);
      }
    });
  }

  if (domainEventsIndexExports.length > 0) {
    domainEventsFolderChildren.unshift(f('index.ts', domainEventsIndexExports.join('\n') + '\n'));
  } else {
    domainEventsFolderChildren.push(f('index.ts', 'export {}; // No domain events configured\n'));
  }
  const eventsFolder = folder('events', ...domainEventsFolderChildren);

  // --- Assemble Domain Layer ---
  const domainIndexExports = [
    `export * from './model';`,
    `export * from './events';`,
    `export * from './services';`,
    `export * from './types';`
  ];

  return folder(
    'domain',
    f('index.ts', domainIndexExports.join('\n')),
    modelFolder,
    typesFolder,
    eventsFolder,
    folder('services', f('index.ts', 'export {}; // No domain services configured\n'))
  );
};
