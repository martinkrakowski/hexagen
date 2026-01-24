"use client";

import * as React from 'react';
import { Form } from "@/components/ui/form";
import { Card } from '@/components/ui/card';
import type { ProjectConfig } from './config';
import {
    apiFrameworkOptions,
    blockchainNetworkOptions,
    llmProviderOptions,
    messagingAdapterOptions,
    persistenceAdapterOptions,
    telemetryProviderOptions,
    uiFrameworkOptions,
} from './config';
import type { SavedProject } from '@/hooks/use-project-generator';
import { useProjectWizard } from '@/hooks/use-project-wizard';
import { ResetConfigDialog } from './ResetConfigDialog';
import { ProjectTypeStep } from './fields/ProjectTypeStep';
import { LlmConfigStep } from './fields/LlmConfigStep';
import { BlockchainConfigStep } from './fields/BlockchainConfigStep';
import { WorkspaceStep } from './fields/WorkspaceStep';
import { DriversStep } from './fields/DriversStep';
import { AdaptersStep } from './fields/AdaptersStep';
import { CoreStep } from './fields/CoreStep';
import { HexRocketIllustration } from './HexRocketIllustration';
import { WizardFooter } from './WizardFooter';
import { WizardHeader } from './WizardHeader';
import { WizardStepContent } from './WizardStepContent';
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

interface ProjectWizardFormProps {
  onGenerate: (config: ProjectConfig, id?: string) => void;
  isClient: boolean;
  savedProjects: SavedProject[];
  onShowPrevious: () => void;
  onCancelEdit: () => void;
  initialConfig?: Partial<ProjectConfig>;
  projectId?: string;
}

const stepComponentMap: Record<string, React.FC<any>> = {
  project_type: ProjectTypeStep,
  llm_config: LlmConfigStep,
  blockchain_config: BlockchainConfigStep,
  workspace: WorkspaceStep,
  drivers: DriversStep,
  adapters: AdaptersStep,
  core: CoreStep,
};


export const ProjectWizardForm: React.FC<ProjectWizardFormProps> = ({
  onGenerate,
  isClient,
  savedProjects,
  onShowPrevious,
  onCancelEdit,
  initialConfig,
  projectId,
}) => {
  const wizard = useProjectWizard(initialConfig, onGenerate, projectId);
  const { form, activeStepDefinition, visibleSteps, goToStep } = wizard;
  const { formState: { isDirty } } = form;

  const [dialogState, setDialogState] = React.useState<{ open: boolean, targetStep?: number, tagName?: string }>({ open: false });

  const tagToStepId = React.useMemo(() => {
    const mapping: Record<string, string> = {};
    [...apiFrameworkOptions, ...uiFrameworkOptions].forEach(opt => mapping[opt] = 'drivers');
    [...persistenceAdapterOptions, ...messagingAdapterOptions, ...telemetryProviderOptions].forEach(opt => mapping[opt] = 'adapters');
    llmProviderOptions.forEach(opt => mapping[opt] = 'llm_config');
    blockchainNetworkOptions.forEach(opt => mapping[opt] = 'blockchain_config');
    return mapping;
  }, []);

  const handleReadOnlyTagClick = (tag: string) => {
      const stepId = tagToStepId[tag];
      if (stepId) {
          const stepIndex = visibleSteps.findIndex(s => s.id === stepId);
          if (stepIndex !== -1) {
              setDialogState({ open: true, targetStep: stepIndex, tagName: tag });
          }
      }
  };

  const handleConfirmNavigation = () => {
    if (dialogState.targetStep !== undefined) {
      goToStep(dialogState.targetStep);
    }
    setDialogState({ open: false });
  };

  if (!activeStepDefinition) {
    return null;
  }

  const ActiveStepComponent = stepComponentMap[activeStepDefinition.id];
  const componentProps = activeStepDefinition.id === 'core' 
    ? { onReadOnlyTagClick: handleReadOnlyTagClick } 
    : {};

  return (
    <div className="w-full max-w-5xl mx-auto transition-all duration-300">
      <Form {...form}>
        <form onSubmit={(e) => { e.preventDefault(); }}>
          <Card className="w-full overflow-hidden shadow-2xl flex flex-col md:flex-row h-[800px] bg-card">
            <HexRocketIllustration />
            <div className="w-full md:w-2/3 flex flex-col relative">
              <WizardHeader
                title={activeStepDefinition.title}
                description={activeStepDefinition.description}
                projectId={projectId}
              />
              <WizardStepContent ActiveStepComponent={ActiveStepComponent} componentProps={componentProps} />
              <WizardFooter
                {...wizard}
                isDirty={isDirty}
                isClient={isClient}
                savedProjects={savedProjects}
                initialConfig={initialConfig}
                projectId={projectId}
                onCancelEdit={onCancelEdit}
                onShowPrevious={onShowPrevious}
              />
            </div>
          </Card>
        </form>
      </Form>
      <ResetConfigDialog
        open={wizard.showResetConfirm}
        onOpenChange={wizard.setShowResetConfirm}
        onConfirm={wizard.handleConfirmReset}
      />
      <AlertDialog open={dialogState.open} onOpenChange={(open) => !open && setDialogState({ open: false })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Navigate to Configuration?</AlertDialogTitle>
            <AlertDialogDescription>
              The "{dialogState.tagName}" port is automatically managed based on selections in previous steps. Would you like to navigate to the step where it was configured?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmNavigation} variant="default">Yes, Navigate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};