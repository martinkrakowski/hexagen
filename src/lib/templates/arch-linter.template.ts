
export const archLinterScriptContent = `
import * as fs from 'fs';
import { Project, SourceFile } from 'ts-morph';
import * as yaml from 'js-yaml';
import path from 'path';

// --- CONFIGURATION ---
const ROOT_DIR = path.resolve(__dirname, '..', '..', '..');
const MANIFEST_PATH = path.join(ROOT_DIR, '.architecture.yaml');
const CORE_PACKAGE_PATH = path.join(ROOT_DIR, 'packages/core');
const TSCONFIG_PATH = path.join(ROOT_DIR, 'tsconfig.base.json');
// ---

function getKebabCase(s: string) {
    return s.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
        .replace(/[\\s_]+/g, '-')
        .toLowerCase();
}

// Load the architecture manifest
let manifest: any;
try {
  manifest = yaml.load(fs.readFileSync(MANIFEST_PATH, 'utf8'));
} catch (e) {
  console.error(\`❌ Could not load architecture manifest from \${MANIFEST_PATH}\`);
  process.exit(1);
}

// Initialize ts-morph project
const project = new Project({
  tsConfigFilePath: TSCONFIG_PATH,
});

function checkArchitecturalIntegrity() {
  const errors: string[] = [];

  // 1. VALIDATE: All outbound ports in manifest must have a corresponding file.
  const definedPorts: string[] = manifest.core?.outbound_ports || [];
  definedPorts.forEach((portName: string) => {
    const expectedFileName = \`\${getKebabCase(portName)}.port.ts\`;
    const portFile = project.getSourceFile(sf => sf.getFilePath().endsWith(expectedFileName));

    if (!portFile) {
      errors.push(\`Manifest-Code Mismatch: Port "\${portName}" is defined in architecture.yaml, but the corresponding file "\${expectedFileName}" was not found in packages/core.\`);
    }
  });

  // 2. VALIDATE: The "Dependency Inversion" rule. Core cannot import from outside.
  coreFiles.forEach(file => {
    const imports = file.getImportDeclarations();
    imports.forEach(imp => {
      const moduleSpecifier = imp.getModuleSpecifierValue();
      const sourceFile = imp.getModuleSpecifierSourceFile();

      // Check for illegal imports based on path resolution
      if (sourceFile) {
        const modulePath = sourceFile.getFilePath();
        if (!modulePath.startsWith(CORE_PACKAGE_PATH)) {
          // Allow imports from node_modules
          if (!modulePath.includes('/node_modules/')) {
            errors.push(\`Boundary Violation: Core file [\${path.relative(ROOT_DIR, file.getFilePath())}] illegally imports from outside the core: [\${path.relative(ROOT_DIR, modulePath)}].\`);
          }
        }
      } else {
        // Fallback for unresolved modules (e.g. built-in node modules are fine)
        if (moduleSpecifier.startsWith('@') && !moduleSpecifier.startsWith(\`@\${manifest.scope}\`)) {
            // It's likely a scoped package from node_modules, which is okay.
        } else if (moduleSpecifier.startsWith(\`@\${manifest.scope}\`) && moduleSpecifier.includes('adapters-')) {
            errors.push(\`Boundary Violation: Core file [\${path.relative(ROOT_DIR, file.getFilePath())}] has a potential illegal import: "\${moduleSpecifier}".\`);
        }
      }
    });
  });

  // 3. VALIDATE: Placeholder for adapter implementation checks

  // --- REPORTING ---
  if (errors.length > 0) {
    console.error("\\n❌ Architectural Integrity Check Failed. Found violations:\\n");
    errors.forEach(e => console.error(\`  - \${e}\\n\`));
    process.exit(1);
  } else {
    console.log("✅ Architecture is compliant with architecture.yaml.");
  }
}

console.log("Running Architectural Integrity Linter...");
const coreFiles = project.getSourceFiles().filter(f => f.getFilePath().startsWith(CORE_PACKAGE_PATH));
checkArchitecturalIntegrity();
`.trim();
