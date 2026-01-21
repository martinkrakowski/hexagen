# **App Name**: HexaGen CLI

## Core Features:

- Project Setup: Sets up the monorepo structure with apps (API, frontend), packages (core, adapters), and config directories, including yarn workspaces and turbo configuration.
- Directory Creation: Creates all necessary directories for a hexagonal architecture including src, domain, application, ports (inbound, outbound), use-cases, and adapter-specific directories.
- File Generation: Generates essential files such as main.ts, app.module.ts, entity files, port definitions, use-case implementations, and adapter implementations within the created directories.
- Dependency Management: Configures package.json files for each application and package with appropriate dependencies (e.g., nestjs, next, react, prisma, googleapis, bullmq) and configures turbo.json for task orchestration.

## Style Guidelines:

- Primary color: HSL(210, 70%, 50%) -> RGB(#3399FF) - A vibrant blue to represent structure and efficiency.
- Background color: HSL(210, 20%, 95%) -> RGB(#F0F8FF) - Light, desaturated blue to provide a clean and calm background.
- Accent color: HSL(180, 60%, 40%) -> RGB(#33CCCC) - Teal provides contrast to primary blue. To indicate process execution or active state.
- Font pairing: 'Space Grotesk' (sans-serif) for headlines and 'Inter' (sans-serif) for body text.
- Simple, geometric icons to represent different parts of the architecture. Avoid skeuomorphism.
- Clean and structured layout that highlights each configuration aspect clearly. Use whitespace effectively to avoid overwhelming the user.
- Subtle transitions to highlight the execution of commands or the setup of new modules to improve user experience.