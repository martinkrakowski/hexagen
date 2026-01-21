
import type { ProjectConfig } from '@/components/project-wizard';

const toPascalCase = (s: string) => s.split(/[\s-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');

export const nextJsDriver = {
  label: 'Next.js',
  type: 'ui',
  dependencies: { next: "14.2.3", react: "^18", "react-dom": "^18" },
  devDependencies: { "@types/react": "^18", "@types/node": "^20", typescript: "^5.4.5" },
  scripts: { dev: "next dev -p 3000", build: "next build", start: "next start", lint: "next lint" },
  templates: (config: ProjectConfig) => ({
    'src/app/page.tsx': `import type { ${toPascalCase(config.entities.split(',')[0])} } from '@${config.workspaceScope}/core/domain';\n\nexport default function Page() {\n  const myEntity: Partial<${toPascalCase(config.entities.split(',')[0])}> = { id: '123' };\n  return <h1>${toPascalCase(config.rootName)} Frontend. Using entity: {myEntity.id}</h1>;\n}`,
    'src/components/.gitkeep': '',
    'src/lib/.gitkeep': '',
    'next.config.mjs': '/** @type {import(\'next\').NextConfig} */\nconst nextConfig = {};\n\nexport default nextConfig;\n',
    'tsconfig.json': JSON.stringify({ 
        compilerOptions: { 
            "target": "es5",
            "lib": [ "dom", "dom.iterable", "esnext" ], 
            "allowJs": true, 
            "skipLibCheck": true, 
            "strict": true, 
            "noEmit": true, 
            "esModuleInterop": true, 
            "module": "esnext", 
            "moduleResolution": "bundler", 
            "resolveJsonModule": true, 
            "isolatedModules": true, 
            "jsx": "preserve", 
            "incremental": true,
            "plugins": [{name: "next"}], 
            "paths": { "@/*": [ "./src/*" ] }
        }, 
        include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"], 
        exclude: [ "node_modules" ],
        references: [{ "path": "../../packages/core" }]
    }, null, 2),
    'next-env.d.ts': '/// <reference types="next" />\n/// <reference types="next/image" />\n'
  }),
};
