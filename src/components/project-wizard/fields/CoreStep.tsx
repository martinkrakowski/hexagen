"use client";

import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useEffect, useMemo } from "react";
import type { ProjectConfig } from "../config";
import {
  blockchainNetworkOptions,
  llmProviderOptions,
  persistenceAdapterOptions,
  messagingAdapterOptions,
  telemetryProviderOptions,
} from "../config";
import { TagInput } from "@/components/ui/tag-input";

export const CoreStep = () => {
  const form = useFormContext<ProjectConfig>();
  const { watch, setValue, getValues } = form;

  const withLlm = watch('withLlm');
  const withBlockchain = watch('withBlockchain');
  const llmProviders = watch('llmProviders');
  const blockchainNetworks = watch('blockchainNetworks');
  const persistenceAdapter = watch('persistenceAdapter');
  const messagingAdapter = watch('messagingAdapter');
  const telemetryProvider = watch('telemetryProvider');
  
  const autoSelectedPorts = useMemo(() => [
    persistenceAdapter,
    messagingAdapter,
    telemetryProvider,
    ...(llmProviders || []),
    ...(blockchainNetworks || []),
  ].filter(Boolean), [persistenceAdapter, messagingAdapter, telemetryProvider, llmProviders, blockchainNetworks]);

  useEffect(() => {
    // This ensures we don't accidentally receive a non-array value.
    const currentPorts = getValues('externalApiPorts');
    const portArray = Array.isArray(currentPorts) ? currentPorts : [];
    
    const allAutoOptions = [
      ...llmProviderOptions,
      ...blockchainNetworkOptions,
      ...persistenceAdapterOptions,
      ...messagingAdapterOptions,
      ...telemetryProviderOptions,
    ];
    
    // Identify which of the current ports were manually added by the user.
    const manualPorts = portArray.filter(port => !allAutoOptions.includes(port as any));

    const newPortSet = new Set([...manualPorts, ...autoSelectedPorts]);
    const newPorts = Array.from(newPortSet);

    const sortedCurrentPorts = [...portArray].sort();
    const sortedNewPorts = [...newPorts].sort();

    if (JSON.stringify(sortedNewPorts) !== JSON.stringify(sortedCurrentPorts)) {
        setValue('externalApiPorts', newPorts, { shouldDirty: true, shouldValidate: true });
    }
  }, [autoSelectedPorts, setValue, getValues]);

  const getEntityPlaceholder = () => {
    const examples = ['Order', 'Product', 'Customer'];
    if (withLlm) examples.unshift('Prompt', 'ChatSession');
    if (withBlockchain) examples.unshift('Transaction', 'Wallet');
    return `e.g., ${examples[0]}`;
  };

  const getUseCasePlaceholder = () => {
    const examples = ['CreateOrder', 'GetOrderDetails'];
    if (withLlm) examples.unshift('GenerateText', 'AnalyzeImage');
    if (withBlockchain) examples.unshift('SubmitTransaction', 'GetWalletBalance');
    return `e.g., ${examples[0]}`;
  };

  const getExternalApiPlaceholder = () => {
    const examples = ['Stripe', 'SendGrid'];
    return `e.g., ${examples[0]}`;
  };

  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="contextName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bounded Context Name</FormLabel>
            <FormControl>
              <TagInput
                {...field}
                placeholder="e.g., Ordering, Identity, Agent"
                onChange={(tags) => field.onChange(tags)}
                value={field.value ? [field.value] : []}
                max={1}
              />
            </FormControl>
            <FormDescription className="font-light">
              The primary vertical slice or domain of your project.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="entities"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Core Entities</FormLabel>
            <FormControl>
              <TagInput
                {...field}
                placeholder={getEntityPlaceholder()}
                onChange={(tags) => field.onChange(tags)}
                value={field.value || []}
              />
            </FormControl>
            <FormDescription className="font-light">
              The main domain objects. Press Enter to add a new tag.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="useCases"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Use Cases</FormLabel>
            <FormControl>
              <TagInput
                {...field}
                placeholder={getUseCasePlaceholder()}
                onChange={(tags) => field.onChange(tags)}
                value={field.value || []}
              />
            </FormControl>
            <FormDescription className="font-light">
              The application's inbound ports. Press Enter to add a new tag.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="externalApiPorts"
        render={({ field }) => (
          <FormItem>
            <FormLabel>External API Ports</FormLabel>
            <FormControl>
               <TagInput
                {...field}
                placeholder={getExternalApiPlaceholder()}
                onChange={(tags) => field.onChange(tags)}
                value={field.value || []}
                readOnlyTags={autoSelectedPorts}
              />
            </FormControl>
            <FormDescription className="font-light">
              Outbound ports for external services. Selections from previous steps are auto-added and cannot be removed here.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
