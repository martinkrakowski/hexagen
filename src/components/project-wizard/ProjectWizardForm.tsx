
"use client";

import * as React from 'react';
import { Form } from "@/components/ui/form";
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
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

const WizardPagination = ({ steps, currentIndex }: { steps: { id: string; title: string }[]; currentIndex: number }) => (
    <div className="flex gap-2">
        {steps.map((step, i) => (
            <TooltipProvider key={step.id} delayDuration={0}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span
                            className={cn(
                                'w-2.5 h-2.5 rounded-full',
                                i === currentIndex ? 'bg-accent' : 'bg-muted'
                            )}
                        />
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{step.title}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        ))}
    </div>
);

interface WizardFooterProps {
    currentStepIndex: number;
    isLastStep: boolean;
    isDirty: boolean;
    isClient: boolean;
    savedProjects: SavedProject[];
    projectId?: string;
    initialConfig?: Partial<ProjectConfig>;
    visibleSteps: Array<{ id: string; title: string }>;
    goToPrevStep: () => void;
    goToNextStep: () => void;
    onCancelEdit: () => void;
    onShowPrevious: () => void;
    setShowResetConfirm: (show: boolean) => void;
}

const WizardFooter: React.FC<WizardFooterProps> = ({
    currentStepIndex,
    isLastStep,
    isDirty,
    isClient,
    savedProjects,
    projectId,
    initialConfig,
    visibleSteps,
    goToPrevStep,
    goToNextStep,
    onCancelEdit,
    onShowPrevious,
    setShowResetConfirm,
}) => (
    <footer className="mt-auto flex items-center justify-between p-8 border-t border-border bg-card">
        <div className="flex-1 flex justify-start items-center">
            <WizardPagination steps={visibleSteps} currentIndex={currentStepIndex} />
            {isDirty && !projectId && currentStepIndex > 0 && (
                <Button
                    type="button"
                    variant="ghost"
                    className="ml-6 text-muted-foreground hover:bg-transparent hover:text-foreground"
                    onClick={() => setShowResetConfirm(true)}
                >
                    <RotateCcw />
                    Reset
                </Button>
            )}
        </div>
        <div className="flex items-center gap-2">
            {initialConfig && (
                <Button type="button" variant="secondary" size="lg" onClick={onCancelEdit}>
                    Cancel
                </Button>
            )}
            {currentStepIndex > 0 && (
                <Button type="button" variant="secondary" onClick={goToPrevStep} size="lg">
                    Back
                </Button>
            )}
            {currentStepIndex === 0 && !initialConfig && (
                <TooltipProvider delayDuration={0}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div>
                                <Button
                                    type="button"
                                    size="lg"
                                    variant="outline"
                                    className="bg-accent/10 hover:bg-accent/20 border-accent/20 text-accent hover:text-accent"
                                    disabled={!isClient || savedProjects.length === 0}
                                    onClick={onShowPrevious}
                                >
                                    Previous Projects
                                </Button>
                            </div>
                        </TooltipTrigger>
                        {(!isClient || savedProjects.length === 0) && (
                            <TooltipContent><p>No previously saved projects</p></TooltipContent>
                        )}
                    </Tooltip>
                </TooltipProvider>
            )}
            <Button type="button" size="lg" onClick={goToNextStep}>
                {isLastStep ? (projectId ? "Update Project" : "Generate Project") : "Next"}
            </Button>
        </div>
    </footer>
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
