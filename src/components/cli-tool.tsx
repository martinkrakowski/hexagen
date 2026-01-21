
"use client";

import * as React from "react";
import {
  FileCode2,
  Rocket,
  Wrench,
  Package,
  Terminal,
  Download,
  Home,
  FileText,
  Settings,
  History,
  Edit,
  Trash2,
  Eye,
  LayoutGrid,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { generateProjectData } from "@/lib/project-generator";
import type { File, ProjectNode, Folder } from "@/lib/project-generator";
import { FileTree } from "@/components/file-tree";
import { CodeViewer } from "@/components/code-viewer";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ProjectWizard, type ProjectConfig } from "@/components/project-wizard";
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


type SavedProject = {
  id: string;
  name: string;
  config: ProjectConfig;
  createdAt: string;
};

const generationSteps = [
  "Initializing monorepo...",
  "Configuring Yarn workspaces...",
  "Setting up Turbo pipeline...",
  "Creating 'apps' directory...",
  "Scaffolding Next.js frontend...",
  "Scaffolding NestJS API...",
  "Creating 'packages' directory...",
  "Building domain core...",
  "Implementing application layer...",
  "Adding persistence adapter...",
  "Adding messaging adapter...",
  "Adding telemetry adapter...",
  "Finalizing project structure...",
];

const InitialState = ({ setIsWizardOpen, isClient, savedProjects, handleView, handleEdit, handleDelete }: {
  setIsWizardOpen: (isOpen: boolean) => void;
  isClient: boolean;
  savedProjects: SavedProject[];
  handleView: (project: SavedProject) => void;
  handleEdit: (project: SavedProject) => void;
  handleDelete: (project: SavedProject) => void;
}) => (
  <div className="space-y-8">
    <Card className="overflow-hidden">
      <CardContent className="p-8 md:p-12 text-center">
        <div className="flex justify-center items-center mb-6">
          <div className="relative">
            <Rocket className="h-16 w-16 text-primary" />
            <Wrench className="h-8 w-8 text-accent absolute -bottom-2 -right-2 transform rotate-12" />
          </div>
        </div>
        <h2 className="text-2xl font-bold font-headline mb-2">Ready to build?</h2>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Click the button below to launch the wizard and configure your project structure.
        </p>
        <Button size="lg" onClick={() => setIsWizardOpen(true)}>
          <Settings className="mr-2 h-5 w-5" />
          Configure & Generate Project
        </Button>
      </CardContent>
    </Card>

    {isClient && savedProjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-6 w-6" />
              Previously Generated Projects
            </CardTitle>
            <CardDescription>
              View, edit, or delete your past configurations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {savedProjects.map((saved) => (
                <div key={saved.id} className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="font-semibold">{saved.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Created: {saved.createdAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => handleView(saved)}>
                            <Eye className="h-5 w-5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent><p>View Project</p></TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(saved)}>
                            <Edit className="h-5 w-5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent><p>Edit Config</p></TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="destructive" size="icon" onClick={() => handleDelete(saved)}>
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent><p>Delete Project</p></TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
  </div>
);

const GeneratingState = ({ progress, currentStep }: { progress: number; currentStep: string }) => (
  <Card className="overflow-hidden">
    <CardContent className="p-8 md:p-12">
      <div className="flex items-center justify-center space-x-4 mb-4">
        <Terminal className="h-8 w-8 text-primary animate-pulse" />
        <h2 className="text-2xl font-bold font-headline">Generating Project...</h2>
      </div>
      <Progress value={progress} className="w-full mb-2" />
      <p className="text-center text-muted-foreground text-sm h-5">
        {currentStep}
      </p>
    </CardContent>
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
  <Card className="w-full h-full flex flex-col shadow-2xl shadow-primary/10">
     <div className="p-4 border-b sticky top-0 bg-card/80 backdrop-blur-sm z-10 flex justify-between items-center">
        <h3 className="font-bold font-headline flex items-center gap-2">
          <Package /> {project?.name}
        </h3>
        <div className="flex items-center gap-1">
          <TooltipProvider>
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
          </TooltipProvider>
          <TooltipProvider>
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
          </TooltipProvider>
          <TooltipProvider>
              <Tooltip>
                  <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={handleReset}>
                          <Home className="h-5 w-5" />
                      </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                      <p>New Project</p>
                  </TooltipContent>
              </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      <Tabs defaultValue="files" className="w-full flex-1 flex flex-col">
          <div className="p-2 border-b">
              <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
                  <TabsTrigger value="files"><FileCode2 />File Explorer</TabsTrigger>
                  <TabsTrigger value="graph"><LayoutGrid />Architecture Graph</TabsTrigger>
              </TabsList>
          </div>

          <TabsContent value="files" className="overflow-hidden data-[state=active]:flex data-[state=active]:flex-1 data-[state=active]:flex-col data-[state=active]:md:flex-row">
              <div className="md:w-1/3 lg:w-1/4 border-r overflow-y-auto h-full">
                  <div className="p-2">
                  {project && <FileTree data={project} onSelectFile={setSelectedFile} selectedFile={selectedFile} />}
                  </div>
              </div>
              <div className="md:w-2/3 lg:w-3/4 flex flex-col h-full">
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
  </Card>
);

export function CliTool() {
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [isGenerated, setIsGenerated] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [currentStep, setCurrentStep] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [isWizardOpen, setIsWizardOpen] = React.useState(false);
  const [project, setProject] = React.useState<Folder | null>(null);
  const [activeConfig, setActiveConfig] = React.useState<ProjectConfig | null>(null);

  // New state for local storage feature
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
    
    setIsWizardOpen(false);
    setIsGenerating(true);
    setEditingProject(null);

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

    const addFilesToZip = (folder: JSZip, items: ProjectNode[]) => {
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
  };
  
  const handleView = (project: SavedProject) => {
    displayProject(project.config);
  };
  
  const handleEdit = (project: SavedProject) => {
    setEditingProject(project);
    setIsWizardOpen(true);
  };

  const handleDelete = (project: SavedProject) => {
    setDeletingProject(project);
  };

  const confirmDelete = () => {
    if (!deletingProject) return;
    const updatedProjects = savedProjects.filter(p => p.id !== deletingProject.id);
    setSavedProjects(updatedProjects);
    updateLocalStorage(updatedProjects);
    setDeletingProject(null);
  };

  return (
    <section className="w-full h-full">
      {!isGenerated && !isGenerating && (
        <InitialState
          setIsWizardOpen={setIsWizardOpen}
          isClient={isClient}
          savedProjects={savedProjects}
          handleView={handleView}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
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
      <ProjectWizard
        isOpen={isWizardOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditingProject(null);
          }
          setIsWizardOpen(open);
        }}
        onGenerate={handleGenerate}
        initialConfig={editingProject?.config}
        projectId={editingProject?.id}
      />
      <AlertDialog open={!!deletingProject} onOpenChange={() => setDeletingProject(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the project configuration for "{deletingProject?.name}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeletingProject(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
