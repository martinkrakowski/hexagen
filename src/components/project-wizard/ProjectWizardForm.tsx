
"use client";

import * as React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  type ProjectConfig,
  projectConfigSchema,
  emptyFormValues,
  wizardSteps,
} from './config';
import type { SavedProject } from '@/components/cli-tool';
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

export const ProjectWizardForm: React.FC<ProjectWizardFormProps> = ({
  onGenerate,
  isClient,
  savedProjects,
  onShowPrevious,
  onCancelEdit,
  initialConfig,
  projectId,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
  const [showResetConfirm, setShowResetConfirm] = React.useState(false);

  const form = useForm<ProjectConfig>({
    resolver: zodResolver(projectConfigSchema),
    defaultValues: initialConfig ? { ...emptyFormValues, ...initialConfig } : emptyFormValues,
    mode: "onChange",
  });
  const { formState: { isDirty } } = form;

  React.useEffect(() => {
    if (initialConfig) {
      form.reset({ ...emptyFormValues, ...initialConfig });
      setCurrentStepIndex(0);
    } else {
      form.reset(emptyFormValues);
    }
  }, [initialConfig, form]);

  const visibleSteps = React.useMemo(() =>
    wizardSteps.filter(s => !s.condition || s.condition(form)),
    [form, form.watch('withLlm'), form.watch('withBlockchain')]
  );

  const activeStepDefinition = visibleSteps[currentStepIndex];
  const isLastStep = currentStepIndex === visibleSteps.length - 1;
  const ActiveStepComponent = stepComponentMap[activeStepDefinition.id];

  function onSubmit(data: ProjectConfig) {
    onGenerate(data, projectId);
  }

  const goToNextStep = async () => {
    const fieldsToValidate = activeStepDefinition.fields as (keyof ProjectConfig)[];
    const isValid = await form.trigger(fieldsToValidate);
    if (isValid) {
      if (!isLastStep) {
        setCurrentStepIndex((prev) => prev + 1);
      } else {
        form.handleSubmit(onSubmit)();
      }
    }
  };

  const goToPrevStep = () => {
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleConfirmReset = () => {
    form.reset(emptyFormValues);
    setCurrentStepIndex(0);
    setShowResetConfirm(false);
  };

  return (
    <div className="w-full max-w-5xl mx-auto transition-all duration-300">
      <Form {...form}>
        <form onSubmit={(e) => { e.preventDefault() }}>
          <Card className="w-full overflow-hidden shadow-2xl flex flex-col md:flex-row h-[800px] border-0 bg-card">
            <HexRocketIllustration />
            <div className="w-full md:w-2/3 flex flex-col relative">
              <div className='p-8 pb-0 flex flex-col'>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-light text-foreground">{activeStepDefinition.title}</h2>
                  {projectId && <Badge variant="outline" className="font-normal bg-accent/10 text-accent border-accent/20">Editing</Badge>}
                </div>
                <p className="text-muted-foreground font-light mt-2 mb-6">{activeStepDefinition.description}</p>
              </div>

              <div className="flex-1 flex flex-col min-h-[300px] overflow-hidden">
                <div className="space-y-6 overflow-y-auto px-10 py-4">
                  {ActiveStepComponent && <ActiveStepComponent />}
                </div>
              </div>

              <footer className="mt-auto flex items-center justify-between p-8 border-t border-border bg-card">
                <div className="flex-1 flex justify-start items-center">
                  <div className="flex gap-2">
                    {visibleSteps.map((step, i) => (
                      <TooltipProvider key={step.id} delayDuration={0}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span
                              className={cn(
                                'w-2.5 h-2.5 rounded-full',
                                i === currentStepIndex ? 'bg-accent' : 'bg-muted'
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
            </div>
          </Card>
        </form>
      </Form>
      <ResetConfigDialog
        open={showResetConfirm}
        onOpenChange={setShowResetConfirm}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
};
