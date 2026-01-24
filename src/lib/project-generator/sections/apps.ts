
import type { ProjectConfig } from '@/components/project-wizard/config';
import { DRIVER_MAP } from '@/lib/drivers';
import type { Naming, Folder } from '../types';
import { folder, json, createTreeFromTemplate, f } from '../utils/structure';

/**
 * Generates the `apps` folder, containing the API gateway and web UI.
 */
export const generateAppsFolder = (config: ProjectConfig, n: Naming): Folder => {
  const { apiFramework, uiFramework } = config;
  const primaryContextName = n.kebab(config.contextName);

  const apiDriver = DRIVER_MAP[apiFramework];
  const uiDriver = DRIVER_MAP[uiFramework];

  const apiDeps: Record<string, string> = {
    ...apiDriver.dependencies,
    [n.pkg('resources')]: '0.1.0',
    [n.pkg(primaryContextName)]: '0.1.0',
  };

  if (config.messagingAdapter !== 'None') {
    apiDeps[n.pkg('messaging')] = '0.1.0';
  }
  if (config.withBlockchain) {
    apiDeps[n.pkg('provenance')] = '0.1.0';
  }

  const apiGateway = folder(
    'api-gateway',
    ...createTreeFromTemplate(apiDriver.templates(config)),
    f(
      // Override the default index/main file for NestJS to show composition
      apiFramework === 'NestJS' ? 'src/main.ts' : 'DUMMY_FILE_TO_IGNORE.ts',
      `import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
// Example of resolving a use case from another package.
// This will fail until you register the use case and its dependencies in a NestJS module.
// import { ${n.pascal(config.useCases[0])}UseCase } from '${n.pkg(primaryContextName)}';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // const useCase = app.get(${n.pascal(config.useCases[0])}UseCase);
  // console.log('Successfully resolved use case from another package:', useCase);

  await app.listen(3001);
  console.log('API Gateway listening on http://localhost:3001');
}
bootstrap();
`
    ),
    json('package.json', {
      name: 'api-gateway',
      version: '0.1.0',
      private: true,
      scripts: apiDriver.scripts,
      dependencies: apiDeps,
      devDependencies: apiDriver.devDependencies,
    })
  );

  const web = folder(
    'web',
    ...createTreeFromTemplate(uiDriver.templates(config)),
    json('package.json', {
      name: 'web',
      version: '0.1.0',
      private: true,
      scripts: uiDriver.scripts,
      dependencies: { ...uiDriver.dependencies, [n.pkg('resources')]: '0.1.0', [n.pkg(primaryContextName)]: '0.1.0' },
      devDependencies: uiDriver.devDependencies,
    })
  );

  return folder('apps', apiGateway, web);
};
