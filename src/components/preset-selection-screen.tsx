
"use client";

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { type FC, useEffect } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';


const projectConfigSchema = z.object({
  withLlm: z.boolean().default(false),
  withBlockchain: z.boolean().default(false),
  llmProviders: z.array(z.string()).default([]),
  blockchainNetworks: z.array(z.string()).default([]),
  rootName: z.string().min(2, { message: "Project name must be at least 2 characters." }).default("zen-task-manager"),
  workspaceScope: z.string().min(2, { message: "Organization scope must be at least 2 characters." }).default("zentask"),
  contextName: z.string().min(2, { message: "Context name must be at least 2 characters." }).default("task-management"),
  entities: z.string().min(2, { message: "Please define at least one entity." }).default("Task, Category, User, Tag"),
  useCases: z.string().min(2, { message: "Please define at least one use case." }).default("CreateTask, UpdateTaskStatus, GetUserTasks, DeleteTask"),
  externalApiPorts: z.string().optional().default("GoogleCalendar, Slack"),
  persistenceAdapter: z.enum(["Prisma", "TypeORM", "Mongoose", "Drizzle"]).default("Prisma"),
  messagingAdapter: z.enum(["BullMQ", "Temporal", "RabbitMQ"]).default("BullMQ"),
  telemetryProvider: z.enum(["OpenTelemetry", "Prometheus", "Winston"]).default("OpenTelemetry"),
  apiFramework: z.enum(["NestJS", "Fastify", "Express"]).default("NestJS"),
  uiFramework: z.enum(["Next.js", "Remix", "React Router 7", "Vue.js", "Angular"]).default("Next.js"),
});

export type ProjectConfig = z.infer<typeof projectConfigSchema>;

const projectAddons = [
  {
    id: 'withLlm' as const,
    title: 'LLM Hexagonal Project',
    description: 'Adds presets for multi-LLM integrations, orchestration, and specific provider ports.'
  },
  {
    id: 'withBlockchain' as const,
    title: 'Blockchain Hexagonal Project',
    description: 'Adds presets for multi-chain apps, including contract interaction and event listening ports.'
  }
];

const llmProviderOptions = [
  "OpenAI",
  "Anthropic",
  "Grok",
  "Gemini",
  "MistralAI",
  "Ollama",
  "Replicate",
  "llama.cpp",
  "LocalAI",
  "vLLM",
  "LM Studio",
  "GPT4All",
  "Jan",
  "AnythingLLM",
  "llamafile",
  "WebLLM",
  "node-llama-cpp",
  "llama-node",
  "llamajs",
  "Transformers.js",
  "TensorRT-LLM",
  "mistral.rs",
  "LiteLLM",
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
    fields: ["rootName", "workspaceScope"],
  },
  {
    id: "core",
    title: "Hexagon Core",
    fields: ["contextName", "entities", "useCases", "externalApiPorts"],
  },
  {
    id: "drivers",
    title: "Inbound Drivers (Apps)",
    fields: ["apiFramework", "uiFramework"],
  },
  {
    id: "data_messaging_adapters",
    title: "Outbound Adapters (Data & Messaging)",
    fields: ["persistenceAdapter", "messagingAdapter"],
  },
  {
    id: "observability_adapter",
    title: "Outbound Adapters (Observability)",
    fields: ["telemetryProvider"],
  },
];

const HexRocketIllustration = () => (
    <div className="hidden md:flex md:w-1/3 bg-slate-50 items-center justify-center p-8 border-r">
        <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-primary opacity-80 -rotate-45">
            <path d="M12,22a10,10,0,0,0,8.66-5H3.34A10,10,0,0,0,12,22Z"/>
            <path d="M12,2a10,10,0,0,1,8.66,5H3.34A10,10,0,0,1,12,2Z"/>
            <line x1="3.34" y1="7" x2="20.66" y2="7"/>
            <line x1="3.34" y1="17" x2="20.66" y2="17"/>
            <path d="M15.34,12l-6.68,3.8V8.2Z"/>
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.54.96-1.64.96-2.52s-.25-1.98-.96-2.52c-1.5-1.26-2-5-2-5s3.74.5 5 2c.71.54.96 1.64.96-2.52s-.25-1.98-.96-2.52z" transform="translate(14, -8) scale(0.6) rotate(45)"/>
        </svg>
    </div>
);


interface PresetSelectionScreenProps {
  onGenerate: (config: ProjectConfig, id?: string) => void;
  isClient: boolean;
  savedProjects: SavedProject[];
  handleView: (project: SavedProject) => void;
  handleEdit: (project: SavedProject) => void;
  handleDelete: (project: SavedProject) => void;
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
        "flex items-start space-x-4 border rounded-md p-4 transition-colors",
        isChecked
          ? "border-primary bg-primary/10"
          : "border-input",
        !isDisabled && "cursor-pointer hover:bg-accent/50",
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
    initialConfig,
    projectId,
}) => {
    const [currentStepIndex, setCurrentStepIndex] = React.useState(0);
    
    const form = useForm<ProjectConfig>({
        resolver: zodResolver(projectConfigSchema),
        defaultValues: {
          ...projectConfigSchema.parse({}),
          ...initialConfig,
        },
        mode: "onChange",
    });

    const withLlm = form.watch("withLlm");
    const withBlockchain = form.watch("withBlockchain");

    useEffect(() => {
        if (initialConfig) return; 

        const defaults = projectConfigSchema.parse({});
        let useCases = new Set(defaults.useCases.split(',').map(s => s.trim()).filter(Boolean));
        let externalApis = new Set((defaults.externalApiPorts || '').split(',').map(s => s.trim()).filter(Boolean));

        if (withLlm) {
            useCases.add('OrchestrateLlm');
            externalApis.add('LlmProvider');
            llmProviderOptions.forEach(p => externalApis.add(p));
        }

        if (withBlockchain) {
            useCases.add('ReadContractState').add('SubmitTransaction');
            externalApis.add('ChainReader').add('ChainWriter');
            blockchainNetworkOptions.forEach(p => externalApis.add(p));
        }
        
        form.setValue("useCases", Array.from(useCases).join(', '));
        form.setValue("externalApiPorts", Array.from(externalApis).join(', '));

    }, [withLlm, withBlockchain, form, initialConfig]);

    useEffect(() => {
        if (initialConfig) {
          form.reset({
            ...projectConfigSchema.parse({}),
            ...initialConfig,
          });
        } else {
          form.reset(projectConfigSchema.parse({}))
        }
        setCurrentStepIndex(0);
      }, [initialConfig, form]);
      
    const visibleSteps = React.useMemo(() => wizardSteps.filter(s => !s.condition || s.condition(form)), [form, withLlm, withBlockchain]);
    const activeStepDefinition = visibleSteps[currentStepIndex];
    const isLastStep = currentStepIndex === visibleSteps.length - 1;
    
    function onSubmit(data: ProjectConfig) {
        onGenerate(data, projectId);
        form.reset(projectConfigSchema.parse({}));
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

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Card className="w-full overflow-hidden shadow-lg flex flex-col md:flex-row min-h-[550px]">
                        <HexRocketIllustration />
                        <div className="w-full md:w-2/3 flex flex-col">
                            <div className='p-8 flex flex-col'>
                                <h2 className="text-2xl font-bold font-headline mb-2">{activeStepDefinition.title}</h2>
                                {activeStepDefinition.description && <p className="text-muted-foreground mb-6">{activeStepDefinition.description}</p>}
                            </div>

                            <div className="p-8 pt-0 flex-1">
                                {activeStepDefinition.id === 'project_type' && (
                                    <div className="space-y-4">
                                      <div className={cn("flex items-start space-x-4 border rounded-md p-4 bg-slate-50")}>
                                          <Checkbox checked disabled className="mt-1" />
                                          <div className="grid gap-1.5 font-normal leading-normal flex-1">
                                            <div className="font-semibold">All-purpose Hexagonal Project</div>
                                            <div className="text-sm text-muted-foreground">A general setup for any TypeScript app, with core adapters like Prisma and NestJS.</div>
                                          </div>
                                      </div>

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
                                                        <div className="font-semibold">{item.title}</div>
                                                        <div className="text-sm text-muted-foreground">{item.description}</div>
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
                                          <FormDescription>Select which providers to set up adapters for.</FormDescription>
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
                                          <FormDescription>Select which networks to set up adapters for.</FormDescription>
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
                                        <FormField control={form.control} name="rootName" render={({ field }) => ( <FormItem> <FormLabel>Project Name</FormLabel> <FormControl> <Input placeholder="my-awesome-project" {...field} /> </FormControl> <FormDescription>This will be the name of your root folder and in your package.json.</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="workspaceScope" render={({ field }) => ( <FormItem> <FormLabel>Workspace Scope</FormLabel> <FormControl> <Input placeholder="acme" {...field} /> </FormControl> <FormDescription>The @namespace used for internal packages in your monorepo.</FormDescription> <FormMessage /> </FormItem> )}/>
                                    </div>
                                )}
                                {activeStepDefinition.id === 'core' && (
                                    <div className="space-y-4">
                                        <FormField control={form.control} name="contextName" render={({ field }) => ( <FormItem> <FormLabel>Bounded Context Name</FormLabel> <FormControl> <Input placeholder="e.g., Ordering, Identity" {...field} /> </FormControl> <FormDescription>The primary vertical slice or domain of your project.</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="entities" render={({ field }) => ( <FormItem> <FormLabel>Core Entities</FormLabel> <FormControl> <Textarea placeholder="e.g., Order, Product, Customer" {...field} /> </FormControl> <FormDescription>A comma-separated list of the main domain objects in your context.</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="useCases" render={({ field }) => ( <FormItem> <FormLabel>Use Cases</FormLabel> <FormControl> <Textarea placeholder="e.g., CreateOrder, GetOrder, AddOrderItem" {...field} /> </FormControl> <FormDescription>A comma-separated list of the application's use cases (inbound ports).</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="externalApiPorts" render={({ field }) => ( <FormItem> <FormLabel>External API Ports</FormLabel> <FormControl> <Textarea placeholder="e.g., Stripe, SendGrid, GoogleMaps" {...field} /> </FormControl> <FormDescription>A comma-separated list of external services to create outbound ports for.</FormDescription> <FormMessage /> </FormItem> )}/>
                                    </div>
                                )}
                                {activeStepDefinition.id === 'drivers' && (
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <FormField control={form.control} name="apiFramework" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>API Framework</FormLabel> <FormDescription>The driver for your API.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.apiFramework._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`api-${option}`} /> </FormControl> <FormLabel htmlFor={`api-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="uiFramework" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>UI Framework</FormLabel> <FormDescription>The driver for your user interface.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.uiFramework._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`ui-${option}`} /> </FormControl> <FormLabel htmlFor={`ui-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                    </div>
                                )}
                                {activeStepDefinition.id === 'data_messaging_adapters' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <FormField control={form.control} name="persistenceAdapter" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>Persistence</FormLabel> <FormDescription>The ORM or query builder for data access.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.persistenceAdapter._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`persistence-${option}`} /> </FormControl> <FormLabel htmlFor={`persistence-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="messagingAdapter" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>Messaging / Queue</FormLabel> <FormDescription>The library for managing background jobs.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.messagingAdapter._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`messaging-${option}`} /> </FormControl> <FormLabel htmlFor={`messaging-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                    </div>
                                )}
                                {activeStepDefinition.id === 'observability_adapter' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormField control={form.control} name="telemetryProvider" render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel>Telemetry</FormLabel> <FormDescription>The tool for logging and tracing.</FormDescription> <FormControl> <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1"> {projectConfigSchema.shape.telemetryProvider._def.innerType.options.map((option: string) => ( <FormItem key={option} className="flex items-center space-x-3 space-y-0"> <FormControl> <RadioGroupItem value={option} id={`telemetry-${option}`} /> </FormControl> <FormLabel htmlFor={`telemetry-${option}`} className="font-normal cursor-pointer">{option}</FormLabel> </FormItem> ))} </RadioGroup> </FormControl> <FormMessage /> </FormItem> )}/>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-between items-center p-4 bg-slate-50 border-t">
                                <div className="flex space-x-2 items-center">
                                    {visibleSteps.map((_, i) => (
                                        <span key={i} className={`w-2 h-2 rounded-full ${i === currentStepIndex ? 'bg-primary' : 'bg-muted'}`} />
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    {currentStepIndex > 0 && (
                                        <Button type="button" variant="outline" onClick={goToPrevStep}>
                                            Back
                                        </Button>
                                    )}
                                    <Button type="button" onClick={goToNextStep}>
                                        {isLastStep ? (projectId ? "Update Project" : "Generate Project") : "Next"}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </form>
            </Form>

            {isClient && savedProjects.length > 0 && !initialConfig && (
                <div className="space-y-4 pt-8">
                    <div className='text-center'>
                        <h3 className="text-xl font-bold font-headline">Or, revisit a past project</h3>
                        <p className="text-muted-foreground">View, edit, or delete your previous configurations.</p>
                    </div>

                    {savedProjects.map((saved) => (
                        <div key={saved.id} className="flex items-center justify-between rounded-lg border bg-card p-4">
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
                                <Button variant="ghost" size="icon" onClick={() => handleView(saved)}>
                                    <Eye className="h-5 w-5" />
                                </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>View Project</p></TooltipContent>
                            </Tooltip>
                            </TooltipProvider>
                            <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(saved)}>
                                    <Edit className="h-5 w-5" />
                                </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>Edit Config</p></TooltipContent>
                            </Tooltip>
                            </TooltipProvider>
                            <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                <Button variant="destructive" size="icon" onClick={() => handleDelete(saved)}>
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>Delete Project</p></TooltipContent>
                            </Tooltip>
                            </TooltipProvider>
                        </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
