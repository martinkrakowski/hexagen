
export const fastifyDriver = {
  label: 'Fastify',
  type: 'api',
  dependencies: { fastify: '^4.27.0', '@fastify/autoload': '^5.9.0' },
  devDependencies: { 'fastify-cli': '^6.1.1' },
  scripts: { dev: 'fastify start -w -l info -P app.js', build: 'echo "No build step for Fastify"', test: 'echo "No tests configured"' },
  templates: () => ({
    'app.js': `import Fastify from 'fastify'\nimport autoload from '@fastify/autoload'\nimport { fileURLToPath } from 'url'\nimport { dirname, join } from 'path'\n\nconst __dirname = dirname(fileURLToPath(import.meta.url));\n\nexport default async function (fastify, opts) {\n  fastify.register(autoload, {\n    dir: join(__dirname, 'routes')\n  })\n}\n`,
    'routes/root.js': `export default async function (fastify, opts) {\n  fastify.get('/', async function (request, reply) {\n    return { root: true }\n  })\n}\n`,
    'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json" }, null, 2),
  }),
};
