
import type { ProjectConfig } from '@/components/project-wizard/config';
import type { Naming, Folder, ProjectNode } from '../types';
import { folder, json, basePkg, tsconfig, f } from '../utils/structure';
import { generatePrimaryContextSrc } from './core';

/**
 * Generates all packages for the `packages` directory.
 */
export const generatePackagesFolder = (config: ProjectConfig, n: Naming): Folder => {
  const primaryContext = generatePrimaryContextPackage(config, n);
  const resources = generateResourcesPackage(config, n);

  const placeholderPackages: Folder[] = [];
  if (config.messagingAdapter !== 'None') {
    placeholderPackages.push(generatePlaceholderPackage('messaging', 'Handles cross-module communication.', n));
  }
  if (config.withBlockchain) {
    placeholderPackages.push(generatePlaceholderPackage('provenance', 'Handles blockchain interactions.', n));
  }

  return folder('packages', primaryContext, resources, ...placeholderPackages);
};

const placeholderTestContent = (packageName: string): string => `import { describe, it, expect } from 'vitest';

describe('${packageName} Package', () => {
  it('should have a placeholder test that passes', () => {
    expect(true).toBe(true);
  });
});
`;

const generateEntityTest = (entityName: string, contextName: string, n: Naming): string => {
  return `import { describe, it, expect } from 'vitest';
import { ${n.pascal(entityName)} } from '../../../../src/domain/model/${n.kebab(entityName)}';
import { DomainValidationError } from '${n.pkg('resources')}';

describe('${n.pascal(entityName)} Entity', () => {
  it('should create an entity with a valid title', () => {
    const entity = ${n.pascal(entityName)}.create('test-id', '  A valid title  ');
    expect(entity).toBeInstanceOf(${n.pascal(entityName)});
    expect(entity.id).toBe('test-id');
    expect(entity.title).toBe('A valid title');
  });

  it('should throw an error if title is empty', () => {
    expect(() => ${n.pascal(entityName)}.create('test-id', '')).toThrow(DomainValidationError);
    expect(() => ${n.pascal(entityName)}.create('test-id', '   ')).toThrow('${n.pascal(entityName)} title cannot be empty.');
  });
});
`;
};

const generateUseCaseTest = (useCaseName: string, contextName: string, n: Naming): string => {
  const isCreate = useCaseName.startsWith('Create');
  const entityName = isCreate
    ? useCaseName.replace('Create', '')
    : useCaseName.replace(/(Get|List|Update|Delete|Assign)/, '');
  const pascalEntity = n.pascal(entityName);
  const pascalUseCase = n.pascal(useCaseName);
  const kebabUseCase = n.kebab(useCaseName);

  return `import { describe, it, expect, vi } from 'vitest';
import { ${pascalUseCase}UseCase } from '../../../../src/application/use-cases/${kebabUseCase}.use-case';
import type { I${pascalEntity}Repository } from '../../../../src/application/ports/out';
import { mock } from 'vitest-mock-extended';
import { DomainValidationError } from '${n.pkg('resources')}';

describe('${pascalUseCase} Use Case', () => {
  const repository = mock<I${pascalEntity}Repository>();
  const useCase = new ${pascalUseCase}UseCase(repository);

  it('should successfully execute the happy path', async () => {
    // Example for a "create" use case:
    // const command = { title: 'Test ${useCaseName}' };
    // vi.spyOn(crypto, 'randomUUID').mockReturnValue('mock-uuid');
    // const result = await useCase.execute(command as any);
    // expect(result.id).toBe('mock-uuid');
    // expect(repository.save).toHaveBeenCalled();
    
    console.log('Happy path test for ${pascalUseCase} is a placeholder.');
    await expect(useCase.execute({ title: 'Test' } as any)).resolves.not.toThrow();
  });

  it('should handle potential errors or edge cases', async () => {
    // Example for a "find by id" use case:
    // repository.findById.mockResolvedValue(null);
    // await expect(useCase.execute({ id: 'non-existent-id' }))
    //   .rejects.toThrow('Entity not found');

    // Example for a "create" use case with invalid data:
    if ('${useCaseName}'.startsWith('Create')) {
      await expect(useCase.execute({ title: '' } as any))
        .rejects.toThrow(DomainValidationError);
    } else {
        console.log('Error path test for ${pascalUseCase} is a placeholder.');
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

  const deps: Record<string, string> = { [n.pkg('resources')]: '0.1.0' };
  const devDeps: Record<string, string> = { 'vitest-mock-extended': '^1.3.1' };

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
    json('tsconfig.json', tsconfig([{ path: '../resources' }]))
  );
};

/**
 * Generates the `resources` package.
 */
const generateResourcesPackage = (config: ProjectConfig, n: Naming): Folder => {
  const srcChildren: ProjectNode[] = [
    folder('types', f('branded.types.ts', "export type Branded<T, B> = T & { __brand: B };\n\n/** An example of a branded type for user IDs. */\nexport type UserId = Branded<string, 'UserId'>;"), f('index.ts', `export * from './branded.types';`)),
    folder('errors',
      f('domain-validation.error.ts', `
export class DomainValidationError extends Error {
  constructor(message: string) {
    super(message);
    
    // Set the prototype explicitly to ensure 'instanceof' works correctly.
    Object.setPrototypeOf(this, DomainValidationError.prototype);

    // Maintains proper stack trace for where our error was thrown (only available on V8).
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, DomainValidationError);
    }

    this.name = 'DomainValidationError';
  }
}
`),
      f('index.ts', `export * from './domain-validation.error';`)
    )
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
  
  // Add root export for easy access
  srcIndexExports.push(`export * from './types';`);
  srcIndexExports.push(`export * from './errors';`);


  return folder(
    'resources',
    folder(
      'src',
      f('index.ts', [...new Set(srcIndexExports)].join('\n')),
      ...srcChildren
    ),
    folder('tests', folder('unit', f('resources.test.ts', placeholderTestContent('Resources')))),
    json('package.json', basePkg(n.pkg('resources'))),
    json('tsconfig.json', tsconfig())
  );
};

/**
 * Generates a placeholder package (e.g., for messaging or provenance).
 */
const generatePlaceholderPackage = (name: string, description: string, n: Naming): Folder => {
  return folder(
    n.kebab(name),
    folder('src', f('index.ts', 'export {}; // Placeholder package\n')),
    folder('tests', folder('unit', f(`${n.kebab(name)}.test.ts`, placeholderTestContent(n.pascal(name))))),
    json('package.json', basePkg(n.pkg(name), { [n.pkg('resources')]: '0.1.0' })),
    json('tsconfig.json', tsconfig([{ path: '../resources' }]))
  );
};
