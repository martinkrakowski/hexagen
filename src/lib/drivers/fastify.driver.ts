
export const fastifyDriver = {
  label: 'Fastify',
  type: 'api',
  dependencies: { fastify: '^4.27.0', '@fastify/autoload': '^5.9.0' },
  devDependencies: { 'fastify-cli': '^6.1.1' },
  scripts: { dev: 'fastify start -w -l info -P app.js -p 3001', build: 'echo "No build step for Fastify"', test: 'echo "No tests configured"' },
  templates: () => ({
    'app.js': `'use strict'

const path = require('path')
const AutoLoad = require('@fastify/autoload')

module.exports = function (fastify, opts, done) {
  fastify.register(AutoLoad, {
    dir: path.join(__dirname, 'routes'),
    options: Object.assign({}, opts)
  })
  done()
}
`,
    'routes/root.js': `'use strict'

module.exports = async function (fastify, opts) {
  fastify.get('/', async function (request, reply) {
    return { root: true }
  })
}
`,
    'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json" }, null, 2),
  }),
};
