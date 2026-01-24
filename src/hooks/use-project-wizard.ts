
"use client";

import * as React from 'react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type ProjectConfig,
  projectConfigSchema,
  emptyFormValues,
  wizardSteps,
} from '@/components/project-wizard/config';

export const useProjectWizard = (
    initialConfig: Partial<ProjectConfig> | undefined,
    onSubmit: (data: ProjectConfig, id?: string) => void,
    projectId?: string
) => {
    const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
    const [showResetConfirm, setShowResetConfirm] = React.useState(false);
  
    const form = useForm<ProjectConfig>({
      resolver: zodResolver(projectConfigSchema),
      defaultValues: initialConfig ? { ...emptyFormValues, ...initialConfig } : emptyFormValues,
      mode: "onChange",
    });
  
    React.useEffect(() => {
      if (initialConfig) {
        form.reset({ ...emptyFormValues, ...initialConfig });
        setCurrentStepIndex(0);
      } else {
        form.reset(emptyFormValues);
      }
    }, [initialConfig, form]);

    const withLlm = form.watch('withLlm');
    const withBlockchain = form.watch('withBlockchain');
  
    const visibleSteps = React.useMemo(() =>
      wizardSteps.filter(s => !s.condition || s.condition(form)),
      [form, withLlm, withBlockchain]
    );
  
    const activeStepDefinition = visibleSteps[currentStepIndex];
    const isLastStep = currentStepIndex === visibleSteps.length - 1;
  
    const goToNextStep = async () => {
      const fieldsToValidate = activeStepDefinition.fields as (keyof ProjectConfig)[];
      const isValid = await form.trigger(fieldsToValidate);
      if (isValid) {
        if (!isLastStep) {
          setCurrentStepIndex((prev) => prev + 1);
        } else {
          form.handleSubmit((data) => onSubmit(data, projectId))();
        }
      }
    };
  
    const goToPrevStep = () => {
      setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
    };

    const goToStep = (index: number) => {
      if (index >= 0 && index < visibleSteps.length) {
          setCurrentStepIndex(index);
      }
  };
  
    const handleConfirmReset = () => {
      form.reset(emptyFormValues);
      setCurrentStepIndex(0);
      setShowResetConfirm(false);
    };

    return {
        form,
        currentStepIndex,
        showResetConfirm,
        setShowResetConfirm,
        visibleSteps,
        activeStepDefinition,
        isLastStep,
        goToNextStep,
        goToPrevStep,
        goToStep,
        handleConfirmReset,
    }
}
