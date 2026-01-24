import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming, Folder, File } from '../../types';
import { f, folder } from '../../utils/structure';

/** Generates the content for a "create" use case. */
const generateCreateUseCaseContent = (entityName: string, useCaseName: string, n: Naming): string => `
import type { I${n.pascal(useCaseName)}Port, ${n.pascal(useCaseName)}Command } from '../ports/in';
import type { I${n.pascal(entityName)}Repository } from '../ports/out';
import { ${n.pascal(entityName)} } from '../../domain';
import { ${n.pascal(useCaseName)}Event } from '../../domain';
import { type IDomainEventPublisher } from '${n.pkg('shared')}';

export class ${n.pascal(useCaseName)}UseCase implements I${n.pascal(useCaseName)}Port {
  constructor(
    private readonly ${n.camel(entityName)}Repository: I${n.pascal(entityName)}Repository,
    private readonly eventPublisher?: IDomainEventPublisher,
  ) {}

  async execute(command: ${n.pascal(useCaseName)}Command): Promise<{ id: string }> {
    // 1. Create domain entity (business rules validated inside)
    const ${n.camel(entityName)} = ${n.pascal(entityName)}.create(
      crypto.randomUUID(), // or use a dedicated UUID library
      command.title,
      command.description,
      command.status,
      command.priority,
      command.dueDate,
      command.assigneeId,
    );

    // 2. Persist via port (hexagonal: we don't know about Prisma/DB here)
    await this.${n.camel(entityName)}Repository.save(${n.camel(entityName)});

    // 3. Raise domain event (if enabled and publisher is provided)
    if (this.eventPublisher) {
      const event = new ${n.pascal(useCaseName)}Event({
        ${n.camel(entityName)}Id: ${n.camel(entityName)}.id,
        title: ${n.camel(entityName)}.title,
        assigneeId: ${n.camel(entityName)}.assigneeId,
        timestamp: new Date(),
      });
      this.eventPublisher.publish(event);
    }

    return { id: ${n.camel(entityName)}.id };
  }
}
`;

/** Generates the content for the inbound port of a "create" use case. */
const generateCreatePortContent = (entityName: string, useCaseName: string, n: Naming): string => `
import type { ${n.pascal(entityName)}Priority, ${n.pascal(entityName)}Status } from '../../domain';
import type { UserId } from '${n.pkg('shared')}';

export interface ${n.pascal(useCaseName)}Command {
  title: string;
  description?: string;
  priority?: ${n.pascal(entityName)}Priority;
  status?: ${n.pascal(entityName)}Status;
  dueDate?: Date;
  assigneeId?: UserId;
}

/**
 * Input port for the ${n.pascal(useCaseName)} use case.
 * Implemented by ${n.pascal(useCaseName)}UseCase.
 */
export interface I${n.pascal(useCaseName)}Port {
  execute(command: ${n.pascal(useCaseName)}Command): Promise<{ id: string }>;
}
`;

/** Generates the content for a generic, non-"create" use case. */
const generateGenericUseCaseContent = (useCaseName: string, n: Naming): string => `
import type { I${n.pascal(useCaseName)}Port } from '../ports/in';

export class ${n.pascal(useCaseName)}UseCase implements I${n.pascal(useCaseName)}Port {
  constructor() {}

  async execute(data: any): Promise<any> {
    // TODO: Implement logic for ${useCaseName}
    console.log('Executing ${useCaseName} with:', data);
    return {};
  }
}
`;

/** Generates the content for a generic, non-"create" inbound port. */
const generateGenericPortContent = (useCaseName: string, n: Naming): string => `
// Port for use case: ${useCaseName}
export interface I${n.pascal(useCaseName)}Port {
  execute(data: any): Promise<any>;
}
`;

export const generateApplicationPart = (config: ProjectConfig, n: Naming): Folder => {
  const { entities, useCases } = config;

  const inboundPorts: File[] = [];
  const useCaseImpls: File[] = [];

  useCases.forEach(name => {
    // Use rich templates for "Create" use cases
    if (name.startsWith('Create')) {
      const entityName = name.replace('Create', '');
      inboundPorts.push(f(`${n.kebab(name)}.port.ts`, generateCreatePortContent(entityName, name, n)));
      useCaseImpls.push(f(`${n.kebab(name)}.use-case.ts`, generateCreateUseCaseContent(entityName, name, n)));
    } else {
      // Use simple placeholders for other use cases
      inboundPorts.push(f(`${n.kebab(name)}.port.ts`, generateGenericPortContent(name, n)));
      useCaseImpls.push(f(`${n.kebab(name)}.use-case.ts`, generateGenericUseCaseContent(name, n)));
    }
  });

  const outboundRepoPorts = entities.map(name =>
    f(
      `${n.kebab(name)}-repository.port.ts`,
      `import type { ${n.pascal(name)} } from '../../domain';

// Repository port for the ${n.pascal(name)} aggregate
export interface I${n.pascal(name)}Repository {
  save(entity: ${n.pascal(name)}): Promise<void>;
  findById(id: string): Promise<${n.pascal(name)} | null>;
}
`
    )
  );

  return folder(
    'application',
    f(
      'index.ts',
      `export * from './ports/in';
export * from './ports/out';
export * from './use-cases';
`
    ),
    folder(
      'ports',
      folder(
        'in',
        f('index.ts', useCases.map(name => `export * from './${n.kebab(name)}.port';`).join('\n')),
        ...inboundPorts
      ),
      folder(
        'out',
        f('index.ts', entities.map(name => `export * from './${n.kebab(name)}-repository.port';`).join('\n')),
        ...outboundRepoPorts
      )
    ),
    folder(
      'use-cases',
      f('index.ts', useCases.map(name => `export * from './${n.kebab(name)}.use-case';`).join('\n')),
      ...useCaseImpls
    )
  );
};
