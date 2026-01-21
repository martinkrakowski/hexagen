
import type { ProjectConfig } from '@/components/project-wizard';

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
    const externalApiNames = (config.externalApiPorts || '').split(',').map(p => p.trim()).filter(Boolean);
    const apiReferences = [
        { path: '../../packages/core' },
        { path: `../../packages/adapters-${toKebabCase(config.persistenceAdapter)}` },
        { path: `../../packages/adapters-${toKebabCase(config.messagingAdapter)}` },
        { path: `../../packages/adapters-${toKebabCase(config.telemetryProvider)}` },
        ...externalApiNames.map(name => ({
            path: `../../packages/adapters-${toKebabCase(name)}`
        }))
    ];

    return {
    'src/main.ts': `import { NestFactory } from '@nestjs/core';\nimport { AppModule } from './app.module';\n\nasync function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3001);\n  console.log('NestJS API listening on http://localhost:3001');\n}\nbootstrap();\n`,
    'src/app.module.ts': `import { Module } from '@nestjs/common';\nimport { AppController } from './controllers/app.controller';\n\n@Module({\n  imports: [],\n  controllers: [AppController],\n  providers: [],\n})\nexport class AppModule {}\n`,
    'src/controllers/app.controller.ts': `import { Controller, Get } from '@nestjs/common';\n\n@Controller()\nexport class AppController {\n  @Get()\n  getHello(): string {\n    return 'Hello from HexaGen API!';\n  }\n}\n`,
    'src/dtos/.gitkeep': '',
    'src/mappers/.gitkeep': '',
    'src/providers/.gitkeep': '',
    [`src/${toKebabCase(config.contextName)}/.gitkeep`]: '',
    'tsconfig.json': JSON.stringify({ 
        compilerOptions: { 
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
            "skipLibCheck": true,
            "strictNullChecks": false,
            "noImplicitAny": false,
            "strictBindCallApply": false,
            "forceConsistentCasingInFileNames": false,
            "noFallthroughCasesInSwitch": false
        }, 
        include: ["src"],
        references: apiReferences
    }, null, 2),
    'nest-cli.json': JSON.stringify({ collection: "@nestjs/schematics", sourceRoot: "src", compilerOptions: { deleteOutDir: true }}, null, 2),
    'tsconfig.build.json': JSON.stringify({ extends: "./tsconfig.json", exclude: ["node_modules", "test", "dist", "**/*spec.ts"] }, null, 2),
  }},
};
