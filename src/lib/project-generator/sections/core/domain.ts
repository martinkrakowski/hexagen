import type { Naming, File, Folder } from '../../types';
import { f, folder } from '../../utils/structure';

const generateDomainEntity = (entityName: string, n: Naming): Folder => {
  const files: File[] = [
    f(
      `${n.kebab(entityName)}.entity.ts`,
      `export class ${n.pascal(entityName)} {\n  constructor(\n    public readonly id: string,\n    // TODO: Add entity properties\n  ) {}\n}\n`
    ),
  ];

  // Special case for the Task entity to include a status value object.
  if (n.pascal(entityName) === 'Task') {
    files.push(
      f(
        'status.vo.ts',
        `export enum TaskStatus {\n  TODO = 'todo',\n  IN_PROGRESS = 'in-progress',\n  DONE = 'done',\n  CANCELED = 'canceled'\n}\n`
      )
    );
  }

  return folder(n.kebab(entityName), ...files);
};

export const generateDomainPart = (entityNames: string[], n: Naming): Folder => {
  const indexContent = [
    ...entityNames.map(name => `export * from './${n.kebab(name)}/${n.kebab(name)}.entity';`),
    entityNames.some(e => n.pascal(e) === 'Task') ? `export * from './task/status.vo';` : '',
    `export * from './shared/priority.vo';`,
  ].filter(Boolean).join('\n');

  return folder(
    'domain',
    f('index.ts', indexContent),
    ...entityNames.map(name => generateDomainEntity(name, n)),
    folder(
      'shared',
      f(
        'priority.vo.ts',
        `export enum Priority {\n  LOW = 'low',\n  MEDIUM = 'medium',\n  HIGH = 'high'\n}\n`
      )
    )
  );
};
