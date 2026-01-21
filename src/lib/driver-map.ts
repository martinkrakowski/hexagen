
import type { ProjectConfig } from '@/components/project-wizard';

const toPascalCase = (s: string) => s.split(/[\s-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
const toKebabCase = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();


// --- START OF DRIVER MAP ---

export const DRIVER_MAP = {
  // --- UI DRIVERS ---
  'Next.js': {
    label: 'Next.js',
    type: 'ui',
    dependencies: { next: "14.2.3", react: "^18", "react-dom": "^18" },
    devDependencies: { "@types/react": "^18", "@types/node": "^20", typescript: "^5.4.5" },
    scripts: { dev: "next dev", build: "next build", start: "next start", lint: "next lint" },
    templates: (config: ProjectConfig) => ({
      'src/app/page.tsx': `import type { ${toPascalCase(config.entities.split(',')[0])} } from '@${config.workspaceScope}/core/domain';\n\nexport default function Page() {\n  const myEntity: Partial<${toPascalCase(config.entities.split(',')[0])}> = { id: '123' };\n  return <h1>${toPascalCase(config.rootName)} Frontend. Using entity: {myEntity.id}</h1>;\n}`,
      'src/components/.gitkeep': '',
      'src/lib/.gitkeep': '',
      'next.config.mjs': '/** @type {import(\'next\').NextConfig} */\nconst nextConfig = {};\n\nexport default nextConfig;\n',
      'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json", compilerOptions: { plugins: [{name: "next"}], "paths": { "@/*": [ "./src/*" ] }, "lib": [ "dom", "dom.iterable", "esnext" ], "allowJs": true, "skipLibCheck": true, "strict": true, "noEmit": true, "esModuleInterop": true, "module": "esnext", "moduleResolution": "bundler", "resolveJsonModule": true, "isolatedModules": true, "jsx": "preserve", "incremental": true }, include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"], "exclude": [ "node_modules" ] }, null, 2),
      'next-env.d.ts': '/// <reference types="next" />\n/// <reference types="next/image" />\n'
    }),
  },
  'Remix': {
    label: 'Remix',
    type: 'ui',
    dependencies: { '@remix-run/node': '^2.9.2', '@remix-run/react': '^2.9.2', 'isbot': '^5.1.9', react: '^18', 'react-dom': '^18' },
    devDependencies: { "@types/react": "^18", "@types/react-dom": "^18", "@remix-run/dev": "^2.9.2", "vite": "^5.2.11", "typescript": "^5.4.5", "vite-tsconfig-paths": "^4.3.2" },
    scripts: { dev: "remix vite:dev", build: 'remix vite:build', start: 'remix-serve ./build/server/index.js' },
    templates: (config: ProjectConfig) => ({
      'vite.config.ts': `import { vitePlugin as remix } from "@remix-run/dev";\nimport { defineConfig } from "vite";\nimport tsconfigPaths from "vite-tsconfig-paths";\n\nexport default defineConfig({\n  plugins: [remix(), tsconfigPaths()],\n});\n`,
      'app/root.tsx': `import { Links, Meta, Outlet, Scripts, LiveReload } from "@remix-run/react";\n\nexport default function Root() {\n  return (\n    <html lang="en">\n      <head>\n        <meta charSet="utf-8" />\n        <meta name="viewport" content="width=device-width, initial-scale=1" />\n        <Meta />\n        <Links />\n      </head>\n      <body>\n        <h1>Remix Frontend</h1>\n        <Outlet />\n        <LiveReload />\n        <Scripts />\n      </body>\n    </html>\n  );\n}`,
      'app/routes/_index.tsx': `import type { MetaFunction } from "@remix-run/node";\n\nexport const meta: MetaFunction = () => {\n  return [\n    { title: "New Remix App" },\n    { name: "description", content: "Welcome to Remix!" },\n  ];\n};\n\nexport default function Index() {\n  return (\n    <div>\n      <h2>Welcome to Remix</h2>\n    </div>\n  );\n}`,
      'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json", include: ["app", "vite.config.ts"], compilerOptions: { jsx: 'react-jsx', "module": "ESNext", "moduleResolution": "Bundler", "allowSyntheticDefaultImports": true, "noEmit": true, "allowJs": true, "forceConsistentCasingInFileNames": true, "strict": true } }, null, 2),
      'remix.env.d.ts': '/// <reference types="@remix-run/dev" />\n/// <reference types="@remix-run/node" />\n'
    }),
  },
  'React Router 7': {
    label: 'React Router 7',
    type: 'ui',
    dependencies: { react: '^18.3.1', 'react-dom': '^18.3.1', 'react-router-dom': '^6.23.1' },
    devDependencies: { '@types/react': '^18', '@types/react-dom': '^18', vite: '^5.2.11', '@vitejs/plugin-react': '^4.3.0', 'esbuild': '^0.21.4', typescript: '^5.4.5' },
    scripts: { dev: 'vite', build: 'vite build', start: 'vite preview' },
    templates: (config: ProjectConfig) => ({
      'vite.config.ts': `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\n// https://vitejs.dev/config/\nexport default defineConfig({\n  plugins: [react()],\n  server: { port: 3000 }\n})`,
      'src/main.tsx': `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport { createBrowserRouter, RouterProvider, Route, createRoutesFromElements, Link, Outlet } from 'react-router-dom';\n\nconst router = createBrowserRouter(\n  createRoutesFromElements(\n    <Route path="/" element={<Root />}>\n      <Route index element={<Home />} />\n      <Route path="about" element={<About />} />\n    </Route>\n  )\n);\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <RouterProvider router={router} />\n  </React.StrictMode>\n);\n\nfunction Root() {\n  return (\n    <div>\n      <h1>React Router 7 Frontend</h1>\n      <nav>\n        <Link to="/">Home</Link> | <Link to="/about">About</Link>\n      </nav>\n      <hr />\n      <main>\n        <Outlet />\n      </main>\n    </div>\n  )\n}\n\nfunction Home() {\n  return <h2>Home Page</h2>;\n}\n\nfunction About() {\n  return <h2>About Page</h2>;\n}`,
      'index.html': `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <title>React Router App</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>`,
      'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json", compilerOptions: { module: 'ESNext', target: 'ESNext', lib: ['DOM', 'DOM.Iterable', 'ESNext'], jsx: 'react-jsx', "moduleResolution": "bundler" }, include: ["src", "vite.config.ts"] }, null, 2),
    }),
  },
  'Vue.js': {
    label: 'Vue.js',
    type: 'ui',
    dependencies: { vue: '^3.4.27' },
    devDependencies: { "@vitejs/plugin-vue": "^5.0.4", vite: '^5.2.11', typescript: '^5.4.5', 'vue-tsc': '^2.0.19' },
    scripts: { dev: 'vite', build: 'vue-tsc && vite build', preview: 'vite preview' },
    templates: (config: ProjectConfig) => ({
      'vite.config.ts': `import { defineConfig } from 'vite'\nimport vue from '@vitejs/plugin-vue'\n\n// https://vitejs.dev/config/\nexport default defineConfig({\n  plugins: [vue()],\n})\n`,
      'index.html': `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1.0">\n    <title>Vue App</title>\n  </head>\n  <body>\n    <div id="app"></div>\n    <script type="module" src="/src/main.ts"></script>\n  </body>\n</html>\n`,
      'src/main.ts': `import { createApp } from 'vue'\nimport App from './App.vue'\n\ncreateApp(App).mount('#app')\n`,
      'src/App.vue': `<template>\n  <h1>${config.rootName} Vue Frontend</h1>\n</template>\n`,
      'src/vite-env.d.ts': '/// <reference types="vite/client" />\n',
      'tsconfig.json': JSON.stringify({
        "extends": "../../tsconfig.base.json",
        "compilerOptions": {
          "target": "ESNext",
          "useDefineForClassFields": true,
          "module": "ESNext",
          "moduleResolution": "bundler",
          "strict": true,
          "jsx": "preserve",
          "resolveJsonModule": true,
          "isolatedModules": true,
          "esModuleInterop": true,
          "lib": ["ESNext", "DOM"],
          "skipLibCheck": true,
          "noEmit": true,
          "paths": {
            "@/*": ["./src/*"]
          }
        },
        "include": ["src/**/*.ts", "src/**/*.d.ts", "src/**/*.tsx", "src/**/*.vue"],
        "references": [{ "path": "./tsconfig.node.json" }]
      }, null, 2),
      'tsconfig.node.json': JSON.stringify({
        "extends": "../../tsconfig.base.json",
        "compilerOptions": {
          "composite": true,
          "skipLibCheck": true,
          "module": "ESNext",
          "moduleResolution": "bundler",
          "allowSyntheticDefaultImports": true,
          "strict": true
        },
        "include": ["vite.config.ts"]
      }, null, 2),
    }),
  },
  'Angular': {
    label: 'Angular',
    type: 'ui',
    dependencies: { 
        '@angular/common': '^18.0.0',
        '@angular/core': '^18.0.0',
        '@angular/forms': '^18.0.0',
        '@angular/platform-browser': '^18.0.0',
        '@angular/router': '^18.0.0',
        'rxjs': '^7.8.0',
        'zone.js': '~0.14.0'
     },
    devDependencies: { 
        "vite": "^5.2.11", 
        "typescript": "^5.4.5",
        "@analogjs/vite-plugin-angular": "^1.2.0"
    },
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    templates: (config: ProjectConfig) => ({
      'vite.config.ts': `import { defineConfig } from 'vite';\nimport angular from '@analogjs/vite-plugin-angular';\n\nexport default defineConfig({\n  plugins: [angular()],\n});\n`,
      'index.html': `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>Angular App</title>\n  <base href="/">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n</head>\n<body>\n  <app-root></app-root>\n  <script type="module" src="/src/main.ts"></script>\n</body>\n</html>\n`,
      'src/main.ts': `import 'zone.js/dist/zone';\nimport { bootstrapApplication } from '@angular/platform-browser';\nimport { AppComponent } from './app/app.component';\nimport { appConfig } from './app/app.config';\n\nbootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));\n`,
      'src/app/app.component.ts': `import { Component } from '@angular/core';\nimport { RouterOutlet } from '@angular/router';\n\n@Component({\n  selector: 'app-root',\n  standalone: true,\n  imports: [RouterOutlet],\n  template: '<h1>${config.rootName} Angular Frontend</h1><router-outlet />',\n})\nexport class AppComponent {}\n`,
      'src/app/app.config.ts': `import { ApplicationConfig } from '@angular/core';\nimport { provideRouter } from '@angular/router';\nimport { appRoutes } from './app.routes';\n\nexport const appConfig: ApplicationConfig = {\n  providers: [provideRouter(appRoutes)],\n};\n`,
      'src/app/app.routes.ts': `import { Routes } from '@angular/router';\n\nexport const appRoutes: Routes = [];\n`,
      'tsconfig.json': JSON.stringify({
        "extends": "../../tsconfig.base.json",
        "compilerOptions": {
          "useDefineForClassFields": false,
          "esModuleInterop": true,
          "target": "ES2022",
          "module": "ES2022",
          "lib": ["ES2022", "DOM"],
          "moduleResolution": "node",
          "experimentalDecorators": true,
        },
        "files": [
          "src/main.ts"
        ],
        "include": [
          "src/**/*.d.ts"
        ]
      }, null, 2),
    }),
  },
  // --- API DRIVERS ---
  'NestJS': {
    label: 'NestJS',
    type: 'api',
    dependencies: { '@nestjs/common': '^10.3.8', '@nestjs/core': '^10.3.8', '@nestjs/platform-express': '^10.3.8', 'reflect-metadata': '^0.2.2', 'rxjs': '^7.8.1' },
    devDependencies: { '@nestjs/cli': '^10.3.2', '@nestjs/schematics': '^10.1.1', 'ts-loader': '^9.5.1', 'tsconfig-paths': '^4.2.0', 'source-map-support': '^0.5.21' },
    scripts: { dev: "nest start --watch", build: "nest build", start: "nest start", lint: "eslint .", test: "jest" },
    templates: (config: ProjectConfig) => ({
      'src/main.ts': `import { NestFactory } from '@nestjs/core';\nimport { AppModule } from './app.module';\n\nasync function bootstrap() {\n  const app = await NestFactory.create(AppModule);\n  await app.listen(3001);\n  console.log('NestJS API listening on http://localhost:3001');\n}\nbootstrap();\n`,
      'src/app.module.ts': `import { Module } from '@nestjs/common';\nimport { AppController } from './controllers/app.controller';\n\n@Module({\n  imports: [],\n  controllers: [AppController],\n  providers: [],\n})\nexport class AppModule {}\n`,
      'src/controllers/app.controller.ts': `import { Controller, Get } from '@nestjs/common';\n\n@Controller()\nexport class AppController {\n  @Get()\n  getHello(): string {\n    return 'Hello from HexaGen API!';\n  }\n}\n`,
      'src/dtos/.gitkeep': '',
      'src/mappers/.gitkeep': '',
      'src/providers/.gitkeep': '',
      [`src/${toKebabCase(config.contextName)}/.gitkeep`]: '',
      'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json", compilerOptions: { outDir: "./dist", "declaration": false }, include: ["src"] }, null, 2),
      'nest-cli.json': JSON.stringify({ collection: "@nestjs/schematics", sourceRoot: "src", compilerOptions: { deleteOutDir: true }}, null, 2),
      'tsconfig.build.json': JSON.stringify({ extends: "./tsconfig.json", exclude: ["node_modules", "test", "dist", "**/*spec.ts"] }, null, 2),
    }),
  },
  'Fastify': {
    label: 'Fastify',
    type: 'api',
    dependencies: { fastify: '^4.27.0', '@fastify/autoload': '^5.9.0' },
    devDependencies: { 'fastify-cli': '^6.1.1' },
    scripts: { dev: 'fastify start -w -l info -P app.js', build: 'echo "No build step for Fastify"', test: 'echo "No tests configured"' },
    templates: (config: ProjectConfig) => ({
      'app.js': `import Fastify from 'fastify'\nimport autoload from '@fastify/autoload'\nimport { fileURLToPath } from 'url'\nimport { dirname, join } from 'path'\n\nconst __dirname = dirname(fileURLToPath(import.meta.url));\n\nexport default async function (fastify, opts) {\n  fastify.register(autoload, {\n    dir: join(__dirname, 'routes')\n  })\n}\n`,
      'routes/root.js': `export default async function (fastify, opts) {\n  fastify.get('/', async function (request, reply) {\n    return { root: true }\n  })\n}\n`,
      'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json" }, null, 2),
    }),
  },
  'Express': {
    label: 'Express',
    type: 'api',
    dependencies: { express: '^4.19.2' },
    devDependencies: { '@types/express': '^4.17.21', '@types/node': '^20.12.12', 'ts-node': '^10.9.2' },
    scripts: { dev: 'ts-node server.ts' },
    templates: (config: ProjectConfig) => ({
      'server.ts': `import express from 'express';\nconst app = express();\nconst port = 3001;\n\napp.get('/', (req, res) => {\n  res.send('Hello from Express!');\n});\n\napp.listen(port, () => {\n  console.log(\`Express API listening at http://localhost:\${port}\`);\n});\n`,
      'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json" }, null, 2),
    }),
  }
} as const;

// --- END OF DRIVER MAP ---
