"use client";

import * as React from 'react';
import { Form } from "@/components/ui/form";
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ProjectConfig } from './config';
import type { SavedProject } from '@/hooks/use-project-generator';
import { useProjectWizard } from '@/hooks/use-project-wizard';
import { ResetConfigDialog } from './ResetConfigDialog';
import { ProjectTypeStep } from './fields/ProjectTypeStep';
import { LlmConfigStep } from './fields/LlmConfigStep';
import { BlockchainConfigStep } from './fields/BlockchainConfigStep';
import { WorkspaceStep } from './fields/WorkspaceStep';
import { CoreStep } from './fields/CoreStep';
import { DriversStep } from './fields/DriversStep';
import { AdaptersStep } from './fields/AdaptersStep';
import { HexRocketIllustration } from './HexRocketIllustration';
import { WizardFooter } from './WizardFooter';

interface ProjectWizardFormProps {
  onGenerate: (config: ProjectConfig, id?: string) => void;
  isClient: boolean;
  savedProjects: SavedProject[];
  onShowPrevious: () => void;
  onCancelEdit: () => void;
  initialConfig?: Partial<ProjectConfig>;
  projectId?: string;
}

const stepComponentMap: Record<string, React.FC> = {
  project_type: ProjectTypeStep,
  llm_config: LlmConfigStep,
  blockchain_config: BlockchainConfigStep,
  workspace: WorkspaceStep,
  core: CoreStep,
  drivers: DriversStep,
  adapters: AdaptersStep,
};

const WizardHeader = ({ title, description, projectId }: { title: string; description: string; projectId?: string }) => (
    <div className='p-8 pb-0 flex flex-col'>
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-light text-foreground">{title}</h2>
        {projectId && <Badge variant="outline" className="font-normal bg-accent/10 text-accent border-accent/20">Editing</Badge>}
      </div>
      <p className="text-muted-foreground font-light mt-2 mb-6">{description}</p>
    </div>
);

const WizardStepContent = ({ ActiveStepComponent }: { ActiveStepComponent: React.FC }) => (
    <div className="flex-1 flex flex-col min-h-[300px] overflow-hidden">
        <div className="space-y-6 overflow-y-auto px-10 py-4">
            {ActiveStepComponent && <ActiveStepComponent />}
        </div>
    </div>
);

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
  const { form, activeStepDefinition } = wizard;
  const { formState: { isDirty } } = form;

  if (!activeStepDefinition) {
    return null;
  }

  const ActiveStepComponent = stepComponentMap[activeStepDefinition.id];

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
              <WizardStepContent ActiveStepComponent={ActiveStepComponent} />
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
    </div>
  );
};
