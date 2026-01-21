// This file has been refactored into the /project-generator directory.
// This file is now a thin wrapper that re-exports the main generator function
// and its associated types to maintain compatibility with other parts of the application.

export { generateProjectData } from './project-generator/index';
export * from './project-generator/types';
