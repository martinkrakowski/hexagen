import type { Naming, File, Folder } from '../../types';
import { f, folder } from '../../utils/structure';

type AppPartConfig = {
    entities: string[];
    useCases: string[];
    externalApis: string[];
}

export const generateApplicationPart = (config: AppPartConfig, n: Naming): Folder => {
  const { entities, useCases, externalApis } = config;

  const inboundPorts = useCases.map(name =>
    f(
      `${n.kebab(name)}.port.ts`,
      `// Port for use case: ${name}\nexport interface I${n.pascal(name)}Port {\n  execute(data: any): Promise<any>;\n}\n`
    )
  );

  const outboundRepoPorts = entities.map(name =>
    f(
      `${n.kebab(name)}-repository.port.ts`,
      `import { ${n.pascal(name)} } from '${n.corePkg()}/domain';\n\n// Repository port for ${n.pascal(name)}\nexport interface I${n.pascal(name)}Repository {\n  save(entity: ${n.pascal(name)}): Promise<void>;\n  findById(id: string): Promise<${n.pascal(name)} | null>;\n}\n`
    )
  );

  const outboundExternalPorts = externalApis.map(name =>
    f(
      `${n.kebab(name)}-port.port.ts`,
      `// External service port: ${name}\nexport interface I${n.pascal(name)}Port {\n  // TODO: define methods\n}\n`
    )
  );

  const useCaseImpls = useCases.map(name =>
    f(
      `${n.kebab(name)}.use-case.ts`,
      `import type { I${n.pascal(name)}Port } from '../../ports/inbound/${n.kebab(name)}.port';\n\nexport class ${n.pascal(name)}UseCase implements I${n.pascal(name)}Port {\n  constructor() {}\n\n  async execute(data: any): Promise<any> {\n    // TODO: implement logic\n    console.log('Executing ${name} with:', data);\n    return {};\n  }\n}\n`
    )
  );

  return folder(
    'application',
    f('index.ts', `export * from './ports';\nexport * from './use-cases';\n`),
    folder(
      'ports',
      f('index.ts', `export * from './inbound';\nexport * from './outbound';\n`),
      folder(
        'inbound',
        f('index.ts', useCases.map(name => `export * from './${n.kebab(name)}.port';`).join('\n')),
        ...inboundPorts
      ),
      folder(
        'outbound',
        f(
          'index.ts',
          [
            ...entities.map(name => `export * from './${n.kebab(name)}-repository.port';`),
            ...externalApis.map(name => `export * from './${n.kebab(name)}-port.port';`),
            `export * from './telemetry-port.port';`,
            `export * from './messaging-port.port';`,
          ].join('\n')
        ),
        ...outboundRepoPorts,
        ...outboundExternalPorts,
        f(
          'messaging-port.port.ts',
          `// Messaging service port\nexport interface IMessagingPort {\n  publish(topic: string, message: any): Promise<void>;\n}\n`
        ),
        f(
          'telemetry-port.port.ts',
          `// Telemetry service port\nexport interface ITelemetryPort {\n  trackEvent(name: string, properties: Record<string, any>): Promise<void>;\n  trackException(error: Error): Promise<void>;\n}\n`
        )
      )
    ),
    folder(
      'use-cases',
      f('index.ts', useCases.map(name => `export * from './${n.kebab(name)}.use-case';`).join('\n')),
      ...useCaseImpls
    )
  );
};
