
"use client";

import * as React from 'react';
import { ProjectWizardForm } from './project-wizard/ProjectWizardForm';
import { PreviousProjectsList } from './project-wizard/PreviousProjectsList';
import type { ProjectConfig } from './project-wizard/config';
import type { SavedProject } from '@/hooks/use-project-generator';
import type { Folder } from '@/lib/project-generator';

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
  project: Folder | null;
  onCancelEditFromGenerated: () => void;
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
    project,
    onCancelEditFromGenerated,
}) => {
    const [wizardView, setWizardView] = React.useState<'steps' | 'previous_projects'>('steps');
    
    React.useEffect(() => {
        if (initialConfig) {
            setWizardView('steps');
        }
    }, [initialConfig]);

    const handleEditProject = (project: SavedProject) => {
        handleEdit(project);
    }
    
    const handleBackFromPrevious = () => {
        onGoToNew();
        setWizardView('steps');
    }

    const handleCancelEditFromList = () => {
        onGoToNew();
        setWizardView('previous_projects');
    };

    // If initialConfig exists (we're editing) AND there's a project in the background,
    // we must have come from the generated state.
    const cameFromGeneratedState = !!initialConfig && !!project;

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
            onCancelEdit={cameFromGeneratedState ? onCancelEditFromGenerated : handleCancelEditFromList}
            initialConfig={initialConfig}
            projectId={projectId}
        />
    );
}
