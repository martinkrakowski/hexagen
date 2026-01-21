
import type { ProjectConfig } from '@/components/project-wizard';
import { DRIVER_MAP } from './drivers';
import { getReadmeContent } from './templates/readme.template';
import { archLinterScriptContent } from './templates/arch-linter.template';
import { archLinterSyncScriptContent } from './templates/arch-linter-sync.template';

export type File = {
  type: "file";
  name: string;
  content: string;
};

export type Folder = {
  type: "folder";
  name:string;
  children: (File | Folder)[];
};

export type ProjectNode = File | Folder;

const toPascalCase = (s: string) => s.split(/[\s-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
const toLowerCase = (s: string) => s.toLowerCase();
const toKebabCase = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();

const persistenceAdapterMap = {
  Prisma: {
    deps: { '@prisma/client': '^5.13.0' },
    devDeps: { prisma: '^5.13.0' },
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';\nimport { ${toPascalCase(name)} } from '@${orgScope}/core/domain';\n\n// Prisma implementation of I${toPascalCase(name)}Repository\nexport class ${toPascalCase(name)}RepositoryAdapter implements I${toPascalCase(name)}Repository {\n  async save(entity: ${toPascalCase(name)}): Promise<void> { console.log('Saving with Prisma:', entity); }\n  async findById(id: string): Promise<${toPascalCase(name)} | null> { console.log('Finding with Prisma:', id); return null; }\n}\n`
    })
  },
  TypeORM: {
    deps: { typeorm: '^0.3.20' },
    devDeps: {},
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';\nimport { ${toPascalCase(name)} } from '@${orgScope}/core/domain';\n\n// TypeORM implementation of I${toPascalCase(name)}Repository\nexport class ${toPascalCase(name)}RepositoryAdapter implements I${toPascalCase(name)}Repository {\n  async save(entity: ${toPascalCase(name)}): Promise<void> { console.log('Saving with TypeORM:', entity); }\n  async findById(id: string): Promise<${toPascalCase(name)} | null> { console.log('Finding with TypeORM:', id); return null; }\n}\n`
    })
  },
  Mongoose: {
    deps: { mongoose: '^8.3.2' },
    devDeps: {},
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';\nimport { ${toPascalCase(name)} } from '@${orgScope}/core/domain';\n\n// Mongoose implementation of I${toPascalCase(name)}Repository\nexport class ${toPascalCase(name)}RepositoryAdapter implements I${toPascalCase(name)}Repository {\n  async save(entity: ${toPascalCase(name)}): Promise<void> { console.log('Saving with Mongoose:', entity); }\n  async findById(id: string): Promise<${toPascalCase(name)} | null> { console.log('Finding with Mongoose:', id); return null; }\n}\n`
    })
  },
  Drizzle: {
    deps: { 'drizzle-orm': '^0.30.10' },
    devDeps: { 'drizzle-kit': '^0.20.17' },
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';\nimport { ${toPascalCase(name)} } from '@${orgScope}/core/domain';\n\n// Drizzle implementation of I${toPascalCase(name)}Repository\nexport class ${toPascalCase(name)}RepositoryAdapter implements I${toPascalCase(name)}Repository {\n  async save(entity: ${toPascalCase(name)}): Promise<void> { console.log('Saving with Drizzle:', entity); }\n  async findById(id: string): Promise<${toPascalCase(name)} | null> { console.log('Finding with Drizzle:', id); return null; }\n}\n`
    })
  },
};

const messagingAdapterMap = {
    BullMQ: {
        deps: { bullmq: '^5.8.2', ioredis: '^5.4.1' },
        devDeps: {},
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('BullMQ')}.adapter.ts`,
            content: `// BullMQ implementation for a message queue\nexport class BullMQAdapter {\n  // TODO: Implement queue adapter\n}\n`
        })
    },
    Temporal: {
        deps: { '@temporalio/client': '^1.9.3' },
        devDeps: {},
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('Temporal')}.adapter.ts`,
            content: `// Temporal implementation for a message queue\nexport class TemporalAdapter {\n  // TODO: Implement queue adapter\n}\n`
        })
    },
    RabbitMQ: {
        deps: { amqplib: '^0.10.4' },
        devDeps: { '@types/amqplib': '^0.10.5' },
        adapterFile: () => ({
            type: "file" as const,
            name: `${toKebabCase('RabbitMQ')}.adapter.ts`,
            content: `// RabbitMQ implementation for a message queue\nexport class RabbitMQAdapter {\n  // TODO: Implement queue adapter\n}\n`
        })
    }
}

const telemetryProviderMap = {
    OpenTelemetry: {
        deps: { '@opentelemetry/api': '^1.8.0' },
        devDeps: {},
        adapterFile: (orgScope: string) => ({
            type: "file" as const,
            name: `${toKebabCase('OpenTelemetry')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '@${orgScope}/core/application';\n\n// OpenTelemetry implementation of ITelemetryPort\nexport class OpenTelemetryAdapter implements ITelemetryPort {\n  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Tracking event with OTEL'); }\n  async trackException(error: Error): Promise<void> { console.log('Tracking exception with OTEL'); }\n}\n`
        })
    },
    Prometheus: {
        deps: { 'prom-client': '^15.1.2' },
        devDeps: {},
        adapterFile: (orgScope: string) => ({
            type: "file" as const,
            name: `${toKebabCase('Prometheus')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '@${orgScope}/core/application';\n\n// Prometheus implementation of ITelemetryPort\nexport class PrometheusAdapter implements ITelemetryPort {\n  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Tracking event with Prometheus'); }\n  async trackException(error: Error): Promise<void> { console.log('Tracking exception with Prometheus'); }\n}\n`
        })
    },
    Winston: {
        deps: { winston: '^3.13.0' },
        devDeps: {},
        adapterFile: (orgScope: string) => ({
            type: "file" as const,
            name: `${toKebabCase('Winston')}.adapter.ts`,
            content: `import type { ITelemetryPort } from '@${orgScope}/core/application';\n\n// Winston implementation of ITelemetryPort\nexport class WinstonAdapter implements ITelemetryPort {\n  async trackEvent(name: string, properties: Record<string, any>): Promise<void> { console.log('Logging event with Winston'); }\n  async trackException(error: Error): Promise<void> { console.log('Logging exception with Winston'); }\n}\n`
        })
    }
};

const jsonFile = (name: string, content: object) => ({
    type: "file" as const,
    name,
    content: JSON.stringify(content, null, 2)
});

const generateFilesFromTemplate = (templateObject: Record<string, string>): (File | Folder)[] => {
  const root: Folder = { type: 'folder', name: '', children: [] };

  Object.entries(templateObject).forEach(([filePath, content]) => {
    const pathParts = filePath.split('/');
    let currentLevel = root.children;

    pathParts.forEach((part, index) => {
      if (index === pathParts.length - 1) {
        currentLevel.push({ type: 'file', name: part, content });
      } else {
        let folder = currentLevel.find(item => item.type === 'folder' && item.name === part) as Folder;
        if (!folder) {
          folder = { type: 'folder', name: part, children: [] };
          currentLevel.push(folder);
        }
        currentLevel = folder.children;
      }
    });
  });

  return root.children;
};


const generateArchitectureYaml = (config: ProjectConfig): string => {
  const {
    rootName,
    workspaceScope,
    contextName,
    entities,
    useCases,
    externalApiPorts,
    persistenceAdapter,
    messagingAdapter,
    telemetryProvider,
    apiFramework,
    uiFramework,
  } = config;

  const entityList = entities.split(',').map(e => e.trim()).filter(e => e);
  const useCaseList = useCases.split(',').map(u => u.trim()).filter(u => u);
  const externalApiList = (externalApiPorts || '').split(',').map(p => p.trim()).filter(p => p);

  const outboundPortsList = [
    ...entityList.map(e => `${toPascalCase(e)}Repository`),
    ...externalApiList.map(p => `${toPascalCase(p)}Port`),
    'TelemetryPort',
    'MessagingPort',
  ];

  const yamlHeader = [
    '# Generated by HexaGen Configurator.',
    '# This file is a manifest of the Bounded Context and its Adapters.',
    '# Do not delete; used for architectural linting and syncing.',
  ].join('\n');

  const content = [
    `project: ${rootName}`,
    `scope: "${workspaceScope.replace(/^@/, '')}"`,
    `architecture: hexagonal`,
    `core:`,
    `  context: ${contextName}`,
    `  entities:`,
    ...entityList.map(e => `    - ${e}`),
    `  use_cases:`,
    ...useCaseList.map(u => `    - ${u}`),
    `  outbound_ports:`,
    ...outboundPortsList.map(p => `    - ${p}`),
    `adapters:`,
    `  persistence: ${toKebabCase(persistenceAdapter)}`,
    `  queue: ${toKebabCase(messagingAdapter)}`,
    `  observability: ${toKebabCase(telemetryProvider)}`,
    ...(externalApiList.length > 0 ? [
      `  external_apis:`,
      ...externalApiList.map(api => `    - ${toKebabCase(api)}`)
    ] : []),
    `drivers:`,
    `  api: ${toKebabCase(apiFramework)}`,
    `  ui: ${toKebabCase(uiFramework)}`,
  ].join('\n');

  return `${yamlHeader}\n\n${content}\n`;
};


export const generateProjectData = (config: ProjectConfig): Folder => {
  const { rootName, workspaceScope, contextName, entities, useCases: useCasesStr, externalApiPorts: externalApiPortsStr, persistenceAdapter, messagingAdapter, telemetryProvider, apiFramework, uiFramework } = config;
  
  const cleanWorkspaceScope = workspaceScope.replace(/^@/, '');

  const persistencePkgName = `adapters-${toKebabCase(persistenceAdapter)}`;
  const messagingPkgName = `adapters-${toKebabCase(messagingAdapter)}`;
  const telemetryPkgName = `adapters-${toKebabCase(telemetryProvider)}`;

  const entityNames = entities.split(',').map(e => e.trim()).filter(e => e);
  const useCaseNames = useCasesStr.split(',').map(e => e.trim()).filter(e => e);
  const externalApiPortNames = (externalApiPortsStr || '').split(',').map(e => e.trim()).filter(e => e);

  const persistenceChoice = persistenceAdapterMap[persistenceAdapter];
  const messagingChoice = messagingAdapterMap[messagingAdapter];
  const telemetryChoice = telemetryProviderMap[telemetryProvider];
  
  const apiDriver = DRIVER_MAP[apiFramework];
  const uiDriver = DRIVER_MAP[uiFramework];

  const apiDriverFiles = generateFilesFromTemplate(apiDriver.templates(config));
  const uiDriverFiles = generateFilesFromTemplate(uiDriver.templates(config));

  const domainEntitiesAndVos = (entityName: string): (File | Folder)[] => {
    const files: (File | Folder)[] = [{
      type: "file",
      name: `${toLowerCase(entityName)}.entity.ts`,
      content: `export class ${toPascalCase(entityName)} {\n  constructor(\n    public readonly id: string,\n    // TODO: Add entity properties\n  ) {}\n}\n`
    }];
  
    if (toPascalCase(entityName) === 'Task') {
      files.push({
        type: 'file',
        name: 'status.vo.ts',
        content: `export enum TaskStatus {\n  TODO = 'todo',\n  IN_PROGRESS = 'in-progress',\n  DONE = 'done',\n  CANCELED = 'canceled'\n}\n`
      });
    }
    return files;
  };
  
  const domainFolders: Folder[] = entityNames.map(name => ({
    type: "folder",
    name: toLowerCase(name),
    children: domainEntitiesAndVos(name),
  }));
  
  const sharedDomainFolder: Folder = {
    type: "folder",
    name: "shared",
    children: [
      {
        type: "file",
        name: "priority.vo.ts",
        content: `export enum Priority {\n  LOW = 'low',\n  MEDIUM = 'medium',\n  HIGH = 'high'\n}\n`
      }
    ]
  };
  
  const domainIndexContent = [
      ...entityNames.map(n => `export * from './${toLowerCase(n)}/${toLowerCase(n)}.entity';`),
      (entityNames.map(e => toPascalCase(e)).includes('Task') ? `export * from './task/status.vo';` : ''),
      `export * from './shared/priority.vo';`
  ].filter(Boolean).join('\n');

  const inboundPorts: File[] = useCaseNames.map(name => ({
      type: "file",
      name: `${toKebabCase(name)}.port.ts`,
      content: `// Port for a use case: ${name}\nexport interface I${toPascalCase(name)}Port {\n  execute(data: any): Promise<any>;\n}\n`
  }));

  const outboundRepoPorts: File[] = entityNames.map(name => ({
      type: "file",
      name: `${toKebabCase(name + 'Repository')}.port.ts`,
      content: `import { ${toPascalCase(name)} } from '@${cleanWorkspaceScope}/core/domain';\n\n// Port for a repository that manages ${toPascalCase(name)} persistence\nexport interface I${toPascalCase(name)}Repository {\n  save(entity: ${toPascalCase(name)}): Promise<void>;\n  findById(id: string): Promise<${toPascalCase(name)} | null>;\n}\n`
  }));
  
  const outboundExternalPorts: File[] = externalApiPortNames.map(name => ({
    type: "file",
    name: `${toKebabCase(name + 'Port')}.port.ts`,
    content: `// Port for an external service: ${name}\nexport interface I${toPascalCase(name)}Port {\n  // TODO: Define methods for this external service port\n}\n`
  }));

  const useCaseImpls: File[] = useCaseNames.map(name => ({
      type: "file",
      name: `${toKebabCase(name)}.use-case.ts`,
      content: `import type { I${toPascalCase(name)}Port } from '../../ports/inbound/${toKebabCase(name)}.port';\n\n// Concrete implementation of I${toPascalCase(name)}Port\nexport class ${toPascalCase(name)}UseCase implements I${toPascalCase(name)}Port {\n  constructor() {}\n\n  async execute(data: any): Promise<any> {\n    // TODO: Implement use case logic\n    console.log('Executing ${name} use case with data:', data);\n    return {};\n  }\n}\n`
  }));

  const persistenceAdapterFiles = entityNames.map(name => persistenceChoice.adapterFile(cleanWorkspaceScope, name));

  const prismaSchemaFile = persistenceAdapter === 'Prisma' ? [{
    type: "folder" as const,
    name: "prisma",
    children: [{
      type: "file" as const,
      name: "schema.prisma",
      content: `
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

${entityNames.map(name => `
model ${toPascalCase(name)} {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // TODO: Add model fields for ${toPascalCase(name)}
}
`).join('\n')}
`
    }]
  }] : [];

  const readmeContent = getReadmeContent(rootName, apiFramework, uiFramework);

  const projectData: Folder = {
    type: "folder",
    name: rootName,
    children: [
      {
        type: 'file',
        name: '.architecture.yaml',
        content: generateArchitectureYaml(config),
      },
      {
        type: 'file',
        name: 'README.md',
        content: readmeContent,
      },
      jsonFile("package.json", {
          name: rootName,
          private: true,
          scripts: { 
            build: "turbo build", 
            dev: "turbo dev", 
            lint: "turbo lint && yarn lint:arch", 
            "lint:arch": "yarn workspace arch-linter lint:arch",
            sync: "yarn workspace arch-linter sync",
            test: "turbo test", 
            format: "prettier --write \"**/*.{ts,tsx,md}\"" 
          },
          devDependencies: { prettier: "^3.2.5", turbo: "^1.13.3", typescript: "^5.4.5", "@types/node": "^20.12.7", "eslint-config-turbo": "^1.13.3" },
          packageManager: "yarn@1.22.22",
          workspaces: [ "apps/*", "packages/*", "tools/*" ]
      }),
      jsonFile("turbo.json", {
          "$schema": "https://turbo.build/schema.json",
          globalDependencies: ["**/.env.*"],
          pipeline: {
              build: { dependsOn: ["^build"], outputs: ["dist/**", ".next/**", "!.next/cache/**"] },
              lint: { dependsOn: ["^build"] },
              test: { dependsOn: ["^build"] },
              dev: { cache: false, persistent: true }
          }
      }),
      jsonFile("tsconfig.base.json", {
          compilerOptions: {
              target: "es2021",
              module: "commonjs",
              strict: true,
              esModuleInterop: true,
              skipLibCheck: true,
              forceConsistentCasingInFileNames: true,
              baseUrl: ".",
              paths: {
                  [`@${cleanWorkspaceScope}/core`]: ["packages/core/src/index.ts"],
                  [`@${cleanWorkspaceScope}/core/application`]: ["packages/core/src/application/index.ts"],
                  [`@${cleanWorkspaceScope}/core/domain`]: ["packages/core/src/domain/index.ts"],
                  [`@${cleanWorkspaceScope}/${persistencePkgName}`]: [`packages/${persistencePkgName}/src/index.ts`],
                  [`@${cleanWorkspaceScope}/${messagingPkgName}`]: [`packages/${messagingPkgName}/src/index.ts`],
                  [`@${cleanWorkspaceScope}/${telemetryPkgName}`]: [`packages/${telemetryPkgName}/src/index.ts`],
              },
              "resolveJsonModule": true,
          },
          exclude: ["node_modules", "dist"]
      }),
      {
        type: "file",
        name: ".gitignore",
        content: "# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.\n\n# dependencies\n/node_modules\n/.pnp\n.pnp.js\n.yarn/install-state.gz\n\n# build cache\n.turbo\n\n# build output\ndist\n.next\n\n# misc\n.DS_Store\n*.pem\n\n# debug\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\n\n# local env files\n.env*.local\n\n# Prisma\n.env\n"
      },
      {
        type: "folder",
        name: "apps",
        children: [
          {
            type: "folder",
            name: "api",
            children: [
              ...apiDriverFiles,
              jsonFile("package.json", {
                  name: "api",
                  version: "0.1.0",
                  private: true,
                  scripts: apiDriver.scripts,
                  dependencies: {
                      ...apiDriver.dependencies,
                      [`@${cleanWorkspaceScope}/core`]: "0.1.0",
                      [`@${cleanWorkspaceScope}/${persistencePkgName}`]: "0.1.0",
                      [`@${cleanWorkspaceScope}/${messagingPkgName}`]: "0.1.0",
                      [`@${cleanWorkspaceScope}/${telemetryPkgName}`]: "0.1.0",
                  },
                  devDependencies: apiDriver.devDependencies,
              }),
            ],
          },
          {
            type: "folder",
            name: "frontend",
            children: [
                ...uiDriverFiles,
                jsonFile("package.json", {
                  name: "frontend",
                  version: "0.1.0",
                  private: true,
                  scripts: uiDriver.scripts,
                  dependencies: { ...uiDriver.dependencies, [`@${cleanWorkspaceScope}/core`]: "0.1.0" },
                  devDependencies: uiDriver.devDependencies,
              }),
            ],
          },
        ],
      },
      {
        type: "folder",
        name: "packages",
        children: [
          {
            type: "folder",
            name: "core",
            children: [
              {
                type: "folder",
                name: "src",
                children: [
                  { type: "file", name: "index.ts", content: `export * from './domain';\nexport * from './application';\n`},
                  { type: "folder", name: "domain", children: [ { type: "file", name: "index.ts", content: domainIndexContent }, ...domainFolders, sharedDomainFolder ] },
                  {
                    type: "folder",
                    name: "application",
                    children: [
                      { type: "file", name: "index.ts", content: `export * from './ports';\nexport * from './use-cases';\n` },
                      {
                        type: "folder",
                        name: "ports",
                        children: [
                          { type: "file", name: "index.ts", content: `export * from './inbound';\nexport * from './outbound';\n` },
                          { type: "folder", name: "inbound", children: [ { type: "file", name: "index.ts", content: useCaseNames.map(n => `export * from './${toKebabCase(n)}.port';`).join('\n') }, ...inboundPorts ]},
                          {
                            type: "folder",
                            name: "outbound",
                            children: [
                              { type: "file", name: "index.ts", content: [
                                ...entityNames.map(n => `export * from './${toKebabCase(n + 'Repository')}.port';`),
                                ...externalApiPortNames.map(n => `export * from './${toKebabCase(n + 'Port')}.port';`),
                                `export * from './${toKebabCase('telemetry-port')}.port';`,
                                `export * from './${toKebabCase('messaging-port')}.port';`
                              ].join('\n') },
                              ...outboundRepoPorts,
                              ...outboundExternalPorts,
                              { type: "file", name: "messaging-port.port.ts", content: `// Port for a messaging service\nexport interface IMessagingPort {\n  publish(topic: string, message: any): Promise<void>;\n}\n` },
                              { type: "file", name: "telemetry-port.port.ts", content: `// Port for a telemetry service\nexport interface ITelemetryPort {\n  trackEvent(name: string, properties: Record<string, any>): Promise<void>;\n  trackException(error: Error): Promise<void>;\n}\n` },
                            ]
                          },
                        ]
                      },
                      { type: "folder", name: "use-cases", children: [ { type: "file", name: "index.ts", content: useCaseNames.map(n => `export * from './${toKebabCase(n)}.use-case';`).join('\n') }, ...useCaseImpls ] },
                    ]
                  },
                ]
              },
              jsonFile("package.json", { 
                name: `@${cleanWorkspaceScope}/core`, 
                version: "0.1.0", 
                main: "dist/index.js", 
                types: "dist/index.d.ts", 
                private: true, 
                scripts: { build: "tsc -p tsconfig.build.json", lint: "eslint .", test: "jest" }, 
                devDependencies: { typescript: "^5.4.5" },
                exports: {
                  ".": {
                    "require": "./dist/index.js",
                    "types": "./dist/index.d.ts"
                  },
                  "./application": {
                    "require": "./dist/application/index.js",
                    "types": "./dist/application/index.d.ts"
                  },
                  "./domain": {
                    "require": "./dist/domain/index.js",
                    "types": "./dist/domain/index.d.ts"
                  }
                }
              }),
              jsonFile("tsconfig.json", { extends: "../../tsconfig.base.json", compilerOptions: { outDir: "./dist" }, include: ["src"] }),
              jsonFile("tsconfig.build.json", { extends: "./tsconfig.json", compilerOptions: { declaration: true, declarationMap: true, sourceMap: true, composite: true } }),
            ],
          },
          {
            type: "folder",
            name: persistencePkgName,
            children: [
              ...prismaSchemaFile,
              { type: "folder", name: "src", children: [
                  { type: "file", name: "index.ts", content: entityNames.map(name => `export * from './${toKebabCase(name)}-repository.adapter';`).join('\n') },
                  ...persistenceAdapterFiles,
              ]},
              jsonFile("package.json", {
                  name: `@${cleanWorkspaceScope}/${persistencePkgName}`, version: "0.1.0", private: true, main: "dist/index.js", types: "dist/index.d.ts",
                  scripts: { build: "tsc -p tsconfig.build.json", lint: "eslint .", test: "jest", ...(persistenceAdapter === 'Prisma' && { "db:generate": "prisma generate" }) },
                  dependencies: { ...persistenceChoice.deps, [`@${cleanWorkspaceScope}/core`]: "0.1.0" },
                  devDependencies: { ...persistenceChoice.devDeps, typescript: "^5.4.5" }
              }),
              jsonFile("tsconfig.json", { extends: "../../tsconfig.base.json", compilerOptions: { outDir: "./dist" }, include: ["src"] }),
              jsonFile("tsconfig.build.json", { extends: "./tsconfig.json", compilerOptions: { declaration: true, declarationMap: true, sourceMap: true, composite: true } }),
            ],
          },
          {
            type: "folder",
            name: messagingPkgName,
            children: [
              { type: "folder", name: "src", children: [
                  { type: "file", name: "index.ts", content: `export * from './${toKebabCase(messagingAdapter)}.adapter';\n` },
                  messagingChoice.adapterFile()
              ]},
              jsonFile("package.json", { name: `@${cleanWorkspaceScope}/${messagingPkgName}`, version: "0.1.0", private: true, main: "dist/index.js", types: "dist/index.d.ts", scripts: { build: "tsc -p tsconfig.build.json", lint: "eslint .", test: "jest" }, dependencies: { ...messagingChoice.deps, [`@${cleanWorkspaceScope}/core`]: "0.1.0" }, devDependencies: { ...messagingChoice.devDeps, typescript: "^5.4.5" } }),
              jsonFile("tsconfig.json", { extends: "../../tsconfig.base.json", compilerOptions: { outDir: "./dist" }, include: ["src"] }),
              jsonFile("tsconfig.build.json", { extends: "./tsconfig.json", compilerOptions: { declaration: true, declarationMap: true, sourceMap: true, composite: true } }),
            ],
          },
          {
            type: "folder",
            name: telemetryPkgName,
            children: [
              { type: "folder", name: "src", children: [
                  { type: "file", name: "index.ts", content: `export * from './${toKebabCase(telemetryProvider)}.adapter';\n` },
                  telemetryChoice.adapterFile(cleanWorkspaceScope)
              ]},
              jsonFile("package.json", { name: `@${cleanWorkspaceScope}/${telemetryPkgName}`, version: "0.1.0", private: true, main: "dist/index.js", types: "dist/index.d.ts", scripts: { build: "tsc -p tsconfig.build.json", lint: "eslint .", test: "jest" }, dependencies: { ...telemetryChoice.deps, [`@${cleanWorkspaceScope}/core`]: "0.1.0" }, devDependencies: { ...telemetryChoice.devDeps, typescript: "^5.4.5" } }),
              jsonFile("tsconfig.json", { extends: "../../tsconfig.base.json", compilerOptions: { outDir: "./dist" }, include: ["src"] }),
              jsonFile("tsconfig.build.json", { extends: "./tsconfig.json", compilerOptions: { declaration: true, declarationMap: true, sourceMap: true, composite: true } }),
            ],
          },
          ...externalApiPortNames.map(portName => {
            const pkgName = `adapters-${toKebabCase(portName)}`;
            return {
              type: "folder" as const,
              name: pkgName,
              children: [
                { type: "folder" as const, name: "src", children: [
                  { type: "file" as const, name: "index.ts", content: `export * from './${toKebabCase(portName)}.adapter';` },
                  { type: "file" as const, name: `${toKebabCase(portName)}.adapter.ts`, content: `import type { I${toPascalCase(portName)}Port } from '@${cleanWorkspaceScope}/core/application';\n\n// Adapter for ${portName}\nexport class ${toPascalCase(portName)}Adapter implements I${toPascalCase(portName)}Port {\n  // TODO: Implement ${portName} adapter methods\n}\n` },
                ]},
                jsonFile("package.json", { name: `@${cleanWorkspaceScope}/${pkgName}`, version: "0.1.0", private: true, main: "dist/index.js", types: "dist/index.d.ts", scripts: { build: "tsc -p tsconfig.build.json", lint: "eslint .", test: "jest" }, dependencies: { [`@${cleanWorkspaceScope}/core`]: "0.1.0" }, devDependencies: { typescript: "^5.4.5" } }),
                jsonFile("tsconfig.json", { extends: "../../tsconfig.base.json", compilerOptions: { outDir: "./dist" }, include: ["src"] }),
                jsonFile("tsconfig.build.json", { extends: "./tsconfig.json", compilerOptions: { declaration: true, declarationMap: true, sourceMap: true, composite: true } }),
              ]
            }
          })
        ],
      },
      { type: "folder", name: "tools", children: [
          {
            type: "folder",
            name: "arch-linter",
            children: [
                {
                    type: "folder",
                    name: "src",
                    children: [
                        { type: "file", name: "index.ts", content: archLinterScriptContent },
                        { type: "file", name: "sync.ts", content: archLinterSyncScriptContent }
                    ]
                },
                jsonFile("package.json", {
                    name: "arch-linter",
                    version: "0.1.0",
                    private: true,
                    scripts: { 
                      "lint:arch": "ts-node src/index.ts",
                      "sync": "ts-node src/sync.ts"
                    },
                    dependencies: {
                        "js-yaml": "^4.1.0",
                        "ts-morph": "^22.0.0",
                        "ts-node": "^10.9.2",
                        "typescript": "^5.4.5",
                        "lodash": "^4.17.21"
                    },
                    devDependencies: {
                        "@types/js-yaml": "^4.0.9",
                        "@types/node": "^20.12.12",
                        "@types/lodash": "^4.17.0"
                    }
                }),
                jsonFile("tsconfig.json", {
                    extends: "../../tsconfig.base.json",
                    compilerOptions: {
                        "moduleResolution": "node",
                        "noEmit": true
                    },
                    include: ["src"]
                })
            ]
        }
      ]},
      { type: "folder", name: "config", children: [
          jsonFile("eslint-preset.json", { "extends": ["next/core-web-vitals", "turbo", "prettier"] }),
          jsonFile("tsconfig.json", { "extends": "./tsconfig.base.json" }),
      ] },
    ],
  };

  // Replace workspace:* with 0.1.0 for Yarn v1 compatibility
  const projectString = JSON.stringify(projectData).replace(/workspace:\*/g, '0.1.0');

  return JSON.parse(projectString);
};
