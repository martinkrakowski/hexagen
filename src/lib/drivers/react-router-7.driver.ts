
export const reactRouter7Driver = {
  label: 'React Router 7',
  type: 'ui',
  dependencies: { react: '^18.3.1', 'react-dom': '^18.3.1', 'react-router-dom': '^6.23.1' },
  devDependencies: { '@types/react': '^18', '@types/react-dom': '^18', vite: '^5.2.11', '@vitejs/plugin-react': '^4.3.0', 'esbuild': '^0.21.4', typescript: '^5.4.5' },
  scripts: { dev: 'vite', build: 'vite build', start: 'vite preview' },
  templates: () => ({
    'vite.config.ts': `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\n\n// https://vitejs.dev/config/\nexport default defineConfig({\n  plugins: [react()],\n  server: { port: 3000 }\n})`,
    'src/main.tsx': `import React from 'react';\nimport ReactDOM from 'react-dom/client';\nimport { createBrowserRouter, RouterProvider, Route, createRoutesFromElements, Link, Outlet } from 'react-router-dom';\n\nconst router = createBrowserRouter(\n  createRoutesFromElements(\n    <Route path="/" element={<Root />}>\n      <Route index element={<Home />} />\n      <Route path="about" element={<About />} />\n    </Route>\n  )\n);\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <RouterProvider router={router} />\n  </React.StrictMode>\n);\n\nfunction Root() {\n  return (\n    <div>\n      <h1>React Router 7 Frontend</h1>\n      <nav>\n        <Link to="/">Home</Link> | <Link to="/about">About</Link>\n      </nav>\n      <hr />\n      <main>\n        <Outlet />\n      </main>\n    </div>\n  )\n}\n\nfunction Home() {\n  return <h2>Home Page</h2>;\n}\n\nfunction About() {\n  return <h2>About Page</h2>;\n}`,
    'index.html': `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <title>React Router App</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>`,
    'tsconfig.json': JSON.stringify({ extends: "../../tsconfig.base.json", compilerOptions: { module: 'ESNext', target: 'ESNext', lib: ['DOM', 'DOM.Iterable', 'ESNext'], jsx: 'react-jsx', "moduleResolution": "bundler" }, include: ["src", "vite.config.ts"] }, null, 2),
  }),
};
