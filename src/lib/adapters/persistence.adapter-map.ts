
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
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';
import { ${toPascalCase(name)} } from '@${orgScope}/core/domain';

/**
 * In-memory implementation of the I${toPascalCase(name)}Repository.
 * Useful for local development, testing, or simple use cases without a database.
 */
export class InMemory${toPascalCase(name)}Repository implements I${toPascalCase(name)}Repository {
  private readonly store: Map<string, ${toPascalCase(name)}> = new Map();

  async save(entity: ${toPascalCase(name)}): Promise<void> {
    this.store.set(entity.id, entity);
    console.log(\`[InMemory] Saved ${toKebabCase(name)}: \`, entity);
  }

  async findById(id: string): Promise<${toPascalCase(name)} | null> {
    const entity = this.store.get(id);
    return entity ?? null;
  }
}
`
    })
  },
  Prisma: {
    deps: { '@prisma/client': '^5.13.0' },
    devDeps: { prisma: '^5.13.0' },
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';
import { ${toPascalCase(name)} } from '@${orgScope}/core/domain';

// Prisma implementation of I${toPascalCase(name)}Repository
export class Prisma${toPascalCase(name)}Repository implements I${toPascalCase(name)}Repository {
  // constructor(private readonly prisma: PrismaClient) {}

  async save(entity: ${toPascalCase(name)}): Promise<void> {
    console.log('Saving with Prisma:', entity);
    // TODO: Implement Prisma save logic
  }

  async findById(id: string): Promise<${toPascalCase(name)} | null> {
    console.log('Finding with Prisma:', id);
    // TODO: Implement Prisma findById logic
    return null;
  }
}
`
    })
  },
  TypeORM: {
    deps: { typeorm: '^0.3.20' },
    devDeps: {},
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';
import { ${toPascalCase(name)} } from '@${orgScope}/core/domain';

// TypeORM implementation of I${toPascalCase(name)}Repository
export class TypeORM${toPascalCase(name)}Repository implements I${toPascalCase(name)}Repository {
  async save(entity: ${toPascalCase(name)}): Promise<void> { console.log('Saving with TypeORM:', entity); }
  async findById(id: string): Promise<${toPascalCase(name)} | null> { console.log('Finding with TypeORM:', id); return null; }
}
`
    })
  },
  Mongoose: {
    deps: { mongoose: '^8.3.2' },
    devDeps: {},
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';
import { ${toPascalCase(name)} } from '@${orgScope}/core/domain';

// Mongoose implementation of I${toPascalCase(name)}Repository
export class Mongoose${toPascalCase(name)}Repository implements I${toPascalCase(name)}Repository {
  async save(entity: ${toPascalCase(name)}): Promise<void> { console.log('Saving with Mongoose:', entity); }
  async findById(id: string): Promise<${toPascalCase(name)} | null> { console.log('Finding with Mongoose:', id); return null; }
}
`
    })
  },
  Drizzle: {
    deps: { 'drizzle-orm': '^0.30.10' },
    devDeps: { 'drizzle-kit': '^0.20.17' },
    adapterFile: (orgScope: string, name: string) => ({
        type: "file" as const,
        name: `${toKebabCase(name)}-repository.adapter.ts`,
        content: `import type { I${toPascalCase(name)}Repository } from '@${orgScope}/core/application';
import { ${toPascalCase(name)} } from '@${orgScope}/core/domain';

// Drizzle implementation of I${toPascalCase(name)}Repository
export class Drizzle${toPascalCase(name)}Repository implements I${toPascalCase(name)}Repository {
  async save(entity: ${toPascalCase(name)}): Promise<void> { console.log('Saving with Drizzle:', entity); }
  async findById(id: string): Promise<${toPascalCase(name)} | null> { console.log('Finding with Drizzle:', id); return null; }
}
`
    })
  },
};
