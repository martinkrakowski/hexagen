
import type { ProjectConfig } from '@/components/project-wizard';
import { DRIVER_MAP } from './driver-map';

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

  const readmeContent = `
# ${rootName}

This project was generated by **HexaGen CLI**.

This monorepo is structured using a **Hexagonal Architecture** to promote a clean separation of concerns, testability, and maintainability.

## 🚀 Getting Started

1.  **Install dependencies:**
    \`\`\`bash
    yarn install
    \`\`\`

2.  **Run the development servers:**
    This will start the frontend and API applications concurrently.
    \`\`\`bash
    yarn dev
    \`\`\`

3.  **Sync Architecture:**
    If you modify \`.architecture.yaml\` to add new use cases or ports, run the sync script to generate the boilerplate files.
    \`\`\`bash
    yarn sync
    \`\`\`

4.  **Lint the architecture:**
    This will run the architectural linter to ensure your code adheres to the contract defined in \`.architecture.yaml\`.
    \`\`\`bash
    yarn lint:arch
    \`\`\`

## 📂 Project Structure

-   \`apps/\`: Primary (or "driving") adapters. These are the entry points to your application.
    -   \`api\`: The backend server (${apiFramework}).
    -   \`frontend\`: The user interface (${uiFramework}).
-   \`packages/\`: The core hexagon and secondary (or "driven") adapters.
    -   \`core\`: The heart of the application. It contains the business logic and has **zero** external dependencies.
        -   \`domain\`: Entities, Value Objects, and Aggregates.
        -   \`application\`: Use cases (inbound ports) and outbound port interfaces.
    -   \`adapters-*\`: Implementations of the outbound ports defined in \`core\`.
-   \`tools/\`: Supporting tools for the monorepo, such as the architectural linter.
    -   \`arch-linter\`: A script to validate the project's structure against the design contract.
-   \`config/\`: Shared configuration files for tools like ESLint, Prettier, etc.
-   \`turbo.json\`: Defines the monorepo build pipeline.
-   \`package.json\`: Yarn workspace configuration.

## ✨ The "Manifest-First" Workflow

To add a new feature using this setup, you follow a "Manifest-First" workflow. This ensures that your architecture is designed before it is built, and your tooling handles the tedious file creation and barrel management.

Let’s say you want to add an Invoicing feature. Here is the step-by-step process.

### Step 1: Define the Feature in \`.architecture.yaml\`
You must first define the intent of the feature. You’ll likely need a new Entity (the Invoice), a Use Case (GenerateInvoice), and an Outbound Port (the external service that sends it, like Stripe or an Email service).

\`\`\`yaml
core:
  context: task-management
  entities:
    - Task
    - Category
    - User
    - Tag
    - Invoice         # <--- Add this
  use_cases:
    - CreateTask
    - UpdateTaskStatus
    - GetUserTasks
    - DeleteTask
    - GenerateInvoice # <--- Add this
  outbound_ports:
    - TaskRepository
    - CategoryRepository
    - UserRepository
    - TagRepository
    - GoogleCalendarPort
    - SlackPort
    - TelemetryPort
    - MessagingPort
    - InvoicingPort   # <--- Add this
\`\`\`

### Step 2: Sync the Architecture
Run the \`sync\` command from your project root.

\`\`\`bash
yarn sync
\`\`\`

**What the tooling does for you automatically:**

*   **Creates the Entity:** Generates \`packages/core/src/domain/invoice/invoice.entity.ts\`.
*   **Creates the Inbound Port:** Generates \`packages/core/src/application/ports/inbound/generate-invoice.port.ts\`.
*   **Creates the Use Case:** Generates \`packages/core/src/application/use-cases/generate-invoice.use-case.ts\`.
*   **Creates the Outbound Port:** Generates \`packages/core/src/application/ports/outbound/invoicing-port.port.ts\`.
*   **Updates Barrel Files:** Automatically updates all relevant \`index.ts\` files to export these new modules.

### Step 3: Implement the Logic
With the boilerplate in place, you can now focus on writing the actual code:
1.  Fill in the properties of your \`Invoice\` entity.
2.  Implement the business logic inside the \`execute()\` method of the \`GenerateInvoiceUseCase\`.
3.  Build the adapter (e.g., in \`packages/adapters-stripe\`) that implements the \`IInvoicingPort\` interface.
4.  Call the use case from your driver (e.g., an API controller in \`apps/api\`).

### Step 4: Run the Linter (Verification)
After implementing your feature, run the architectural linter to ensure your new code hasn't violated any boundaries (e.g., the core doesn't import from an adapter).

\`\`\`bash
yarn lint:arch
\`\`\`

This workflow keeps your architecture clean, documented, and consistent, because the \`.architecture.yaml\` file is the gatekeeper for all new features.
  `.trim();

  const archLinterScriptContent = `
import * as fs from 'fs';
import { Project, SourceFile } from 'ts-morph';
import * as yaml from 'js-yaml';
import path from 'path';

// --- CONFIGURATION ---
const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');
const MANIFEST_PATH = path.join(ROOT_DIR, '.architecture.yaml');
const CORE_PACKAGE_PATH = path.join(ROOT_DIR, 'packages/core');
const TSCONFIG_PATH = path.join(ROOT_DIR, 'tsconfig.base.json');
// ---

function getKebabCase(s: string) {
    return s.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
        .replace(/[\\s_]+/g, '-')
        .toLowerCase();
}

// Load the architecture manifest
let manifest: any;
try {
  manifest = yaml.load(fs.readFileSync(MANIFEST_PATH, 'utf8'));
} catch (e) {
  console.error(\`❌ Could not load architecture manifest from \${MANIFEST_PATH}\`);
  process.exit(1);
}

// Initialize ts-morph project
const project = new Project({
  tsConfigFilePath: TSCONFIG_PATH,
});

function checkArchitecturalIntegrity() {
  const errors: string[] = [];

  // 1. VALIDATE: All outbound ports in manifest must have a corresponding file.
  const definedPorts: string[] = manifest.core?.outbound_ports || [];
  definedPorts.forEach((portName: string) => {
    const expectedFileName = \`\${getKebabCase(portName)}.port.ts\`;
    const portFile = project.getSourceFile(sf => sf.getFilePath().endsWith(expectedFileName));

    if (!portFile) {
      errors.push(\`Manifest-Code Mismatch: Port "\${portName}" is defined in architecture.yaml, but the corresponding file "\${expectedFileName}" was not found in packages/core.\`);
    }
  });

  // 2. VALIDATE: The "Dependency Inversion" rule. Core cannot import from outside.
  coreFiles.forEach(file => {
    const imports = file.getImportDeclarations();
    imports.forEach(imp => {
      const moduleSpecifier = imp.getModuleSpecifierValue();
      const sourceFile = imp.getModuleSpecifierSourceFile();

      // Check for illegal imports based on path resolution
      if (sourceFile) {
        const modulePath = sourceFile.getFilePath();
        if (!modulePath.startsWith(CORE_PACKAGE_PATH)) {
          // Allow imports from node_modules
          if (!modulePath.includes('/node_modules/')) {
            errors.push(\`Boundary Violation: Core file [\${path.relative(ROOT_DIR, file.getFilePath())}] illegally imports from outside the core: [\${path.relative(ROOT_DIR, modulePath)}].\`);
          }
        }
      } else {
        // Fallback for unresolved modules (e.g. built-in node modules are fine)
        if (moduleSpecifier.startsWith('@') && !moduleSpecifier.startsWith(\`@\${manifest.scope}\`)) {
            // It's likely a scoped package from node_modules, which is okay.
        } else if (moduleSpecifier.startsWith(\`@\${manifest.scope}\`) && moduleSpecifier.includes('adapters-')) {
            errors.push(\`Boundary Violation: Core file [\${path.relative(ROOT_DIR, file.getFilePath())}] has a potential illegal import: "\${moduleSpecifier}".\`);
        }
      }
    });
  });

  // 3. VALIDATE: Placeholder for adapter implementation checks

  // --- REPORTING ---
  if (errors.length > 0) {
    console.error("\\n❌ Architectural Integrity Check Failed. Found violations:\\n");
    errors.forEach(e => console.error(\`  - \${e}\\n\`));
    process.exit(1);
  } else {
    console.log("✅ Architecture is compliant with architecture.yaml.");
  }
}

console.log("Running Architectural Integrity Linter...");
const coreFiles = project.getSourceFiles().filter(f => f.getFilePath().startsWith(CORE_PACKAGE_PATH));
checkArchitecturalIntegrity();
`.trim();

  const archLinterSyncScriptContent = `
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { kebabCase } from 'lodash';

const toPascalCase = (s: string) => s.split(/[\\s-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');

// Helper to ensure a directory exists and create it if not
const ensureDirExists = (dirPath: string) => {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
};

// Helper to update barrel files (index.ts) without creating duplicates
const updateBarrelFile = (barrelPath: string, moduleExportPath: string) => {
    ensureDirExists(path.dirname(barrelPath));
    const exportStatement = \`export * from '\${moduleExportPath}';\\n\`;
    let content = '';
    if (fs.existsSync(barrelPath)) {
        content = fs.readFileSync(barrelPath, 'utf-8');
    }
    if (!content.includes(moduleExportPath)) {
        fs.appendFileSync(barrelPath, exportStatement);
    }
};

function syncArchitecture() {
    console.log('🔄  Synchronizing architecture from manifest...');
    
    const rootDir = path.resolve(__dirname, '..', '..', '..');
    const manifestPath = path.join(rootDir, '.architecture.yaml');
    let manifest: any;

    try {
      manifest = yaml.load(fs.readFileSync(manifestPath, 'utf8'));
    } catch (e) {
      console.error(\`❌ Could not load architecture manifest from \${manifestPath}\`);
      process.exit(1);
    }

    const coreAppPath = path.join(rootDir, 'packages', 'core', 'src', 'application');
    const coreDomainPath = path.join(rootDir, 'packages', 'core', 'src', 'domain');
    
    const useCases = manifest.core.use_cases || [];
    const outboundPorts = manifest.core.outbound_ports || [];
    const entities = manifest.core.entities || [];

    const useCasesDir = path.join(coreAppPath, 'use-cases');
    const inboundPortsDir = path.join(coreAppPath, 'ports', 'inbound');
    const outboundPortsDir = path.join(coreAppPath, 'ports', 'outbound');

    const useCasesBarrel = path.join(useCasesDir, 'index.ts');
    const inboundPortsBarrel = path.join(inboundPortsDir, 'index.ts');
    const outboundPortsBarrel = path.join(outboundPortsDir, 'index.ts');
    const domainBarrel = path.join(coreDomainPath, 'index.ts');
    
    // 1. Sync Use Cases and their corresponding Inbound Ports
    useCases.forEach((useCaseName: string) => {
        const pascalCase = toPascalCase(useCaseName);
        const kebab = kebabCase(useCaseName);

        const useCasePath = path.join(useCasesDir, \`\${kebab}.use-case.ts\`);
        if (!fs.existsSync(useCasePath)) {
            ensureDirExists(useCasesDir);
            const template = \`import type { I\${pascalCase}Port } from '../../ports/inbound/\${kebab}.port';\\n\\n// Concrete implementation of I\${pascalCase}Port\\nexport class \${pascalCase}UseCase implements I\${pascalCase}Port {\\n  constructor() {}\\n\\n  async execute(data: any): Promise<any> {\\n    // TODO: Implement use case logic for \${pascalCase}\\n    console.log('Executing \${useCaseName} use case');\\n    return {};\\n  }\\n}\\n\`;
            fs.writeFileSync(useCasePath, template);
            console.log(\`✨ Generated Use Case: \${path.relative(rootDir, useCasePath)}\`);
        }
        updateBarrelFile(useCasesBarrel, \`./\${kebab}.use-case\`);

        const inboundPortPath = path.join(inboundPortsDir, \`\${kebab}.port.ts\`);
        if (!fs.existsSync(inboundPortPath)) {
            ensureDirExists(inboundPortsDir);
            const template = \`// Port for a use case: \${useCaseName}\\nexport interface I\${pascalCase}Port {\\n  execute(data: any): Promise<any>;\\n}\\n\`;
            fs.writeFileSync(inboundPortPath, template);
            console.log(\`✨ Generated Inbound Port: \${path.relative(rootDir, inboundPortPath)}\`);
        }
        updateBarrelFile(inboundPortsBarrel, \`./\${kebab}.port\`);
    });

    // 2. Sync Outbound Ports
    outboundPorts.forEach((portName: string) => {
        const kebab = kebabCase(portName);
        const portPath = path.join(outboundPortsDir, \`\${kebab}.port.ts\`);
        const interfaceName = \`I\${toPascalCase(portName)}\`;
        
        if (!fs.existsSync(portPath)) {
            ensureDirExists(outboundPortsDir);
            const template = \`// Port for an external service or repository: \${portName}\\nexport interface \${interfaceName} {\\n  // TODO: Define port methods for \${portName}\\n}\\n\`;
            fs.writeFileSync(portPath, template);
            console.log(\`✨ Generated Outbound Port: \${path.relative(rootDir, portPath)}\`);
        }
        updateBarrelFile(outboundPortsBarrel, \`./\${kebab}.port\`);
    });

    // 3. Sync Domain Entities
    entities.forEach((entityName: string) => {
        const pascalCase = toPascalCase(entityName);
        const entityFolderName = entityName.toLowerCase();
        const entityDir = path.join(coreDomainPath, entityFolderName);
        const entityPath = path.join(entityDir, \`\${entityFolderName}.entity.ts\`);

        if (!fs.existsSync(entityPath)) {
            ensureDirExists(entityDir);
            const template = \`export class \${pascalCase} {\\n  constructor(\\n    public readonly id: string,\\n    // TODO: Add entity properties for \${pascalCase}\\n  ) {}\\n}\\n\`;
            fs.writeFileSync(entityPath, template);
            console.log(\`✨ Generated Entity: \${path.relative(rootDir, entityPath)}\`);
        }
        
        updateBarrelFile(domainBarrel, \`./\${entityFolderName}/\${entityFolderName}.entity\`);
    });

    console.log('✅  Sync complete.');
}

syncArchitecture();
`.trim();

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
                                `export * from './${toKebabCase('telemetryPort')}.port';`,
                                `export * from './${toKebabCase('messagingPort')}.port';`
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



    

    

