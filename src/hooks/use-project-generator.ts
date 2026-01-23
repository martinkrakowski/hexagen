
import * as React from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { generateProjectData } from "@/lib/project-generator";
import type { File, Folder } from "@/lib/project-generator";
import type { ProjectConfig } from "@/components/project-wizard/config";
import { generationSteps } from "@/components/generating-state";

export type SavedProject = {
  id: string;
  name: string;
  config: ProjectConfig;
  createdAt: string;
  isDeleting?: boolean;
};


export const useProjectGenerator = () => {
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
        }, 100);
      }
    }, 100);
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

  const handleEditCurrentProject = () => {
    if (!activeConfig || !project) return;
    
    // The most recently saved project with the current name is the one we want to edit.
    const currentSavedProject = [...savedProjects].reverse().find(p => p.name === project.name);

    if (currentSavedProject) {
      handleEdit(currentSavedProject);
    } else {
      // This is a fallback in case the project isn't in the saved list.
      // This could happen if localStorage fails or if we view a project without saving.
      // The current logic always saves, so this is just for robustness.
      const tempSavedProject: SavedProject = {
        id: new Date().toISOString(),
        name: project.name,
        config: activeConfig,
        createdAt: new Date().toLocaleString(),
      };
      handleEdit(tempSavedProject);
    }
  };

  const handleReturnToGeneratedState = () => {
    if (project && activeConfig) {
        setIsGenerated(true);
        setEditingProject(null);
    }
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

  return {
    isGenerating,
    isGenerated,
    progress,
    currentStep,
    selectedFile,
    project,
    activeConfig,
    savedProjects,
    editingProject,
    deletingProject,
    isClient,
    setDeletingProject,
    setSelectedFile,
    handleGenerate,
    handleDownload,
    handleDownloadYaml,
    handleReset,
    handleView,
    handleEdit,
    handleGoToNew,
    handleDelete,
    confirmDelete,
    handleEditCurrentProject,
    handleReturnToGeneratedState
  };
};
