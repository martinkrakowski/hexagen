import type { ProjectConfig } from '@/components/project-wizard/config';
import { persistenceAdapterMap, messagingAdapterMap, telemetryProviderMap } from '@/lib/adapters';
import type { Naming, Folder, ProjectNode } from '../../types';
import { folder, f } from '../../utils/structure';

/**
 * Generates the `infrastructure` folder and its contents for a primary context package.
 */
export const generateInfrastructurePart = (config: ProjectConfig, n: Naming): Folder => {
  const { entities, persistenceAdapter, messagingAdapter, telemetryProvider, externalApiPorts, llmProviders, blockchainNetworks } = config;
  const children: Folder[] = [];

  // Persistence
  if (persistenceAdapter !== 'None') {
    const persistence = persistenceAdapterMap[persistenceAdapter];
    children.push(folder(
      'persistence',
      f('index.ts', entities.map(name => `export * from './${n.kebab(name)}-repository.adapter';`).join('\n')),
      ...entities.map(name => persistence.adapterFile(n.projectScope, name))
    ));
  }

  // Messaging
  if (messagingAdapter !== 'None') {
    const messaging = messagingAdapterMap[messagingAdapter];
    children.push(folder(
      'messaging',
      f('index.ts', `export * from './${n.kebab(messagingAdapter)}.adapter';`),
      messaging.adapterFile()
    ));
  }
  
  // Telemetry
  if (telemetryProvider !== 'None') {
    const telemetry = telemetryProviderMap[telemetryProvider];
    children.push(folder(
      'telemetry',
      f('index.ts', `export * from './${n.kebab(telemetryProvider)}.adapter';`),
      telemetry.adapterFile(n.projectScope)
    ));
  }
  
  // External APIs
  const allExternalApis = externalApiPorts || [];
  const managedAdapters = new Set([
      persistenceAdapter, 
      messagingAdapter, 
      telemetryProvider, 
      ...(llmProviders || []), 
      ...(blockchainNetworks || [])
  ]);

  const customExternalApis = allExternalApis.filter(api => !managedAdapters.has(api));

  const externalApiChildren: ProjectNode[] = [];
  if (customExternalApis.length > 0) {
    externalApiChildren.push(
      f('index.ts', customExternalApis.map(name => `export * from './${n.kebab(name)}.adapter';`).join('\n')),
      ...customExternalApis.map(name =>
        f(
          `${n.kebab(name)}.adapter.ts`,
          `// Adapter for ${name} external API\nexport class ${n.pascal(name)}Adapter {}\n`
        )
      )
    );
  } else {
    externalApiChildren.push(f('index.ts', '// Export external API adapters here\n'));
  }
  children.push(folder('external-apis', ...externalApiChildren));

  // LLM Providers
  const llms = llmProviders || [];
  if (llms.length > 0) {
    children.push(folder(
      'llm',
      f('index.ts', llms.map(name => `export * from './${n.kebab(name)}.adapter';`).join('\n')),
      ...llms.map(name =>
        f(
          `${n.kebab(name)}.adapter.ts`,
          `// Adapter for ${name} LLM Provider\nexport class ${n.pascal(name)}Adapter {}\n`
        )
      )
    ));
  }
  
  // Blockchain Networks
  const chains = blockchainNetworks || [];
  if (chains.length > 0) {
    children.push(folder(
      'blockchain',
      f('index.ts', chains.map(name => `export * from './${n.kebab(name)}.adapter';`).join('\n')),
      ...chains.map(name =>
        f(
          `${n.kebab(name)}.adapter.ts`,
          `// Adapter for ${name} Blockchain Network\nexport class ${n.pascal(name)}Adapter {}\n`
        )
      )
    ));
  }

  return folder(
    'infrastructure',
    f('index.ts', children.map(c => `export * from './${c.name}';`).join('\n')),
    ...children
  );
};
