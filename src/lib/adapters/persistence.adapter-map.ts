
const toPascalCase = (s: string) => s.split(/[\s-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
const toKebabCase = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();

export const persistenceAdapterMap = {
  'In-memory': {
    deps: {},
    devDeps: {},
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';\nimport { ${toPascalCase(name)} } from '@${orgScope}/core/domain';\n\n// In-memory implementation of I${toPascalCase(name)}Repository (for testing or simple use cases)\nexport class ${toPascalCase(name)}RepositoryAdapter implements I${toPascalCase(name)}Repository {\n  private store = new Map<string, ${toPascalCase(name)}>();\n\n  async save(entity: ${toPascalCase(name)}): Promise<void> {\n    this.store.set(entity.id, entity);\n    console.log('Saved in-memory:', entity);\n  }\n\n  async findById(id: string): Promise<${toPascalCase(name)} | null> {\n    const entity = this.store.get(id) || null;\n    console.log('Found in-memory:', entity);\n    return entity;\n  }\n}\n`
    })
  },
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
