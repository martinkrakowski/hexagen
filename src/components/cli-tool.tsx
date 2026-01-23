

"use client";

import * as React from "react";
import Image from "next/image";
import {
  FileCode2,
  Package,
  Terminal,
  Download,
  FolderPlus,
  FileText,
  LayoutGrid,
  GitCommit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { generateProjectData } from "@/lib/project-generator";
import type { File, Folder } from "@/lib/project-generator";
import { FileTree } from "@/components/file-tree";
import { CodeViewer } from "@/components/code-viewer";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { ProjectConfig } from '@/components/project-wizard/config';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArchitectureGraph } from "@/components/architecture-graph";
import { PresetSelectionScreen } from "@/components/preset-selection-screen";
import { cn } from "@/lib/utils";


export type SavedProject = {
  id: string;
  name: string;
  config: ProjectConfig;
  createdAt: string;
  isDeleting?: boolean;
};

const generationSteps = [
  "Initializing monorepo...",
  "Configuring Yarn workspaces...",
  "Setting up Turbo pipeline...",
  "Creating 'apps' directory...",
  "Scaffolding the frontend...",
  "Scaffolding API...",
  "Creating 'packages' directory...",
  "Building domain core...",
  "Implementing application layer...",
  "Adding persistence adapter...",
  "Adding messaging adapter...",
  "Adding telemetry adapter...",
  "Finalizing project structure...",
];


const GeneratingState = ({ progress, currentStep }: { progress: number; currentStep: string }) => (
    <Card className="max-w-2xl rounded-xl bg-card p-0 shadow-2xl overflow-hidden relative border">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'radial-gradient(circle at center, rgba(var(--primary-rgb), 0.03) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="flex flex-col items-center gap-8 p-12 relative z-10">
        <div className="h-80 flex items-center justify-center">
          <Image
            src="/images/rocket-illustration.png"
            alt="Generating Project..."
            width={280}
            height={280}
            className="animate-breathe mix-blend-multiply"
          />
        </div>
  
        <div className="flex flex-col items-center text-center gap-4 w-full max-w-md">
          <div className="flex items-center gap-3">
            <Terminal className="h-8 w-8 text-primary" strokeWidth={1.5} />
            <h2 className="text-3xl font-light tracking-tight text-foreground">Generating Project...</h2>
          </div>
          
          <Progress value={progress} className="w-full h-2 bg-muted/50 border [&>div]:bg-primary [&>div]:shadow-[0_0_10px_hsla(var(--primary),0.3)]" />
          
          <p className="text-sm text-muted-foreground font-light italic h-5">
            {currentStep}
          </p>
        </div>
      </div>
    </Card>
  );

const GeneratedState = ({ project, handleDownloadYaml, handleDownload, handleReset, setSelectedFile, selectedFile, activeConfig }: {
  project: Folder | null;
  handleDownloadYaml: () => void;
  handleDownload: () => void;
  handleReset: () => void;
  setSelectedFile: (file: File | null) => void;
  selectedFile: File | null;
  activeConfig: ProjectConfig | null;
}) => (
  <div className="w-full h-full flex flex-col overflow-hidden bg-card">
   <div className="p-4 border-b sticky top-0 bg-card/80 backdrop-blur-sm z-10 flex justify-between items-center">
      <h3 className="font-bold font-headline flex items-center gap-2">
        <Package /> {project?.name}
      </h3>
      <div className="flex items-center gap-1">
        <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleDownloadYaml}>
                        <FileText className="h-5 w-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Download Architecture (YAML)</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleDownload}>
                        <Download className="h-5 w-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Download Project (.zip)</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" disabled>
                        <GitCommit className="h-5 w-5" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Push to GitHub (Requires Backend)</p>
                </TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleReset}>
                        <FolderPlus className="h-5 w-5" />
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
        <div className="p-2 border-b">
            <TabsList className="grid w-full grid-cols-2 max-w-lg mx-auto">
                <TabsTrigger value="files"><FileCode2 />File Explorer</TabsTrigger>
                <TabsTrigger value="graph"><LayoutGrid />Architecture Graph</TabsTrigger>
            </TabsList>
        </div>

        <TabsContent value="files" className="overflow-hidden data-[state=active]:flex data-[state=active]:flex-1 data-[state=active]:flex-col data-[state=active]:md:flex-row">
            <div className="md:w-1/3 lg:w-1/4 border-r overflow-y-auto h-72 md:h-full flex-shrink-0 bg-secondary">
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
                    Navigate the project structure on the left and click on any file to see what the generator has created for you.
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

export function CliTool() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [isGenerated, setIsGenerated] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [currentStep, setCurrentStep] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [project, setProject] = React.useState<Folder | null>(null);
  const [activeConfig, setActiveConfig] = React.useState<ProjectConfig | null>(null);

  // State for local storage and editing feature
  const [savedProjects, setSavedProjects] = React.useState<SavedProject[]>([]);
  const [editingProject, setEditingProject] = React.useState<SavedProject | null>(null);
  const [deletingProject, setDeletingProject] = React.useState<SavedProject | null>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    try {
      const storedProjects = localStorage.getItem("hexagen-projects");
      if (storedProjects) {
        setSavedProjects(JSON.parse(storedProjects));
      }
    } catch (error) {
      console.error("Failed to load projects from local storage:", error);
    }
  }, []);

  const updateLocalStorage = (projects: SavedProject[]) => {
    if (!isClient) return;
    try {
      localStorage.setItem("hexagen-projects", JSON.stringify(projects));
    } catch (error) {
      console.error("Failed to save projects to local storage:", error);
    }
  };
  
  const displayProject = (config: ProjectConfig) => {
    const generatedProject = generateProjectData(config);
    setProject(generatedProject);
    setActiveConfig(config);
    
    setEditingProject(null);
    setIsGenerating(true);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      setCurrentStep(generationSteps[step - 1]);
      setProgress((prev) =>
        Math.min(prev + 100 / generationSteps.length, 100)
      );
      if (step >= generationSteps.length) {
        clearInterval(interval);
        setTimeout(() => {
          setIsGenerating(false);
          setIsGenerated(true);
        }, 500);
      }
    }, 200);
  };

  const handleGenerate = (config: ProjectConfig, id?: string) => {
    if (id) {
      const updatedProjects = savedProjects.map(p =>
        p.id === id ? { ...p, name: config.rootName, config, createdAt: new Date().toLocaleString() } : p
      );
      setSavedProjects(updatedProjects);
      updateLocalStorage(updatedProjects);
    } else {
      const newProject: SavedProject = {
        id: new Date().toISOString(),
        name: config.rootName,
        config,
        createdAt: new Date().toLocaleString(),
      };
      const updatedProjects = [...savedProjects, newProject];
      setSavedProjects(updatedProjects);
      updateLocalStorage(updatedProjects);
    }
    displayProject(config);
  };

  const handleDownload = async () => {
    if (!project) return;
    const zip = new JSZip();

    const addFilesToZip = (folder: JSZip, items: (File | Folder)[]) => {
      items.forEach(item => {
        if (item.type === 'folder') {
          const newFolder = folder.folder(item.name)!;
          addFilesToZip(newFolder, item.children);
        } else {
          folder.file(item.name, item.content);
        }
      });
    };

    const rootFolder = zip.folder(project.name)!;
    addFilesToZip(rootFolder, project.children);

    const blob = await zip.generateAsync({ type: 'blob' });
    saveAs(blob, `${project.name}.zip`);
  };

  const handleDownloadYaml = () => {
    if (!project) return;
    
    const structureFile = project.children.find(
      (child): child is File => child.type === 'file' && child.name === '.architecture.yaml'
    );

    if (structureFile) {
      const blob = new Blob([structureFile.content], { type: 'text/yaml;charset=utf-8' });
      saveAs(blob, `${project.name}-architecture.yaml`);
    }
  };

  const handleReset = () => {
    setIsGenerated(false);
    setIsGenerating(false);
    setProgress(0);
    setCurrentStep("");
    setSelectedFile(null);
    setProject(null);
    setActiveConfig(null);
    setEditingProject(null);
  };
  
  const handleView = (project: SavedProject) => {
    displayProject(project.config);
  };
  
  const handleEdit = (project: SavedProject) => {
    setEditingProject(project);
    setIsGenerated(false);
    setIsGenerating(false);
  };

  const handleGoToNew = () => {
    setEditingProject(null);
  };

  const handleDelete = (project: SavedProject) => {
    setDeletingProject(project);
  };

  const confirmDelete = () => {
    if (!deletingProject) return;

    const projectToDeleteId = deletingProject.id;

    // Mark the project for deletion to trigger the animation
    setSavedProjects((prevProjects) =>
      prevProjects.map((p) =>
        p.id === projectToDeleteId ? { ...p, isDeleting: true } : p
      )
    );

    // Close the dialog
    setDeletingProject(null);

    // After a delay for the animation, remove the project from state and local storage
    setTimeout(() => {
      setSavedProjects((prevProjects) => {
        const updatedProjects = prevProjects.filter(
          (p) => p.id !== projectToDeleteId
        );
        updateLocalStorage(updatedProjects);
        return updatedProjects;
      });
    }, 500); // This duration should match the animation duration
  };

  return (
    <>
      <section className={cn(
        "w-full h-full flex transition-all duration-300",
        (isGenerating || !isGenerated) && "items-center justify-center p-4 sm:p-6 md:p-8"
      )}>
        {!isGenerated && !isGenerating && (
          <PresetSelectionScreen
            onGenerate={handleGenerate}
            initialConfig={editingProject?.config}
            projectId={editingProject?.id}
            isClient={isClient}
            savedProjects={savedProjects}
            handleView={handleView}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
            onGoToNew={handleGoToNew}
          />
        )}
        {isGenerating && (
          <GeneratingState progress={progress} currentStep={currentStep} />
        )}
        {isGenerated && (
          <GeneratedState
            project={project}
            handleDownloadYaml={handleDownloadYaml}
            handleDownload={handleDownload}
            handleReset={handleReset}
            setSelectedFile={setSelectedFile}
            selectedFile={selectedFile}
            activeConfig={activeConfig}
          />
        )}
      </section>

      <AlertDialog open={!!deletingProject} onOpenChange={(open) => !open && setDeletingProject(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the project configuration for "{deletingProject?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
