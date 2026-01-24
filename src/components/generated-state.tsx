import * as React from "react";
import {
  FileCode2,
  Package,
  Download,
  FolderPlus,
  FileText,
  LayoutGrid,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileTree } from "@/components/file-tree";
import { CodeViewer } from "@/components/code-viewer";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArchitectureGraph } from "@/components/architecture-graph";
import type { File, Folder } from "@/lib/project-generator";
import type { ProjectConfig } from '@/components/project-wizard/config';


interface GeneratedStateProps {
  project: Folder | null;
  handleDownloadFsYaml: () => void;
  handleDownload: () => void;
  handleReset: () => void;
  setSelectedFile: (file: File | null) => void;
  selectedFile: File | null;
  activeConfig: ProjectConfig | null;
  onEdit: () => void;
}

export const GeneratedState = ({ project, handleDownloadFsYaml, handleDownload, handleReset, setSelectedFile, selectedFile, activeConfig, onEdit }: GeneratedStateProps) => (
  <div className="w-full h-full flex flex-col overflow-hidden bg-card">
   <div className="p-4 border-b sticky top-0 bg-card/80 backdrop-blur-sm z-10 flex justify-between items-center">
      <h3 className="font-bold font-headline flex items-center gap-2">
        <Package /> {project?.name}
      </h3>
      <div className="flex items-center rounded-full bg-gray-100 p-1">
        <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={onEdit}>
                        <Edit className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Edit Configuration</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={handleDownloadFsYaml}>
                        <FileText className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Download Folder Structure (YAML)</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={handleDownload}>
                        <Download className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Download Project (.zip)</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={handleReset}>
                        <FolderPlus className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>New Project</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </div>
    </div>

    <Tabs defaultValue="files" className="w-full flex-1 flex flex-col min-h-0">
        <div className="p-1 border-b">
            <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto bg-muted">
                <TabsTrigger value="files"><FileCode2 />File Explorer</TabsTrigger>
                <TabsTrigger value="graph"><LayoutGrid />Architecture Graph</TabsTrigger>
            </TabsList>
        </div>

        <TabsContent value="files" className="overflow-hidden data-[state=active]:flex data-[state=active]:flex-1 data-[state=active]:flex-col data-[state=active]:md:flex-row">
            <div className="md:w-1/3 lg:w-1/4 border-r overflow-y-auto h-72 md:h-full flex-shrink-0 bg-card">
                <div className="p-2">
                {project && <FileTree data={project} onSelectFile={setSelectedFile} selectedFile={selectedFile} />}
                </div>
            </div>
            <div className="md:w-2/3 lg:w-3/4 flex flex-col flex-1 min-h-0">
                {selectedFile ? (
                <CodeViewer file={selectedFile} />
                ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/20 h-full">
                    <FileCode2 className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-bold font-headline text-muted-foreground">Select a file to view its content</h3>
                    <p className="text-muted-foreground max-w-sm">
                    Navigate the project structure on the left
                    </p>
                </div>
                )}
            </div>
        </TabsContent>
        <TabsContent value="graph" className="overflow-auto data-[state=active]:flex-1">
            {activeConfig && <ArchitectureGraph config={activeConfig} />}
        </TabsContent>
    </Tabs>
  </div>
);
