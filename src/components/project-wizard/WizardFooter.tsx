
"use client";

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProjectConfig } from './config';
import type { SavedProject } from '@/hooks/use-project-generator';

const WizardPagination = ({
  steps,
  currentIndex,
  isEditing,
  onStepClick,
}: {
  steps: { id: string; title: string }[];
  currentIndex: number;
  isEditing: boolean;
  onStepClick: (index: number) => void;
}) => (
  <div className="flex gap-2">
    {steps.map((step, i) => (
      <TooltipProvider key={step.id} delayDuration={0}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => isEditing && onStepClick(i)}
              disabled={!isEditing}
              className={cn(
                'w-2.5 h-2.5 rounded-full transition-colors',
                i === currentIndex ? 'bg-accent' : 'bg-muted',
                isEditing && 'cursor-pointer hover:bg-accent/80',
                !isEditing && 'cursor-default'
              )}
              aria-label={`Go to step ${i + 1}: ${step.title}`}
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
    goToStep: (index: number) => void;
    onCancelEdit: () => void;
    onShowPrevious: () => void;
    setShowResetConfirm: (show: boolean) => void;
}

export const WizardFooter: React.FC<WizardFooterProps> = ({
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
    goToStep,
    onCancelEdit,
    onShowPrevious,
    setShowResetConfirm,
}) => {
    const isEditing = !!projectId;

    return (
        <footer className="mt-auto flex items-center justify-between p-8 border-t border-border bg-card">
            <div className="flex-1 flex justify-start items-center">
                <WizardPagination
                    steps={visibleSteps}
                    currentIndex={currentStepIndex}
                    isEditing={isEditing}
                    onStepClick={goToStep}
                />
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
                {currentStepIndex === 0 && !initialConfig && savedProjects.length > 0 && (
                    <Button
                        type="button"
                        size="lg"
                        variant="outline"
                        className="bg-accent/10 hover:bg-accent/20 border-accent/20 text-accent hover:text-accent transition-opacity duration-200"
                        onClick={onShowPrevious}
                    >
                        Previous Projects
                    </Button>
                )}
                <Button type="button" size="lg" onClick={goToNextStep}>
                    {isLastStep ? (projectId ? "Update Project" : "Generate Project") : "Next"}
                </Button>
            </div>
        </footer>
    )
};
