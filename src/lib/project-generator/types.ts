import type { ProjectConfig } from '@/components/project-wizard/config';
import type { createNaming } from './utils/naming';

export type File = {
  type: 'file';
  name: string;
  content: string;
};

export type Folder = {
  type: 'folder';
  name: string;
  children: ProjectNode[];
};

export type ProjectNode = File | Folder;

export type Naming = ReturnType<typeof createNaming>;
