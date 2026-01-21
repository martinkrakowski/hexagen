
"use client";

import * as React from "react";
import { Folder, FolderOpen, FileJson, FileCode2, GitBranch } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { ProjectNode, File, Folder as FolderType } from "@/lib/project-generator";
import { cn } from "@/lib/utils";

interface FileTreeProps {
  data: ProjectNode;
  onSelectFile: (file: File) => void;
  selectedFile: File | null;
}

interface TreeNodeProps {
  node: ProjectNode;
  onSelectFile: (file: File) => void;
  selectedFile: File | null;
  level: number;
}

const getFileIcon = (fileName: string) => {
  if (fileName.endsWith(".json")) return <FileJson className="h-4 w-4" />;
  if (fileName === ".gitignore") return <GitBranch className="h-4 w-4" />;
  return <FileCode2 className="h-4 w-4" />;
};

const TreeNode: React.FC<TreeNodeProps> = ({ node, onSelectFile, selectedFile, level }) => {
  const [isOpen, setIsOpen] = React.useState(level < 2);

  if (node.type === "folder") {
    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full">
        <CollapsibleTrigger asChild>
          <button className="flex items-center space-x-2 p-1.5 rounded-md hover:bg-muted w-full text-left">
            {isOpen ? <FolderOpen className="h-4 w-4 text-primary" /> : <Folder className="h-4 w-4 text-primary" />}
            <span className="text-sm font-medium">{node.name}</span>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="pl-4">
            {node.children.map((child) => (
              <TreeNode key={child.name} node={child} onSelectFile={onSelectFile} selectedFile={selectedFile} level={level + 1} />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  }

  return (
    <button
      onClick={() => onSelectFile(node)}
      className={cn(
        "flex items-center space-x-2 p-1.5 rounded-md hover:bg-muted w-full text-left",
        selectedFile?.name === node.name && selectedFile?.content === node.content ? "bg-primary/10 text-primary" : ""
      )}
    >
      <div className="w-4 flex-shrink-0">{getFileIcon(node.name)}</div>
      <span className="text-sm truncate">{node.name}</span>
    </button>
  );
};

export const FileTree: React.FC<FileTreeProps> = ({ data, onSelectFile, selectedFile }) => {
  if (data.type === 'file') {
    return <TreeNode node={data} onSelectFile={onSelectFile} selectedFile={selectedFile} level={0} />;
  }

  return (
    <div className="space-y-1">
      {data.children.map((child) => (
        <TreeNode key={child.name} node={child} onSelectFile={onSelectFile} selectedFile={selectedFile} level={1} />
      ))}
    </div>
  );
};
