
export const archLinterSyncScriptContent = `
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { kebabCase } from 'lodash';

const toPascalCase = (s: string) => s.split(/[\\s-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');

// Helper to ensure a directory exists and create it if not
const ensureDirExists = (dirPath: string) => {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
};

// Helper to update barrel files (index.ts) without creating duplicates
const updateBarrelFile = (barrelPath: string, moduleExportPath: string) => {
    ensureDirExists(path.dirname(barrelPath));
    const exportStatement = \`export * from '\${moduleExportPath}';\\n\`;
    let content = '';
    if (fs.existsSync(barrelPath)) {
        content = fs.readFileSync(barrelPath, 'utf-8');
    }
    if (!content.includes(moduleExportPath)) {
        fs.appendFileSync(barrelPath, exportStatement);
    }
};

function syncArchitecture() {
    console.log('🔄  Synchronizing architecture from manifest...');
    
    const rootDir = path.resolve(__dirname, '..', '..', '..');
    const manifestPath = path.join(rootDir, '.architecture.yaml');
    let manifest: any;

    try {
      manifest = yaml.load(fs.readFileSync(manifestPath, 'utf8'));
    } catch (e) {
      console.error(\`❌ Could not load architecture manifest from \${manifestPath}\`);
      process.exit(1);
    }

    const coreAppPath = path.join(rootDir, 'packages', 'core', 'src', 'application');
    const coreDomainPath = path.join(rootDir, 'packages', 'core', 'src', 'domain');
    
    const useCases = manifest.core.use_cases || [];
    const outboundPorts = manifest.core.outbound_ports || [];
    const entities = manifest.core.entities || [];

    const useCasesDir = path.join(coreAppPath, 'use-cases');
    const inboundPortsDir = path.join(coreAppPath, 'ports', 'inbound');
    const outboundPortsDir = path.join(coreAppPath, 'ports', 'outbound');

    const useCasesBarrel = path.join(useCasesDir, 'index.ts');
    const inboundPortsBarrel = path.join(inboundPortsDir, 'index.ts');
    const outboundPortsBarrel = path.join(outboundPortsDir, 'index.ts');
    const domainBarrel = path.join(coreDomainPath, 'index.ts');
    
    // 1. Sync Use Cases and their corresponding Inbound Ports
    useCases.forEach((useCaseName: string) => {
        const pascalCase = toPascalCase(useCaseName);
        const kebab = kebabCase(useCaseName);

        const useCasePath = path.join(useCasesDir, \`\${kebab}.use-case.ts\`);
        if (!fs.existsSync(useCasePath)) {
            ensureDirExists(useCasesDir);
            const template = \`import type { I\${pascalCase}Port } from '../../ports/inbound/\${kebab}.port';\\n\\n// Concrete implementation of I\${pascalCase}Port\\nexport class \${pascalCase}UseCase implements I\${pascalCase}Port {\\n  constructor() {}\\n\\n  async execute(data: any): Promise<any> {\\n    // TODO: Implement use case logic for \${pascalCase}\\n    console.log('Executing \${useCaseName} use case');\\n    return {};\\n  }\\n}\\n\`;
            fs.writeFileSync(useCasePath, template);
            console.log(\`✨ Generated Use Case: \${path.relative(rootDir, useCasePath)}\`);
        }
        updateBarrelFile(useCasesBarrel, \`./\${kebab}.use-case\`);

        const inboundPortPath = path.join(inboundPortsDir, \`\${kebab}.port.ts\`);
        if (!fs.existsSync(inboundPortPath)) {
            ensureDirExists(inboundPortsDir);
            const template = \`// Port for a use case: \${useCaseName}\\nexport interface I\${pascalCase}Port {\\n  execute(data: any): Promise<any>;\\n}\\n\`;
            fs.writeFileSync(inboundPortPath, template);
            console.log(\`✨ Generated Inbound Port: \${path.relative(rootDir, inboundPortPath)}\`);
        }
        updateBarrelFile(inboundPortsBarrel, \`./\${kebab}.port\`);
    });

    // 2. Sync Outbound Ports
    outboundPorts.forEach((portName: string) => {
        const kebab = kebabCase(portName);
        const portPath = path.join(outboundPortsDir, \`\${kebab}.port.ts\`);
        const interfaceName = \`I\${toPascalCase(portName)}\`;
        
        if (!fs.existsSync(portPath)) {
            ensureDirExists(outboundPortsDir);
            const template = \`// Port for an external service or repository: \${portName}\\nexport interface \${interfaceName} {\\n  // TODO: Define port methods for \${portName}\\n}\\n\`;
            fs.writeFileSync(portPath, template);
            console.log(\`✨ Generated Outbound Port: \${path.relative(rootDir, portPath)}\`);
        }
        updateBarrelFile(outboundPortsBarrel, \`./\${kebab}.port\`);
    });

    // 3. Sync Domain Entities
    entities.forEach((entityName: string) => {
        const pascalCase = toPascalCase(entityName);
        const entityFolderName = entityName.toLowerCase();
        const entityDir = path.join(coreDomainPath, entityFolderName);
        const entityPath = path.join(entityDir, \`\${entityFolderName}.entity.ts\`);

        if (!fs.existsSync(entityPath)) {
            ensureDirExists(entityDir);
            const template = \`export class \${pascalCase} {\\n  constructor(\\n    public readonly id: string,\\n    // TODO: Add entity properties for \${pascalCase}\\n  ) {}\\n}\\n\`;
            fs.writeFileSync(entityPath, template);
            console.log(\`✨ Generated Entity: \${path.relative(rootDir, entityPath)}\`);
        }
        
        updateBarrelFile(domainBarrel, \`./\${entityFolderName}/\${entityFolderName}.entity\`);
    });

    console.log('✅  Sync complete.');
}

syncArchitecture();
`.trim();
