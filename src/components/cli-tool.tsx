
"use client";

import * as React from "react";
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
import { PresetSelectionScreen } from "@/components/preset-selection-screen";
import { cn } from "@/lib/utils";
import { GeneratedState } from "./generated-state";
import { useProjectGenerator } from "@/hooks/use-project-generator";

export function CliTool() {
  const {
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
    handleReturnToGeneratedState,
  } = useProjectGenerator();


  return (
    <>
      <section
        className={cn(
          "w-full h-full flex transition-all duration-500",
          !isGenerated && "items-center justify-center p-8",
          isGenerated && "p-0"
        )}
      >
        {!isGenerated && (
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
            project={project}
            onCancelEditFromGenerated={handleReturnToGeneratedState}
          />
        )}
        {isGenerated && (
          <GeneratedState
            project={project}
            handleDownloadFsYaml={handleDownloadFsYaml}
            handleDownload={handleDownload}
            handleReset={handleReset}
            setSelectedFile={setSelectedFile}
            selectedFile={selectedFile}
            activeConfig={activeConfig}
            onEdit={handleEditCurrentProject}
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
