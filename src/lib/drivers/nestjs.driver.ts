
import type { ProjectConfig } from '@/components/project-wizard/config';

// Helper function to convert to kebab-case
const toKebabCase = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
    
export const nestjsDriver = {
  label: 'NestJS',
  type: 'api',
  dependencies: { '@nestjs/common': '^10.3.8', '@nestjs/core': '^10.3.8', '@nestjs/platform-express': '^10.3.8', 'reflect-metadata': '^0.2.2', 'rxjs': '^7.8.1' },
  devDependencies: { '@nestjs/cli': '^10.3.2', '@nestjs/schematics': '^10.1.1', 'ts-loader': '^9.5.1', 'tsconfig-paths': '^4.2.0', 'source-map-support': '^0.5.21' },
  scripts: { dev: "nest start --watch", build: "nest build", start: "nest start", lint: "eslint .", test: "jest" },
  templates: (config: ProjectConfig) => {
    const primaryContextName = toKebabCase(config.contextName);
    
    const references = [
      { path: `../../packages/${primaryContextName}` },
      { path: `../../packages/resources` },
    ];
    if (config.messagingAdapter !== 'None') {
      references.push({ path: '../../packages/messaging' });
    }
    if (config.withBlockchain) {
      references.push({ path: '../../packages/provenance' });
    }

    return {
    'src/main.ts': `import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3001);
  console.log('NestJS API listening on http://localhost:3001');
}
bootstrap();
`,
    'src/app.module.ts': `import { Module } from '@nestjs/common';
import { AppController } from './controllers/app.controller';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}\n`,
    'src/controllers/app.controller.ts': `import { Controller, Get } from '@nestjs/common';\n\n@Controller()\nexport class AppController {\n  @Get()\n  getHello(): string {\n    return 'Hello from HexaGen API!';\n  }\n}\n`,
    'src/dtos/.gitkeep': '',
    'src/mappers/.gitkeep': '',
    'src/providers/.gitkeep': '',
    [`src/${toKebabCase(config.contextName)}/.gitkeep`]: '',
    'tsconfig.json': JSON.stringify({ 
        "extends": "../../tsconfig.base.json",
        "compilerOptions": {
            "module": "commonjs",
            "declaration": true,
            "removeComments": true,
            "emitDecoratorMetadata": true,
            "experimentalDecorators": true,
            "allowSyntheticDefaultImports": true,
            "target": "es2021",
            "sourceMap": true,
            "outDir": "./dist",
            "baseUrl": "./",
            "incremental": true,
            "skipLibCheck": true
        },
        "include": ["src"],
        "references": references
    }, null, 2),
    'nest-cli.json': JSON.stringify({ collection: "@nestjs/schematics", sourceRoot: "src", compilerOptions: { deleteOutDir: true }}, null, 2),
  }},
};
