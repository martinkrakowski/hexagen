
import type { ProjectConfig } from '@/components/project-wizard/config';

export const angularDriver = {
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
    'vite.config.ts': `import { defineConfig } from 'vite';\nimport angular from '@analogjs/vite-plugin-angular';\n\nexport default defineConfig({\n  plugins: [angular()],\n  server: { port: 3000 },\n});\n`,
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
};
