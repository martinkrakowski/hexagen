import type { ProjectConfig } from '@/components/project-wizard/config';

// Converts a string to PascalCase. e.g., "hello world" -> "HelloWorld"
const pascal = (s: string): string =>
  s.trim().split(/[\s-]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');

// Converts a string to kebab-case. e.g., "HelloWorld" -> "hello-world"
const kebab = (s: string): string =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();

// Converts a string to camelCase. e.g., "hello world" -> "helloWorld"
const camel = (s: string): string => {
    const p = pascal(s);
    return p.charAt(0).toLowerCase() + p.slice(1);
};


/**
 * Creates a naming utility object with helpers for generating conventional
 * names and strings based on the project configuration.
 */
export const createNaming = (config: ProjectConfig) => {
  const projectScope = kebab(config.workspaceScope);

  return {
    projectScope,
    pkg: (name: string) => `@${projectScope}/${kebab(name)}`,
    pascal,
    kebab,
    camel,
  };
};
