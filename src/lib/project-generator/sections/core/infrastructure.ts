import type { ProjectConfig } from '@/components/project-wizard/config';
import { persistenceAdapterMap, messagingAdapterMap, telemetryProviderMap, externalApiAdapterMap } from '@/lib/adapters';
import type { Naming, Folder } from '../../types';
import { folder, f } from '../../utils/structure';

/**
 * Generates the `infrastructure` folder and its contents for a primary context package.
 */
export const generateInfrastructurePart = (config: ProjectConfig, n: Naming): Folder => {
  const { entities, persistenceAdapter, messagingAdapter, telemetryProvider, externalApiPorts, llmProviders, blockchainNetworks } = config;

  const persistence = persistenceAdapterMap[persistenceAdapter];
  const messaging = messagingAdapterMap[messagingAdapter];
  const telemetry = telemetryProviderMap[telemetryProvider];
  const externalApis = externalApiPorts || [];
  const llms = llmProviders || [];
  const chains = blockchainNetworks || [];

  const persistenceFolder = folder(
    'persistence',
    f('index.ts', entities.map(name => `export * from './${n.kebab(name)}-repository.adapter';`).join('\n')),
    ...entities.map(name => persistence.adapterFile(n.projectScope, name))
  );

  const messagingFolder = folder(
    'messaging',
    f('index.ts', `export * from './${n.kebab(messagingAdapter)}.adapter';`),
    messaging.adapterFile()
  );

  const telemetryFolder = folder(
    'telemetry',
    f('index.ts', `export * from './${n.kebab(telemetryProvider)}.adapter';`),
    telemetry.adapterFile(n.projectScope)
  );

  const externalApisFolder = folder(
    'external-apis',
    f('index.ts', externalApis.map(name => `export * from './${n.kebab(name)}.adapter';`).join('\n')),
    ...externalApis.map(name =>
      f(
        `${n.kebab(name)}.adapter.ts`,
        `// Adapter for ${name} external API\nexport class ${n.pascal(name)}Adapter {}\n`
      )
    )
  );

  const llmFolder = folder(
    'llm',
    f('index.ts', llms.map(name => `export * from './${n.kebab(name)}.adapter';`).join('\n')),
    ...llms.map(name =>
      f(
        `${n.kebab(name)}.adapter.ts`,
        `// Adapter for ${name} LLM Provider\nexport class ${n.pascal(name)}Adapter {}\n`
      )
    )
  );

  const blockchainFolder = folder(
    'blockchain',
    f('index.ts', chains.map(name => `export * from './${n.kebab(name)}.adapter';`).join('\n')),
    ...chains.map(name =>
      f(
        `${n.kebab(name)}.adapter.ts`,
        `// Adapter for ${name} Blockchain Network\nexport class ${n.pascal(name)}Adapter {}\n`
      )
    )
  );

  const children = [persistenceFolder];
  if (config.withLlm) children.push(llmFolder, messagingFolder);
  if (config.withBlockchain) children.push(blockchainFolder);
  if (externalApis.length > 0) children.push(externalApisFolder);
  children.push(telemetryFolder);

  return folder(
    'infrastructure',
    f('index.ts', children.map(c => `export * from './${c.name}';`).join('\n')),
    ...children
  );
};
