"use client";

import * as React from 'react';
import { Form } from "@/components/ui/form";
import { Card } from '@/components/ui/card';
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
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
import { HexagonCoreFields } from './HexagonCoreFields';
import { HexRocketIllustration } from './HexRocketIllustration';
import { WizardFooter } from './WizardFooter';
import { WizardHeader } from './WizardHeader';
import { WizardStepContent } from './WizardStepContent';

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
  drivers: DriversStep,
  adapters: AdaptersStep,
};

const tagToStepIdMap: Record<string, string> = {};
[...llmProviderOptions].forEach(opt => tagToStepIdMap[opt] = 'llm_config');
[...blockchainNetworkOptions].forEach(opt => tagToStepIdMap[opt] = 'blockchain_config');
[...apiFrameworkOptions, ...uiFrameworkOptions].forEach(opt => tagToStepIdMap[opt] = 'drivers');
[...persistenceAdapterOptions, ...messagingAdapterOptions, ...telemetryProviderOptions].forEach(opt => tagToStepIdMap[opt] = 'adapters');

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
  const { formState: { isDirty }, watch, setValue } = form;

  const [navigatingTag, setNavigatingTag] = React.useState<string | null>(null);

  const withLlm = watch('withLlm');
  const withBlockchain = watch('withBlockchain');
  const llmProviders = watch('llmProviders');
  const blockchainNetworks = watch('blockchainNetworks');
  const persistenceAdapter = watch('persistenceAdapter');
  const messagingAdapter = watch('messagingAdapter');
  const telemetryProvider = watch('telemetryProvider');
  const externalApiPorts = watch('externalApiPorts');

  const autoSelectedPorts = React.useMemo(() => [
    persistenceAdapter,
    messagingAdapter,
    telemetryProvider,
    ...(llmProviders || []),
    ...(blockchainNetworks || []),
  ].filter(Boolean), [persistenceAdapter, messagingAdapter, telemetryProvider, llmProviders, blockchainNetworks]);

  React.useEffect(() => {
    const currentPorts = Array.isArray(externalApiPorts) ? externalApiPorts : [];
    
    const allAutoOptions = [
      ...llmProviderOptions,
      ...blockchainNetworkOptions,
      ...persistenceAdapterOptions,
      ...messagingAdapterOptions,
      ...telemetryProviderOptions,
    ];
    
    const manualPorts = currentPorts.filter(port => !allAutoOptions.includes(port));

    const newPortSet = new Set([...manualPorts, ...autoSelectedPorts]);
    const newPorts = Array.from(newPortSet);

    const sortedCurrentPorts = [...currentPorts].sort();
    const sortedNewPorts = [...newPorts].sort();

    if (JSON.stringify(sortedNewPorts) !== JSON.stringify(sortedCurrentPorts)) {
        setValue('externalApiPorts', newPorts, { shouldDirty: true, shouldValidate: true });
    }
  }, [autoSelectedPorts, externalApiPorts, setValue]);

  if (!activeStepDefinition) {
    return null;
  }

  const ActiveStepComponent = stepComponentMap[activeStepDefinition.id];

  const handleReadOnlyTagClick = (tag: string) => {
    setNavigatingTag(tag);
  };

  const handleConfirmNavigation = () => {
    if (!navigatingTag) return;
    
    const stepId = tagToStepIdMap[navigatingTag];
    const stepIndex = visibleSteps.findIndex(step => step.id === stepId);

    if (stepIndex !== -1) {
        goToStep(stepIndex);
    }
    
    setNavigatingTag(null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto transition-all duration-300">
      <Form {...form}>
        <form onSubmit={(e) => { e.preventDefault(); }}>
          <Card className="w-full overflow-hidden shadow-2xl flex flex-col md:flex-row h-[800px] bg-card">
            <div className="w-full md:w-[45%] flex flex-col relative">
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
            <div className="hidden md:flex flex-col w-[55%] bg-gray-50 p-8 border-l border-gray-100 overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-800">Hexagon Core</h3>
              <p className="text-sm text-gray-500 mb-6">Define your application's business logic. Selections from other steps will appear here automatically.</p>
              <Separator className="mb-8" />
              <div className="space-y-6">
                <HexagonCoreFields 
                  autoSelectedPorts={autoSelectedPorts}
                  onReadOnlyTagClick={handleReadOnlyTagClick}
                />
              </div>
            </div>
          </Card>
        </form>
      </Form>
      <ResetConfigDialog
        open={wizard.showResetConfirm}
        onOpenChange={wizard.setShowResetConfirm}
        onConfirm={wizard.handleConfirmReset}
      />
      <AlertDialog open={!!navigatingTag} onOpenChange={(open) => !open && setNavigatingTag(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Navigate to Configuration?</AlertDialogTitle>
            <AlertDialogDescription>
              The "{navigatingTag}" port is automatically managed based on your selections. Do you want to go to the step where this is configured?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmNavigation} asChild>
                <Button>Yes, Go to Step</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};