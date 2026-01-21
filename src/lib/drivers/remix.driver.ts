
export const remixDriver = {
  label: 'Remix',
  type: 'ui',
  dependencies: { '@remix-run/node': '^2.9.2', '@remix-run/react': '^2.9.2', 'isbot': '^5.1.9', react: '^18', 'react-dom': '^18' },
  devDependencies: { "@types/react": "^18", "@types/react-dom": "^18", "@remix-run/dev": "^2.9.2", "vite": "^5.2.11", "typescript": "^5.4.5", "vite-tsconfig-paths": "^4.3.2" },
  scripts: { dev: "remix vite:dev", build: 'remix vite:build', start: 'remix-serve ./build/server/index.js' },
  templates: () => ({
    'vite.config.ts': `import { vitePlugin as remix } from "@remix-run/dev";\nimport { defineConfig } from "vite";\nimport tsconfigPaths from "vite-tsconfig-paths";\n\nexport default defineConfig({\n  plugins: [remix(), tsconfigPaths()],\n  server: { port: 3000 },\n});\n`,
    'app/root.tsx': `import { Links, Meta, Outlet, Scripts, LiveReload } from "@remix-run/react";\n\nexport default function Root() {\n  return (\n    <html lang="en">\n      <head>\n        <meta charSet="utf-8" />\n        <meta name="viewport" content="width=device-width, initial-scale=1" />\n        <Meta />\n        <Links />\n      </head>\n      <body>\n        <h1>Remix Frontend</h1>\n        <Outlet />\n        <LiveReload />\n        <Scripts />\n      </body>\n    </html>\n  );\n}`,
    'app/routes/_index.tsx': `import type { MetaFunction } from "@remix-run/node";\n\nexport const meta: MetaFunction = () => {\n  return [\n    { title: "New Remix App" },\n    { name: "description", content: "Welcome to Remix!" },\n  ];\n};\n\nexport default function Index() {\n  return (\n    <div>\n      <h2>Welcome to Remix</h2>\n    </div>\n  );\n}`,
    'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json", include: ["app", "vite.config.ts"], compilerOptions: { jsx: 'react-jsx', "module": "ESNext", "moduleResolution": "Bundler", "allowSyntheticDefaultImports": true, "noEmit": true, "allowJs": true, "forceConsistentCasingInFileNames": true, "strict": true } }, null, 2),
    'remix.env.d.ts': '/// <reference types="@remix-run/dev" />\n/// <reference types="@remix-run/node" />\n'
  }),
};
