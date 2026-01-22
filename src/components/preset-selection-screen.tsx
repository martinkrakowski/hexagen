
"use client";

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { type FC, useEffect } from 'react';
import { Eye, Edit, Trash2, RotateCcw } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SavedProject } from './cli-tool';
import { cn } from '@/lib/utils';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "@/components/ui/form";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Image from 'next/image';


const projectConfigSchema = z.object({
  withLlm: z.boolean().default(false),
  withBlockchain: z.boolean().default(false),
  llmProviders: z.array(z.string()).default([]),
  blockchainNetworks: z.array(z.string()).default([]),
  rootName: z.string().min(2, { message: "Project name must be at least 2 characters." }),
  workspaceScope: z.string().min(2, { message: "Organization scope must be at least 2 characters." }),
  contextName: z.string().min(2, { message: "Context name must be at least 2 characters." }),
  entities: z.string().min(2, { message: "Please define at least one entity." }),
  useCases: z.string().min(2, { message: "Please define at least one use case." }),
  externalApiPorts: z.string().optional().default(""),
  persistenceAdapter: z.enum(["Prisma", "TypeORM", "Mongoose", "Drizzle"]).default("Prisma"),
  messagingAdapter: z.enum(["BullMQ", "Temporal", "RabbitMQ"]).default("BullMQ"),
  telemetryProvider: z.enum(["OpenTelemetry", "Prometheus", "Winston"]).default("OpenTelemetry"),
  apiFramework: z.enum(["NestJS", "Fastify", "Express"]).default("NestJS"),
  uiFramework: z.enum(["Next.js", "Remix", "React Router 7", "Vue.js", "Angular"]).default("Next.js"),
});

export type ProjectConfig = z.infer<typeof projectConfigSchema>;

const emptyFormValues: ProjectConfig = {
  withLlm: false,
  withBlockchain: false,
  llmProviders: [],
  blockchainNetworks: [],
  rootName: "",
  workspaceScope: "",
  contextName: "",
  entities: "",
  useCases: "",
  externalApiPorts: "",
  persistenceAdapter: "Prisma",
  messagingAdapter: "BullMQ",
  telemetryProvider: "OpenTelemetry",
  apiFramework: "NestJS",
  uiFramework: "Next.js",
};

const projectAddons = [
  {
    id: 'withLlm' as const,
    title: 'LLM-Optimized Hexagonal Project',
    description: 'Add-on for multi-LLM apps. Adds provider-agnostic ports, orchestration, fallback/routing, and adapters for OpenAI, Grok, Claude, Gemini, Ollama, etc.'
  },
  {
    id: 'withBlockchain' as const,
    title: 'Blockchain-Optimized Hexagonal Project',
    description: 'Add-on for multi-chain apps. Adds chain-agnostic ports for reading/writing, events, contract calls, wallets, and RPCs. Presets for Ethereum, Solana, Cosmos, Aptos, and more.'
  }
];

const llmProviderOptions = [
  // Cloud APIs
  "OpenAI",
  "Anthropic",
  "Grok",
  "Gemini",
  "MistralAI",
  "Replicate",
  // Local Servers
  "Ollama",
  "LocalAI",
  "vLLM",
  "LM Studio",
  "Jan",
  "AnythingLLM",
  "llamafile",
  // In-Process Libraries
  "llama.cpp",
  "node-llama-cpp",
  "llama-node",
  "llamajs",
  "WebLLM",
  "Transformers.js",
  "GPT4All",
  // Proxies / Unifiers
  "LiteLLM",
  // Hardware Specific
  "TensorRT-LLM",
  "mistral.rs",
];
const blockchainNetworkOptions = ["Ethereum", "Solana", "Cosmos", "Polygon", "Arbitrum"];

const wizardSteps = [
  {
    id: "project_type",
    title: "Project Type",
    description: "Start with a general-purpose project and add specialized components.",
    fields: ["withLlm", "withBlockchain"],
  },
  {
    id: "llm_config",
    title: "LLM Provider Configuration",
    description: "Choose the LLM providers you want to integrate. Ports and adapters will be generated.",
    fields: ["llmProviders"],
    condition: (form: ReturnType<typeof useForm<ProjectConfig>>) => form.getValues('withLlm'),
  },
  {
    id: "blockchain_config",
    title: "Blockchain Network Configuration",
    description: "Choose the blockchain networks you want to support. Ports and adapters will be generated.",
    fields: ["blockchainNetworks"],
    condition: (form: ReturnType<typeof useForm<ProjectConfig>>) => form.getValues('withBlockchain'),
  },
  {
    id: "workspace",
    title: "Workspace Identity",
    description: "Define your project's name and monorepo scope.",
    fields: ["rootName", "workspaceScope"],
  },
  {
    id: "core",
    title: "Hexagon Core",
    description: "Define the core business logic of your application.",
    fields: ["contextName", "entities", "useCases", "externalApiPorts"],
  },
  {
    id: "drivers",
    title: "Inbound Drivers (Apps)",
    description: "Select the frameworks for your primary entry points (API and UI).",
    fields: ["apiFramework", "uiFramework"],
  },
  {
    id: "data_messaging_adapters",
    title: "Outbound Adapters (Data & Messaging)",
    description: "Choose implementations for data persistence and background jobs.",
    fields: ["persistenceAdapter", "messagingAdapter"],
  },
  {
    id: "observability_adapter",
    title: "Outbound Adapters (Observability)",
    description: "Select a tool for application logging, tracing, and monitoring.",
    fields: ["telemetryProvider"],
  },
];

const HexRocketIllustration = () => (
    <div className="hidden md:flex md:w-1/3 bg-gray-50 items-center justify-center p-8 border-r border-gray-100">
        <Image
            src="https://bd449392-d8ac-45c7-94f6-80714184053a-00-35rqfdtmrndqs.picard.replit.dev/@fs/home/runner/workspace/attached_assets/generated_images/ubuntu_installer_style_rocket_illustration.png"
            alt="HexaGen Rocket Illustration"
            width={280}
            height={280}
            className="mix-blend-multiply opacity-90"
        />
    </div>
);


interface PresetSelectionScreenProps {
  onGenerate: (config: ProjectConfig, id?: string) => void;
  isClient: boolean;
  savedProjects: SavedProject[];
  handleView: (project: SavedProject) => void;
  handleEdit: (project: SavedProject) => void;
  handleDelete: (project: SavedProject) => void;
  onGoToNew: () => void;
  initialConfig?: Partial<ProjectConfig>;
  projectId?: string;
}

const ClickableCardLabel = ({
  children,
  isChecked,
  isDisabled,
}: {
  children: React.ReactNode;
  isChecked: boolean;
  isDisabled?: boolean;
}) => {
  const { formItemId } = useFormField();
  return (
    <label
      htmlFor={formItemId}
      className={cn(
        "flex items-start gap-4 p-4 rounded-lg border-2 transition-all",
        isChecked
          ? "border-accent bg-accent/10"
          : "border-border hover:border-muted-foreground/50 hover:bg-muted/20",
        !isDisabled && "cursor-pointer",
        isDisabled && "cursor-not-allowed"
      )}
    >
      {children}
    </label>
  );
};


export const PresetSelectionScreen: FC<PresetSelectionScreenProps> = ({
    onGenerate,
    isClient,
    savedProjects,
    handleView,
    handleEdit,
    handleDelete,
    onGoToNew,
    initialConfig,
    projectId,
}) => {
    const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
    const [wizardView, setWizardView] = React.useState<'steps' | 'previous_projects'>('steps');
    const [showResetConfirm, setShowResetConfirm] = React.useState(false);
    
    const form = useForm<ProjectConfig>({
        resolver: zodResolver(projectConfigSchema),
        defaultValues: emptyFormValues,
        mode: "onChange",
    });
    const { formState: { isDirty } } = form;

    const sortedProjects = React.useMemo(() => {
        return [...savedProjects].sort((a, b) => b.id.localeCompare(a.id));
    }, [savedProjects]);

    useEffect(() => {
        if (initialConfig) {
            form.reset({
                ...emptyFormValues,
                ...initialConfig,
            });
            setWizardView('steps');
            setCurrentStepIndex(0);
        }
    }, [initialConfig, form.reset]);

    const handleEditProject = (project: SavedProject) => {
        handleEdit(project);
    }
    
    const handleBackFromPrevious = () => {
        onGoToNew();
        setWizardView('steps');
        setCurrentStepIndex(0);
        form.reset(emptyFormValues);
    }

    const handleCancelEdit = () => {
        onGoToNew();
        setWizardView('previous_projects');
    };

    const withLlm = form.watch("withLlm");
    const withBlockchain = form.watch("withBlockchain");

    const visibleSteps = React.useMemo(() => wizardSteps.filter(s => !s.condition || s.condition(form)), [form, withLlm, withBlockchain]);
    const activeStepDefinition = visibleSteps[currentStepIndex];
    const isLastStep = currentStepIndex === visibleSteps.length - 1;
    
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
                    <Card className="w-full overflow-hidden shadow-2xl flex flex-col md:flex-row h-[800px] border-0">
                        <HexRocketIllustration />
                        <div className="w-full md:w-2/3 flex flex-col relative">
                            {wizardView === 'steps' ? (
                                <>
                                <div className='p-8 pb-0 flex flex-col'>
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-2xl font-light text-foreground">
                                            {activeStepDefinition.title}
                                        </h2>
                                        {projectId && <Badge variant="outline" className="font-normal bg-accent/10 text-accent border-accent/20">Editing</Badge>}
                                    </div>
                                    <p className="text-muted-foreground font-light mt-2 mb-6">
                                        {activeStepDefinition.description}
                                    </p>
                                </div>
                                <div className={cn("flex-1 flex flex-col min-h-[300px] overflow-hidden")}>
                                    <div className="space-y-6 overflow-y-auto px-10 py-4">
                                        {activeStepDefinition.id === 'project_type' && (
                                            <div className="space-y-4">
                                              <label className={cn("flex items-start gap-4 p-4 rounded-lg border-2 border-accent bg-accent/10")}>
                                                  <Checkbox checked disabled className="mt-1 opacity-50" />
                                                  <div className="grid gap-1.5 font-normal leading-normal flex-1">
                                                    <div className="font-medium">Standard Hexagonal Monorepo</div>
                                                    <div className="text-sm text-muted-foreground font-light leading-relaxed">General-purpose TypeScript monorepo with Yarn workspaces + Turborepo (fast builds & caching) and Vite (rapid dev & bundling). Includes Prisma, NestJS/Fastify, BullMQ, OpenTelemetry, and strict hexagonal boundaries.</div>
                                                  </div>
                                              </label>
        
                                              {projectAddons.map(item => (
                                                <FormField
                                                  key={item.id}
                                                  control={form.control}
                                                  name={item.id}
                                                  render={({ field }) => (
                                                    <FormItem>
                                                        <ClickableCardLabel isChecked={field.value} isDisabled={false}>
                                                            <FormControl>
                                                                <Checkbox
                                                                    checked={field.value}
                                                                    onCheckedChange={field.onChange}
                                                                    className="mt-1"
                                                                />
                                                            </FormControl>
                                                            <div className="grid gap-1.5 font-normal leading-normal flex-1">
                                                                <div className="font-medium">{item.title}</div>
                                                                <div className="text-sm text-muted-foreground font-light leading-relaxed">{item.description}</div>
                                                            </div>
                                                        </ClickableCardLabel>
                                                    </FormItem>
                                                  )}
                                                />
                                              ))}
                                            </div>
                                        )}
                                        {activeStepDefinition.id === 'llm_config' && (
                                          <FormField
                                            control={form.control}
                                            name="llmProviders"
                                            render={() => (
                                              <FormItem>
                                                <div className="mb-4">
                                                  <FormLabel className="text-base">LLM Providers</FormLabel>
                                                  <FormDescription className="font-light">Select which providers to set up adapters for.</FormDescription>
                                                </div>
                                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                                                {llmProviderOptions.map((item) => (
                                                  <FormField
                                                    key={item}
                                                    control={form.control}
                                                    name="llmProviders"
                                                    render={({ field }) => (
                                                      <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                                        <FormControl>
                                                          <Checkbox
                                                            checked={field.value?.includes(item)}
                                                            onCheckedChange={(checked) => {
                                                              return checked
                                                                ? field.onChange([...(field.value || []), item])
                                                                : field.onChange(field.value?.filter((value) => value !== item))
                                                            }}
                                                          />
                                                        </FormControl>
                                                        <FormLabel className="font-normal">{item}</FormLabel>
                                                      </FormItem>
                                                    )}
                                                  />
                                                ))}
                                                </div>
                                                <FormMessage />
                                              </FormItem>
                                            )}
                                          />
                                        )}
                                        {activeStepDefinition.id === 'blockchain_config' && (
                                          <FormField
                                            control={form.control}
                                            name="blockchainNetworks"
                                            render={() => (
                                              <FormItem>
                                                <div className="mb-4">
                                                  <FormLabel className="text-base">Blockchain Networks</FormLabel>
                                                  <FormDescription className="font-light">Select which networks to set up adapters for.</FormDescription>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                {blockchainNetworkOptions.map((item) => (
                                                  <FormField
                                                    key={item}
                                                    control={form.control}
                                                    name="blockchainNetworks"
                                                    render={({ field }) => (
                                                      <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                                        <FormControl>
                                                          <Checkbox
                                                            checked={field.value?.includes(item)}
                                                            onCheckedChange={(checked) => {
                                                              return checked
                                                                ? field.onChange([...(field.value || []), item])
                                                                : field.onChange(field.value?.filter((value) => value !== item))
                                                            }}
                                                          />
                                                        </FormControl>
                                                        <FormLabel className="font-normal">{item}</FormLabel>
                                                      </FormItem>
                                                    )}
                                                  />
                                                ))}
                                                </div>
                                                <FormMessage />
                                              </FormItem>
                                            )}
                                          />
                                        )}
                                        {activeStepDefinition.id === 'workspace' && (
                                            <div className="space-y-6">
                                                <FormField control={form.control} name="rootName" render={({ field }) => ( <FormItem> <FormLabel>Project Name</FormLabel> <FormControl> <Input placeholder="my-awesome-project" {...field} /> </FormControl> <FormDescription className="font-light">This will be the name of your root folder and in your package.json.</FormDescription> <FormMessage /> </FormItem> )}/>
                                                <FormField control={form.control} name="workspaceScope" render={({ field }) => ( <FormItem> <FormLabel>Workspace Scope</FormLabel> <FormControl> <Input placeholder="acme" {...field} /> </FormControl> <FormDescription className="font-light">The @namespace used for internal packages in your monorepo.</FormDescription> <FormMessage /> </FormItem> )}/>
                                            </div>
                                        )}
                                        {activeStepDefinition.id === 'core' && (
                                            <div className="space-y-4">
                                                <FormField control={form.control} name="contextName" render={({ field }) => ( <FormItem> <FormLabel>Bounded Context Name</FormLabel> <FormControl> <Input placeholder="e.g., Ordering, Identity" {...field} /> </FormControl> <FormDescription className="font-light">The primary vertical slice or domain of your project.</FormDescription> <FormMessage /> </FormItem> )}/>
                                                <FormField control={form.control} name="entities" render={({ field }) => ( <FormItem> <FormLabel>Core Entities</FormLabel> <FormControl> <Textarea placeholder="e.g., Order, Product, Customer" {...field} /> </FormControl> <FormDescription className="font-light">A comma-separated list of the main domain objects in your context.</FormDescription> <FormMessage /> </FormItem> )}/>
                                                <FormField control={form.control} name="useCases" render={({ field }) => ( <FormItem> <FormLabel>Use Cases</FormLabel> <FormControl> <Textarea placeholder="e.g., CreateOrder, GetOrder, AddOrderItem" {...field} /> </FormControl> <FormDescription className="font-light">A comma-separated list of the application's use cases (inbound ports).</FormDescription> <FormMessage /> </FormItem> )}/>
                                                <FormField control={form.control} name="externalApiPorts" render={({ field }) => ( <FormItem> <FormLabel>External API Ports</FormLabel> <FormControl> <Textarea placeholder="e.g., Stripe, SendGrid, GoogleMaps" {...field} /> </FormControl> <FormDescription className="font-light">A comma-separated list of external services to create outbound ports for.</FormDescription> <FormMessage /> </FormItem> )}/>
                                            </div>
                                        )}
                                        {activeStepDefinition.id === 'drivers' && (
                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <FormField control={form.control} name="apiFramework" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>API Framework</FormLabel> <FormDescription className="font-light">The driver for your API.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.apiFramework._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`api-${option}`} /> </FormControl> <FormLabel htmlFor={`api-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                                <FormField control={form.control} name="uiFramework" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>UI Framework</FormLabel> <FormDescription className="font-light">The driver for your user interface.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.uiFramework._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`ui-${option}`} /> </FormControl> <FormLabel htmlFor={`ui-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                            </div>
                                        )}
                                        {activeStepDefinition.id === 'data_messaging_adapters' && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                <FormField control={form.control} name="persistenceAdapter" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>Persistence</FormLabel> <FormDescription className="font-light">The ORM or query builder for data access.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.persistenceAdapter._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`persistence-${option}`} /> </FormControl> <FormLabel htmlFor={`persistence-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                                <FormField control={form.control} name="messagingAdapter" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>Messaging / Queue</FormLabel> <FormDescription className="font-light">The library for managing background jobs.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.messagingAdapter._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`messaging-${option}`} /> </FormControl> <FormLabel htmlFor={`messaging-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                            </div>
                                        )}
                                        {activeStepDefinition.id === 'observability_adapter' && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <FormField control={form.control} name="telemetryProvider" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>Telemetry</FormLabel> <FormDescription className="font-light">The tool for logging and tracing.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.telemetryProvider._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`telemetry-${option}`} /> </FormControl> <FormLabel htmlFor={`telemetry-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                </>
                            ) : (
                                <div className="flex-1 flex flex-col overflow-hidden">
                                     <div className='p-8 pb-0 flex flex-col'>
                                        <h2 className="text-2xl font-light text-foreground">Previously Generated Projects</h2>
                                        <p className="text-muted-foreground font-light mt-2 mb-6">View, edit, or delete your past configurations.</p>
                                     </div>
                                     <div className="flex-1 px-8 space-y-4 overflow-y-auto">
                                        {sortedProjects.map((saved, index) => (
                                            <div
                                                key={saved.id}
                                                className={cn(
                                                    'flex rounded-lg border bg-card overflow-hidden transition-all duration-500 ease-in-out hover:border-muted-foreground/50',
                                                    saved.isDeleting && '!max-h-0 !p-0 !my-0 !border-0 opacity-0'
                                                )}
                                            >
                                                <div className="flex w-10 items-center justify-center bg-secondary text-muted-foreground font-light text-[9px]">
                                                    {sortedProjects.length - index}
                                                </div>
                                                <div className="flex flex-1 items-center justify-between p-4">
                                                    <div>
                                                        <p className="font-semibold">{saved.name}</p>
                                                        <p className="text-sm text-muted-foreground">
                                                        Created: {saved.createdAt}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                            <Button type="button" variant="ghost" size="icon" onClick={() => handleView(saved)}>
                                                                <Eye className="h-5 w-5" />
                                                            </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent><p>View Project</p></TooltipContent>
                                                        </Tooltip>
                                                        </TooltipProvider>
                                                        <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                            <Button type="button" variant="ghost" size="icon" onClick={() => handleEditProject(saved)}>
                                                                <Edit className="h-5 w-5" />
                                                            </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent><p>Edit Config</p></TooltipContent>
                                                        </Tooltip>
                                                        </TooltipProvider>
                                                        <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                            <Button type="button" variant="destructive" size="icon" onClick={(e) => { e.preventDefault(); handleDelete(saved); }}>
                                                                <Trash2 className="h-5 w-5" />
                                                            </Button>
                                                            </TooltipTrigger>
                                                            <TooltipContent><p>Delete Project</p></TooltipContent>
                                                        </Tooltip>
                                                        </TooltipProvider>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <footer className="mt-auto flex items-center justify-between p-8 border-t border-gray-100 bg-white">
                                {wizardView === 'steps' ? (
                                    <>
                                        <div className="flex-1 flex justify-start items-center">
                                            <div className="flex gap-2">
                                                {visibleSteps.map((_, i) => (
                                                    <span key={i} className={cn("w-2.5 h-2.5 rounded-full", i === currentStepIndex ? 'bg-accent' : 'bg-muted')} />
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
                                                <Button type="button" variant="secondary" size="lg" onClick={handleCancelEdit}>
                                                    Cancel
                                                </Button>
                                            )}
                                            
                                            {currentStepIndex > 0 && (
                                                <Button type="button" variant="secondary" onClick={goToPrevStep} size="lg">
                                                    Back
                                                </Button>
                                            )}
                                            
                                            {currentStepIndex === 0 && !initialConfig && (
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            {/* The wrapper div is necessary for the tooltip to appear on a disabled button */}
                                                            <div>
                                                                <Button
                                                                    type="button"
                                                                    size="lg"
                                                                    variant="outline"
                                                                    className="bg-accent/10 hover:bg-accent/20 border-accent/20 text-accent hover:text-accent"
                                                                    disabled={!isClient || savedProjects.length === 0}
                                                                    onClick={() => setWizardView('previous_projects')}
                                                                >
                                                                    Previous Projects
                                                                </Button>
                                                            </div>
                                                        </TooltipTrigger>
                                                        {(!isClient || savedProjects.length === 0) && (
                                                            <TooltipContent>
                                                                <p>No previously saved projects</p>
                                                            </TooltipContent>
                                                        )}
                                                    </Tooltip>
                                                </TooltipProvider>
                                            )}

                                            <Button type="button" size="lg" onClick={goToNextStep}>
                                                {isLastStep ? (projectId ? "Update Project" : "Generate Project") : "Next"}
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="w-full flex justify-end">
                                        <Button type="button" size="lg" variant="secondary" onClick={handleBackFromPrevious}>
                                            Back
                                        </Button>
                                    </div>
                                )}
                            </footer>
                        </div>
                    </Card>
                </form>
            </Form>
            <AlertDialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset Configuration?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will discard all your current selections and return you to the first step. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleConfirmReset}>Reset</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

    

    

    

