
import * as React from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { generateProjectData } from "@/lib/project-generator";
import type { File, Folder } from "@/lib/project-generator";
import type { ProjectConfig } from "@/components/project-wizard/config";

export type SavedProject = {
  id: string;
  name: string;
  config: ProjectConfig;
  createdAt: string;
  isDeleting?: boolean;
};


export const useProjectGenerator = () => {
  const [isGenerated, setIsGenerated] = React.useState(false);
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
    setIsGenerated(true);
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

  const handleDownloadFsYaml = () => {
    if (!project) return;

    const generateYaml = (nodes: (Folder | File)[], indent = 0): string => {
      let yamlString = '';
      const prefix = '  '.repeat(indent);

      // Sort children: folders first, then files, all alphabetically
      const sortedNodes = [...nodes].sort((a, b) => {
        if (a.type === 'folder' && b.type === 'file') return -1;
        if (a.type === 'file' && b.type === 'folder') return 1;
        return a.name.localeCompare(b.name);
      });

      sortedNodes.forEach(node => {
        if (node.type === 'file') {
          yamlString += `${prefix}- ${node.name}\n`;
        } else {
          yamlString += `${prefix}- ${node.name}:\n`;
          if (node.children.length > 0) {
            yamlString += generateYaml(node.children, indent + 1);
          }
        }
      });
      return yamlString;
    };
    
    // The YAML content starts with the root project folder itself.
    const yamlContent = `${project.name}:\n${generateYaml(project.children, 1)}`;
    
    const blob = new Blob([yamlContent], { type: 'text/yaml;charset=utf-8' });
    saveAs(blob, `${project.name}.fs.yaml`);
  };

  const handleReset = () => {
    setIsGenerated(false);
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
    isGenerated,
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
    handleDownloadFsYaml,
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
