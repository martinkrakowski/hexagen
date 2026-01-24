import type { Naming, Folder } from '../../types';
import { f, folder } from '../../utils/structure';

type AppPartConfig = {
  entities: string[];
  useCases: string[];
  externalApis: string[];
};

export const generateApplicationPart = (config: AppPartConfig, n: Naming): Folder => {
  const { entities, useCases } = config;

  const inboundPorts = useCases.map(name =>
    f(
      `${n.kebab(name)}.port.ts`,
      `// Port for use case: ${name}\nexport interface I${n.pascal(name)}Port {\n  execute(data: any): Promise<any>;\n}\n`
    )
  );

  const outboundRepoPorts = entities.map(name =>
    f(
      `${n.kebab(name)}-repository.port.ts`,
      `import type { ${n.pascal(name)} } from '../../domain/model/${n.kebab(name)}';\n\n// Repository port for ${n.pascal(name)}\nexport interface I${n.pascal(name)}Repository {\n  save(entity: ${n.pascal(name)}): Promise<void>;\n  findById(id: string): Promise<${n.pascal(name)} | null>;\n}\n`
    )
  );

  const useCaseImpls = useCases.map(name =>
    f(
      `${n.kebab(name)}.use-case.ts`,
      `import type { I${n.pascal(name)}Port } from '../ports/in/${n.kebab(name)}.port';\n\nexport class ${n.pascal(name)}UseCase implements I${n.pascal(name)}Port {\n  constructor() {}\n\n  async execute(data: any): Promise<any> {\n    // TODO: implement logic\n    console.log('Executing ${name} with:', data);\n    return {};\n  }\n}\n`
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
