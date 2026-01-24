
import type { ProjectConfig } from '@/components/project-wizard/config';

export const vueJsDriver = {
  label: 'Vue.js',
  type: 'ui',
  dependencies: { vue: '^3.4.27' },
  devDependencies: { "@vitejs/plugin-vue": "^5.0.4", vite: '^5.2.11', typescript: '^5.4.5', 'vue-tsc': '^2.0.19' },
  scripts: { dev: 'vite', build: 'vue-tsc && vite build', preview: 'vite preview' },
  templates: (config: ProjectConfig) => ({
    'vite.config.ts': `import { defineConfig } from 'vite'\nimport vue from '@vitejs/plugin-vue'\n\n// https://vitejs.dev/config/\nexport default defineConfig({\n  plugins: [vue()],\n  server: { port: 3000 },\n})\n`,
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
};
