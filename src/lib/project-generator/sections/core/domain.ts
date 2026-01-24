
import type { Naming, File, Folder, ProjectNode } from '../../types';
import { f, folder } from '../../utils/structure';
import type { ProjectConfig } from '@/components/project-wizard/config';

/** Generates the content for a rich domain entity. */
const generateEntityContent = (entityName: string, n: Naming): string => `
import { ${n.pascal(entityName)}Status } from '../types/${n.kebab(entityName)}-status';
import { ${n.pascal(entityName)}Priority } from '../types/${n.kebab(entityName)}-priority';
import type { UserId } from '${n.pkg('shared')}';
import { DomainValidationError } from '${n.pkg('shared')}';

export class ${n.pascal(entityName)} {
  private constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string | null,
    public readonly status: ${n.pascal(entityName)}Status,
    public readonly priority: ${n.pascal(entityName)}Priority,
    public readonly dueDate: Date | null,
    public readonly assigneeId: UserId | null,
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
    description?: string,
    status: ${n.pascal(entityName)}Status = ${n.pascal(entityName)}Status.TODO,
    priority: ${n.pascal(entityName)}Priority = ${n.pascal(entityName)}Priority.MEDIUM,
    dueDate?: Date,
    assigneeId?: UserId,
  ): ${n.pascal(entityName)} {
    if (!title?.trim()) {
      throw new DomainValidationError('${n.pascal(entityName)} title cannot be empty.');
    }

    const now = new Date();
    return new ${n.pascal(entityName)}(
      id,
      title.trim(),
      description?.trim() ?? null,
      status,
      priority,
      dueDate ?? null,
      assigneeId ?? null,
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
      this.description,
      this.status,
      this.priority,
      this.dueDate,
      this.assigneeId,
      this.createdAt,
      new Date(), // new updated at
    );
  }

  public withAssignee(userId: UserId): ${n.pascal(entityName)} {
    return new ${n.pascal(entityName)}(
      this.id,
      this.title,
      this.description,
      this.status,
      this.priority,
      this.dueDate,
      userId,
      this.createdAt,
      new Date(),
    );
  }

  public withStatus(newStatus: ${n.pascal(entityName)}Status): ${n.pascal(entityName)} {
    return new ${n.pascal(entityName)}(
      this.id,
      this.title,
      this.description,
      newStatus,
      this.priority,
      this.dueDate,
      this.assigneeId,
      this.createdAt,
      new Date(),
    );
  }
}
`;

/** Generates the content for a domain event. */
const generateEventContent = (entityName: string, useCaseName: string, n: Naming): string => `
import { BaseEvent } from '${n.pkg('shared')}';
import type { UserId } from '${n.pkg('shared')}';

type ${n.pascal(useCaseName)}EventPayload = {
  ${n.camel(entityName)}Id: string;
  title: string;
  assigneeId: UserId | null;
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
  const typesFiles: ProjectNode[] = [];
  const typesIndexExports: string[] = [];

  entityNames.forEach(name => {
    // Main entity file
    modelFiles.push(f(`${n.kebab(name)}.ts`, generateEntityContent(name, n)));

    // Associated value objects (enums)
    const statusEnumFile = f(
      `${n.kebab(name)}-status.ts`,
      `export enum ${n.pascal(name)}Status {\n  TODO = 'TODO',\n  IN_PROGRESS = 'IN_PROGRESS',\n  DONE = 'DONE',\n}\n`
    );
    const priorityEnumFile = f(
      `${n.kebab(name)}-priority.ts`,
      `export enum ${n.pascal(name)}Priority {\n  LOW = 'LOW',\n  MEDIUM = 'MEDIUM',\n  HIGH = 'HIGH',\n}\n`
    );
    typesFiles.push(statusEnumFile, priorityEnumFile);
    typesIndexExports.push(`export * from './${n.kebab(name)}-status';`, `export * from './${n.kebab(name)}-priority';`);
  });

  const modelFolder = folder(
    'model',
    f('index.ts', entityNames.map(name => `export * from './${n.kebab(name)}';`).join('\n')),
    ...modelFiles
  );
  const typesFolder = folder('types', f('index.ts', typesIndexExports.join('\n')), ...typesFiles);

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
