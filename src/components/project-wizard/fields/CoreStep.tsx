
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
import { useEffect, useMemo, useState } from "react";
import type { ProjectConfig } from "../config";
import {
  blockchainNetworkOptions,
  llmProviderOptions,
  messagingAdapterOptions,
  persistenceAdapterOptions,
  telemetryProviderOptions,
} from "../config";
import { TagInput } from "@/components/ui/tag-input";
import { Input } from "@/components/ui/input";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface CoreStepProps {
  onReadOnlyTagClick: (tag: string) => void;
}

export const CoreStep: React.FC<CoreStepProps> = ({ onReadOnlyTagClick }) => {
  const form = useFormContext<ProjectConfig>();
  const { watch, setValue, getValues, control } = form;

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
  ].filter(p => p && p !== 'None'), [persistenceAdapter, messagingAdapter, telemetryProvider, llmProviders, blockchainNetworks]);

  useEffect(() => {
    const currentPorts = getValues('externalApiPorts');
    const portArray = Array.isArray(currentPorts) ? currentPorts : [];
    
    const allAutoOptions = [
      ...llmProviderOptions,
      ...blockchainNetworkOptions,
      ...persistenceAdapterOptions,
      ...messagingAdapterOptions,
      ...telemetryProviderOptions,
    ];
    
    const manualPorts = portArray.filter(port => !allAutoOptions.some(opt => opt === port));

    const newPortSet = new Set([...manualPorts, ...autoSelectedPorts]);
    const newPorts = Array.from(newPortSet);

    const sortedCurrentPorts = [...portArray].sort();
    const sortedNewPorts = [...newPorts].sort();

    if (JSON.stringify(sortedNewPorts) !== JSON.stringify(sortedCurrentPorts)) {
        setValue('externalApiPorts', newPorts, { shouldDirty: true, shouldValidate: true });
    }
  }, [autoSelectedPorts, setValue, getValues]);

  const [customPortInput, setCustomPortInput] = useState('');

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

  return (
    <div className="space-y-4">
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
        control={control}
        name="externalApiPorts"
        render={({ field }) => {
          const allPorts = field.value || [];
          const manualPorts = allPorts.filter(p => !autoSelectedPorts.includes(p));

          const handleAddCustomPort = (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              const newPort = customPortInput.trim();
              if (newPort && !allPorts.includes(newPort)) {
                field.onChange([...allPorts, newPort]);
              }
              setCustomPortInput("");
            }
          };

          const handleRemoveCustomPort = (portToRemove: string) => {
            field.onChange(allPorts.filter(port => port !== portToRemove));
          };

          return (
            <FormItem>
              <FormLabel>External API Ports</FormLabel>
              <FormControl>
                <div className="rounded-lg border bg-background/50 p-4 space-y-4">
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                      Auto-generated (from Adapters)
                    </h3>
                    {autoSelectedPorts.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {autoSelectedPorts.map(port => (
                          <button
                            key={port}
                            type="button"
                            onClick={() => onReadOnlyTagClick(port)}
                            className={cn(badgeVariants({ variant: 'secondary' }), "cursor-pointer gap-1.5")}
                          >
                            <Sparkles className="h-3 w-3" />
                            {port}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No adapters selected yet.</p>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                      Custom Ports
                    </h3>
                    <div className="space-y-3">
                      {manualPorts.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {manualPorts.map(port => (
                            <Badge key={port} variant="secondary" className="gap-1.5 pr-1.5">
                              {port}
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomPort(port)}
                                className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <X className="h-3 w-3" />
                                <span className="sr-only">Remove {port}</span>
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                      <Input
                        placeholder="Add port (e.g. EmailService)..."
                        value={customPortInput}
                        onChange={(e) => setCustomPortInput(e.target.value)}
                        onKeyDown={handleAddCustomPort}
                      />
                    </div>
                  </div>
                </div>
              </FormControl>
              <FormDescription className="font-light">
                Outbound ports for external services. Auto-generated ports can be clicked to navigate.
              </FormDescription>
              <FormMessage />
            </FormItem>
          );
        }}
      />
      <FormField
        control={control}
        name="withDomainEvents"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <FormLabel>Enable Domain Events</FormLabel>
              <FormDescription className="font-light">
                Generate boilerplate for domain events for each use case.
              </FormDescription>
            </div>
            <FormControl>
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  );
};
