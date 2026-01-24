import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming, Folder, ProjectNode } from '../../types';
import { folder, json, basePkg, tsconfig, f } from '../utils/structure';
import { generatePrimaryContextSrc } from './core';

/**
 * Generates all packages for the `packages` directory.
 */
export const generatePackagesFolder = (config: ProjectConfig, n: Naming): Folder => {
  const primaryContext = generatePrimaryContextPackage(config, n);
  const shared = generateSharedPackage(config, n);

  const placeholderPackages: Folder[] = [];
  if (config.messagingAdapter !== 'None') {
    placeholderPackages.push(generatePlaceholderPackage('messaging', 'Handles cross-module communication.', n));
  }
  if (config.withBlockchain) {
    placeholderPackages.push(generatePlaceholderPackage('provenance', 'Handles blockchain interactions.', n));
  }

  return folder('packages', primaryContext, shared, ...placeholderPackages);
};

const generateEntityTest = (entityName: string, contextName: string, n: Naming): string => {
  return `import { describe, it, expect } from 'vitest';
import { ${n.pascal(entityName)} } from '../../../src/domain/model/${n.kebab(entityName)}';

describe('${n.pascal(entityName)} Entity', () => {
  it('should create an entity with a valid title', () => {
    const entity = ${n.pascal(entityName)}.create('test-id', '  A valid title  ');
    expect(entity).toBeInstanceOf(${n.pascal(entityName)});
    expect(entity.id).toBe('test-id');
    expect(entity.title).toBe('A valid title');
  });

  it('should throw an error if title is empty', () => {
    expect(() => ${n.pascal(entityName)}.create('test-id', '')).toThrow('${n.pascal(entityName)} title cannot be empty.');
    expect(() => ${n.pascal(entityName)}.create('test-id', '   ')).toThrow('${n.pascal(entityName)} title cannot be empty.');
  });
});
`;
};

const generateUseCaseTest = (useCaseName: string, contextName: string, n: Naming): string => {
  return `import { describe, it, expect, vi } from 'vitest';
import { ${n.pascal(useCaseName)}UseCase } from '../../../src/application/use-cases/${n.kebab(useCaseName)}.use-case';

describe('${n.pascal(useCaseName)} Use Case', () => {
  it('should execute the placeholder logic', async () => {
    // This is a placeholder test. In a real scenario, you would mock dependencies.
    const mockRepo = { save: vi.fn().mockResolvedValue(undefined), findById: vi.fn() };
    const useCase = new ${n.pascal(useCaseName)}UseCase(mockRepo as any);
    
    // For "Create" use cases
    if ('${useCaseName}'.startsWith('Create')) {
      const command = { title: 'Test ${useCaseName}' };
      const result = await useCase.execute(command as any);
      expect(result.id).toBeDefined();
      expect(mockRepo.save).toHaveBeenCalled();
    } else {
      // For other use cases
      await expect(useCase.execute({ sample: 'data' })).resolves.not.toThrow();
    }
  });
});
`;
};


/**
 * Generates the primary feature module package.
 */
const generatePrimaryContextPackage = (config: ProjectConfig, n: Naming): Folder => {
  const primaryContextName = n.kebab(config.contextName);
  
  const entityTests = config.entities.map(entity => 
    f(`${n.kebab(entity)}.test.ts`, generateEntityTest(entity, primaryContextName, n))
  );

  const useCaseTests = config.useCases.map(useCase =>
    f(`${n.kebab(useCase)}.test.ts`, generateUseCaseTest(useCase, primaryContextName, n))
  );

  const deps: Record<string, string> = { [n.pkg('shared')]: 'workspace:*' };
  const devDeps: Record<string, string> = {};

  // Add adapter dependencies
  const { persistenceAdapter, messagingAdapter, telemetryProvider, llmProviders, blockchainNetworks } = config;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { persistenceAdapterMap, messagingAdapterMap, telemetryProviderMap, externalApiAdapterMap } = require('@/lib/adapters');
  
  if (persistenceAdapter !== 'None') {
    Object.assign(deps, persistenceAdapterMap[persistenceAdapter]?.deps);
    Object.assign(devDeps, persistenceAdapterMap[persistenceAdapter]?.devDeps);
  }
  
  if (messagingAdapter !== 'None') {
    Object.assign(deps, messagingAdapterMap[messagingAdapter]?.deps);
    Object.assign(devDeps, messagingAdapterMap[messagingAdapter]?.devDeps);
  }

  if (telemetryProvider !== 'None') {
    Object.assign(deps, telemetryProviderMap[telemetryProvider]?.deps);
    Object.assign(devDeps, telemetryProviderMap[telemetryProvider]?.devDeps);
  }

  (llmProviders || []).forEach(p => Object.assign(deps, externalApiAdapterMap[p]?.deps));
  (blockchainNetworks || []).forEach(p => Object.assign(deps, externalApiAdapterMap[p]?.deps));


  return folder(
    primaryContextName,
    generatePrimaryContextSrc(config, n),
    folder(
      'tests',
      folder(
        'unit',
        folder(
          'domain',
          folder(
            'model',
            ...entityTests
          )
        ),
        folder(
          'application',
          folder(
            'use-cases',
            ...useCaseTests
          )
        )
      ),
      folder('integration', f('.gitkeep', '')),
      folder('fixtures', f('.gitkeep', ''))
    ),
    json('package.json', basePkg(n.pkg(primaryContextName), deps, devDeps)),
    json('tsconfig.json', tsconfig([{ path: '../shared' }]))
  );
};

/**
 * Generates the `shared` package.
 */
const generateSharedPackage = (config: ProjectConfig, n: Naming): Folder => {
  const srcChildren: ProjectNode[] = [
    folder('types', f('branded.types.ts', "export type Branded<T, B> = T & { __brand: B };\n\n/** An example of a branded type for user IDs. */\nexport type UserId = Branded<string, 'UserId'>;"), f('index.ts', `export * from './branded.types';`)),
    folder('errors', f('base.error.ts', 'export abstract class BaseError extends Error {}'), f('index.ts', `export * from './base.error';`))
  ];

  const srcIndexExports = [
    `export * from './types';`,
    `export * from './errors';`
  ];

  if (config.withDomainEvents) {
     srcChildren.unshift(
      folder(
        'events',
        f('base.event.ts', 'export abstract class BaseEvent<T = any> {\n  public readonly payload: T;\n  protected constructor(payload: T) {\n    this.payload = payload;\n  }\n}'),
        f('domain-event.publisher.ts', "import { BaseEvent } from './base.event';\n\nexport interface IDomainEventPublisher {\n  publish<T>(event: BaseEvent<T>): void;\n}\n"),
        f('index.ts', `export * from './base.event';\nexport * from './domain-event.publisher';`),
      )
    );
    srcIndexExports.unshift(`export * from './events';`);
  }

  return folder(
    'shared',
    folder(
      'src',
      f('index.ts', srcIndexExports.join('\n')),
      ...srcChildren
    ),
    folder('tests', folder('unit', f('.gitkeep', ''))),
    json('package.json', basePkg(n.pkg('shared'))),
    json('tsconfig.json', tsconfig())
  );
};

/**
 * Generates a placeholder package (e.g., for messaging or provenance).
 */
const generatePlaceholderPackage = (name: string, description: string, n: Naming): Folder => {
  return folder(
    n.kebab(name),
    folder('src', f('index.ts', `// ${description}\n`)),
    folder('tests', f('.gitkeep', '')),
    json('package.json', basePkg(n.pkg(name), { [n.pkg('shared')]: 'workspace:*' })),
    json('tsconfig.json', tsconfig([{ path: '../shared' }]))
  );
};
