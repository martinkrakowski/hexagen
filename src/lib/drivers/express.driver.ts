
export const expressDriver = {
  label: 'Express',
  type: 'api',
  dependencies: { express: '^4.19.2' },
  devDependencies: { '@types/express': '^4.17.21', '@types/node': '^20.12.12', 'ts-node': '^10.9.2' },
  scripts: { dev: 'ts-node server.ts' },
  templates: () => ({
    'server.ts': `import express from 'express';\nconst app = express();\nconst port = 3001;\n\napp.get('/', (req, res) => {\n  res.send('Hello from Express!');\n});\n\napp.listen(port, () => {\n  console.log(\`Express API listening at http://localhost:\${port}\`);\n});\n`,
    'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json" }, null, 2),
  }),
};
