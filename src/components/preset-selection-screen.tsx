
"use client";

import * as React from 'react';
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
import type { SavedProject } from './cli-tool';
import { ProjectWizardForm } from './project-wizard/ProjectWizardForm';
import { PreviousProjectsList } from './project-wizard/PreviousProjectsList';
import type { ProjectConfig } from './project-wizard/config';
import { emptyFormValues } from './project-wizard/config';

interface PresetSelectionScreenProps {
  onGenerate: (config: ProjectConfig, id?: string) => void;
  isClient: boolean;
  savedProjects: SavedProject[];
  handleView: (project: SavedProject) => void;
  handleEdit: (project: SavedProject) => void;
  handleDelete: (project: SavedProject) => void;
  onGoToNew: () => void;
  initialConfig?: Partial<ProjectConfig>;
  projectId?: string;
}

export const PresetSelectionScreen: React.FC<PresetSelectionScreenProps> = ({
    onGenerate,
    isClient,
    savedProjects,
    handleView,
    handleEdit,
    handleDelete,
    onGoToNew,
    initialConfig,
    projectId,
}) => {
    const [wizardView, setWizardView] = React.useState<'steps' | 'previous_projects'>('steps');
    
    const handleEditProject = (project: SavedProject) => {
        handleEdit(project);
    }
    
    const handleBackFromPrevious = () => {
        onGoToNew();
        setWizardView('steps');
    }

    const handleCancelEdit = () => {
        onGoToNew();
        setWizardView('previous_projects');
    };

    if (wizardView === 'previous_projects' && !initialConfig) {
        return (
            <PreviousProjectsList
                isClient={isClient}
                savedProjects={savedProjects}
                onView={handleView}
                onEdit={handleEditProject}
                onDelete={handleDelete}
                onBack={handleBackFromPrevious}
            />
        );
    }

    return (
        <ProjectWizardForm
            onGenerate={onGenerate}
            isClient={isClient}
            savedProjects={savedProjects}
            onShowPrevious={() => setWizardView('previous_projects')}
            onCancelEdit={handleCancelEdit}
            initialConfig={initialConfig}
            projectId={projectId}
        />
    );
}
