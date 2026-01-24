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
import type { ${n.pascal(entityName)}Priority, ${n.pascal(entityName)}Status } from '../../../domain/types';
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

  const outboundPorts: File[] = [];
  const outboundIndexExports: string[] = [];

  // 1. Entity Repositories
  entities.forEach(name => {
      const fileName = `${n.kebab(name)}-repository.port`;
      outboundPorts.push(f(`${fileName}.ts`, `import type { ${n.pascal(name)} } from '../../../domain';\n\n// Repository port for the ${n.pascal(name)} aggregate\nexport interface I${n.pascal(name)}Repository {\n  save(entity: ${n.pascal(name)}): Promise<void>;\n  findById(id: string): Promise<${n.pascal(name)} | null>;\n}\n`));
      outboundIndexExports.push(`export * from './${fileName}';`);
  });

  // 2. Messaging Port
  if (config.messagingAdapter !== 'None') {
      const fileName = 'messaging.port';
      outboundPorts.push(f(`${fileName}.ts`, `// Port for a message queue client\nexport interface IMessagingPort {\n  sendMessage(queue: string, message: any): Promise<void>;\n}\n`));
      outboundIndexExports.push(`export * from './${fileName}';`);
  }

  // 3. Telemetry Port
  if (config.telemetryProvider !== 'None') {
      const fileName = 'telemetry.port';
      outboundPorts.push(f(`${fileName}.ts`, `// Port for a telemetry client\nexport interface ITelemetryPort {\n  trackEvent(name: string, properties: Record<string, any>): Promise<void>;\n  trackException(error: Error): Promise<void>;\n}\n`));
      outboundIndexExports.push(`export * from './${fileName}';`);
  }

  // 4. LLM Port
  if (config.withLlm) {
      const fileName = 'llm-provider.port';
      outboundPorts.push(f(`${fileName}.ts`, `// Port for an LLM Provider client\nexport interface ILlmProviderPort {\n  generate(prompt: string): Promise<string>;\n}\n`));
      outboundIndexExports.push(`export * from './${fileName}';`);
  }

  // 5. Blockchain Port
  if (config.withBlockchain) {
      const fileName = 'chain-reader.port';
      outboundPorts.push(f(`${fileName}.ts`, `// Port for a Blockchain client\nexport interface IChainReaderPort {\n  getBalance(address: string): Promise<string>;\n}\n`));
      outboundIndexExports.push(`export * from './${fileName}';`);
  }

  // 6. Custom External API Ports
  const allAutoOptions = new Set([
    config.persistenceAdapter,
    config.messagingAdapter,
    config.telemetryProvider,
    ...(config.llmProviders || []),
    ...(config.blockchainNetworks || []),
  ]);
  const customPorts = (config.externalApiPorts || []).filter(p => p && p !== 'None' && !allAutoOptions.has(p));
  customPorts.forEach(portName => {
    const fileName = `${n.kebab(portName)}.port`;
    outboundPorts.push(f(`${fileName}.ts`, `// Port for the ${portName} external API\nexport interface I${n.pascal(portName)}Port {\n  // TODO: Define methods for ${portName}\n}\n`));
    outboundIndexExports.push(`export * from './${fileName}';`);
  });

  return folder(
    'application',
    f(
      'index.ts',
      `export * from './ports/in';\nexport * from './ports/out';\nexport * from './use-cases';\n`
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
        f('index.ts', outboundIndexExports.join('\n')),
        ...outboundPorts
      )
    ),
    folder(
      'use-cases',
      f('index.ts', useCases.map(name => `export * from './${n.kebab(name)}.use-case';`).join('\n')),
      ...useCaseImpls
    )
  );
};
