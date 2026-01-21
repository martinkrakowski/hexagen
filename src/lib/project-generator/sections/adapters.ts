import type { ProjectConfig } from '@/components/project-wizard';
import { persistenceAdapterMap, messagingAdapterMap, telemetryProviderMap } from '@/lib/adapters';
import type { Naming, Folder } from '../types';
import { folder, json, basePkg, tsconfig } from '../utils/structure';
import { f } from '../utils/structure';

/**
 * Generates all adapter packages (persistence, messaging, telemetry, external APIs).
 */
export const generateAdapterPackages = (config: ProjectConfig, n: Naming): Folder[] => {
  const { entities, persistenceAdapter, messagingAdapter, telemetryProvider, externalApiPorts } = config;
  const entityNames = entities.split(',').map(e => e.trim()).filter(Boolean);
  const externalApiNames = (externalApiPorts || '').split(',').map(p => p.trim()).filter(Boolean);

  const persistence = persistenceAdapterMap[persistenceAdapter];
  const messaging = messagingAdapterMap[messagingAdapter];
  const telemetry = telemetryProviderMap[telemetryProvider];

  const coreRef = [{ path: '../core' }];

  // Persistence package
  const persistencePkg = folder(
    `adapters-${n.kebab(persistenceAdapter)}`,
    ...(persistenceAdapter === 'Prisma'
      ? [
          folder(
            'prisma',
            f(
              'schema.prisma',
              `datasource db {\n  provider = "postgresql"\n  url      = env("DATABASE_URL")\n}\n\ngenerator client {\n  provider = "prisma-client-js"\n}\n\n${entityNames
                .map(
                  name => `model ${n.pascal(name)} {\n  id        String   @id @default(cuid())\n  createdAt DateTime @default(now())\n  updatedAt DateTime @updatedAt\n  // TODO: fields for ${n.pascal(name)}\n}\n`
                )
                .join('\n')}`
            )
          ),
        ]
      : []),
    folder(
      'src',
      f('index.ts', entityNames.map(name => `export * from './${n.kebab(name)}-repository.adapter';`).join('\n')),
      ...entityNames.map(name => persistence.adapterFile(n.cleanScope, name))
    ),
    json(
      'package.json',
      basePkg(
        n.adapter(persistenceAdapter),
        { ...persistence.deps, [n.corePkg()]: 'workspace:*' },
        { ...persistence.devDeps },
        persistenceAdapter === 'Prisma' ? { 'db:generate': 'prisma generate' } : {}
      )
    ),
    json('tsconfig.json', tsconfig(false, coreRef)),
    json('tsconfig.build.json', tsconfig(true))
  );

  // Messaging package
  const messagingPkg = folder(
    `adapters-${n.kebab(messagingAdapter)}`,
    folder(
      'src',
      f('index.ts', `export * from './${n.kebab(messagingAdapter)}.adapter';\n`),
      messaging.adapterFile()
    ),
    json(
      'package.json',
      basePkg(n.adapter(messagingAdapter), { ...messaging.deps, [n.corePkg()]: 'workspace:*' }, { ...messaging.devDeps })
    ),
    json('tsconfig.json', tsconfig(false, coreRef)),
    json('tsconfig.build.json', tsconfig(true))
  );

  // Telemetry package
  const telemetryPkg = folder(
    `adapters-${n.kebab(telemetryProvider)}`,
    folder(
      'src',
      f('index.ts', `export * from './${n.kebab(telemetryProvider)}.adapter';\n`),
      telemetry.adapterFile(n.cleanScope)
    ),
    json(
      'package.json',
      basePkg(n.adapter(telemetryProvider), { ...telemetry.deps, [n.corePkg()]: 'workspace:*' }, { ...telemetry.devDeps })
    ),
    json('tsconfig.json', tsconfig(false, coreRef)),
    json('tsconfig.build.json', tsconfig(true))
  );

  // External API packages
  const externalPkgs = externalApiNames.map(name =>
    folder(
      `adapters-${n.kebab(name)}`,
      folder(
        'src',
        f('index.ts', `export * from './${n.kebab(name)}.adapter';`),
        f(
          `${n.kebab(name)}.adapter.ts`,
          `import type { I${n.pascal(name)}Port } from '${n.corePkg()}/application';\n\nexport class ${n.pascal(name)}Adapter implements I${n.pascal(name)}Port {\n  // TODO: implement adapter methods\n}\n`
        )
      ),
      json('package.json', basePkg(n.adapter(name), { [n.corePkg()]: 'workspace:*' })),
      json('tsconfig.json', tsconfig(false, coreRef)),
      json('tsconfig.build.json', tsconfig(true))
    )
  );

  return [persistencePkg, messagingPkg, telemetryPkg, ...externalPkgs];
};
