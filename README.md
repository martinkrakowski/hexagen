# HexaGen UI

HexaGen UI is a visual configuration tool designed to simplify and accelerate the creation of production-ready, monorepo projects based on the **Hexagonal Architecture** (also known as Ports and Adapters).

It provides an interactive interface to define your application's structure, from its core domain logic to its external-facing adapters, and then generates all the necessary boilerplate code for you.

## ✨ Core Features

-   **Visual Project Wizard:** A step-by-step wizard to configure every aspect of your architecture:
    -   **Workspace:** Define your project name and monorepo scope.
    -   **Drivers (Primary Adapters):** Choose your UI and API frameworks (e.g., Next.js, NestJS).
    -   **Core Hexagon:** Define your bounded context, entities, and use cases.
    -   **Driven Adapters:** Select your persistence, messaging, and telemetry solutions (e.g., Prisma, BullMQ).
-   **Instant Scaffolding:** Generates a complete, structured Yarn Workspace monorepo.

-   **Interactive File Explorer:** Browse the entire generated project structure and view file contents directly in the UI.
-   **Downloadable Project:** Download the complete project as a `.zip` file, ready for development.
-   **"Contract-First" Tooling:** The generated project includes powerful command-line tools:
    -   **Architectural Linter (`yarn lint:arch`):** Verifies that your codebase adheres to the rules defined in your `.architecture.yaml` manifest, preventing architectural drift.
    -   **Sync Script (`yarn sync`):** Automatically generates boilerplate files (ports, use cases, entities) when you update the manifest, enforcing consistency and saving time.

## 🛠️ Tech Stack

This application is built with,

-   **Framework:** [Next.js](https://nextjs.org/) (with App Router)
-   **Language:** [TypeScript](https://www.typescriptlang.org/)
-   **UI:** [React](https://react.dev/)
-   **Component Library:** [ShadCN UI](https://ui.shadcn.com/)
-   **Styling:** [Tailwind CSS](https://tailwindcss.com/)

## 🚀 Getting Started (Developing HexaGen UI)

To run this project locally for development:

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Run the development server:**
    ```bash
    npm run dev
    ```

3.  Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

You can start editing the main page by modifying `src/app/page.tsx`.
