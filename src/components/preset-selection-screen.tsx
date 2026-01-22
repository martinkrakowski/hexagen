
"use client";

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const projectConfigSchema = z.object({
  projectType: z.enum(["all-purpose", "llm", "blockchain"]).default("all-purpose"),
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

const wizardSteps = [
  {
    id: "project_type",
    title: "Project Type",
    description: "What kind of hexagonal project would you like to generate?",
    fields: ["projectType"],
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

const projectTypes = [
    {
        value: 'all-purpose',
        title: 'All-purpose hexagonal project',
        description: 'A general setup for any TypeScript app, with core adapters like Prisma and Fastify.'
    },
    {
        value: 'llm',
        title: 'LLM hexagonal project (choose LLMs)',
        description: 'Optimized for multi-LLM integrations—select providers like OpenAI, Grok, or Claude during config.'
    },
    {
        value: 'blockchain',
        title: 'Blockchain hexagonal project (choose blockchains)',
        description: 'Tailored for multi-chain apps—pick chains like Ethereum or Solana, with adapter presets.'
    }
];

const HexRocketIllustration = () => (
    <div className="hidden md:flex md:w-1/3 bg-slate-50 items-center justify-center p-8 border-r">
        <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-primary opacity-80 -rotate-45">
            <path d="M12,22a10,10,0,0,0,8.66-5H3.34A10,10,0,0,0,12,22Z"/>
            <path d="M12,2a10,10,0,0,1,8.66,5H3.34A10,10,0,0,1,12,2Z"/>
            <line x1="3.34" y1="7" x2="20.66" y2="7"/>
            <line x1="3.34" y1="17" x2="20.66" y2="17"/>
            <path d="M15.34,12l-6.68,3.8V8.2Z"/>
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.54.96-1.64.96-2.52s-.25-1.98-.96-2.52c-1.5-1.26-2-5-2-5s3.74.5 5 2c.71.54.96 1.64.96 2.52s-.25-1.98-.96-2.52z" transform="translate(14, -8) scale(0.6) rotate(45)"/>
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
    const [step, setStep] = React.useState(0);
    const form = useForm<ProjectConfig>({
        resolver: zodResolver(projectConfigSchema),
        defaultValues: {
          ...projectConfigSchema.parse({}),
          ...initialConfig,
        },
        mode: "onChange",
      });

    const projectType = form.watch("projectType");
    useEffect(() => {
        if (initialConfig) return; 

        const defaults = projectConfigSchema.parse({});
        if (projectType === 'llm') {
            form.setValue("useCases", "CreateTask, UpdateTaskStatus, GetUserTasks, DeleteTask, OrchestrateLlm");
            form.setValue("externalApiPorts", "GoogleCalendar, Slack, LlmProvider, OpenAi, Anthropic, Grok");
        } else if (projectType === 'blockchain') {
            form.setValue("useCases", "CreateTask, UpdateTaskStatus, GetUserTasks, DeleteTask, ReadContractState, SubmitTransaction");
            form.setValue("externalApiPorts", "GoogleCalendar, Slack, ChainReader, ChainWriter, Ethereum, Solana");
        } else {
            form.setValue("useCases", defaults.useCases);
            form.setValue("externalApiPorts", defaults.externalApiPorts);
        }
    }, [projectType, form, initialConfig]);

    useEffect(() => {
        if (initialConfig) {
          form.reset({
            ...projectConfigSchema.parse({}),
            ...initialConfig,
          });
        } else {
          form.reset(projectConfigSchema.parse({}))
        }
      }, [initialConfig, form]);

    function onSubmit(data: ProjectConfig) {
        onGenerate(data, projectId);
        form.reset(projectConfigSchema.parse({}));
    }

    const goToNextStep = async () => {
        const fieldsToValidate = wizardSteps[step].fields as (keyof ProjectConfig)[];
        const isValid = await form.trigger(fieldsToValidate);
        if (isValid) {
            setStep((prev) => Math.min(prev + 1, wizardSteps.length - 1));
        }
    };

    const goToPrevStep = () => {
        setStep((prev) => Math.max(prev - 1, 0));
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Card className="w-full overflow-hidden shadow-lg flex flex-col md:flex-row min-h-[550px]">
                        <HexRocketIllustration />
                        <div className="w-full md:w-2/3 flex flex-col">
                            <div className='p-8 flex flex-col'>
                                <h2 className="text-2xl font-bold font-headline mb-2">{wizardSteps[step].title}</h2>
                                {wizardSteps[step].description && <p className="text-muted-foreground mb-6">{wizardSteps[step].description}</p>}
                            </div>

                            <div className="p-8 pt-0 flex-1">
                                {step === 0 && (
                                  <FormField
                                    control={form.control}
                                    name="projectType"
                                    render={({ field }) => (
                                      <FormItem className="space-y-3">
                                        <FormControl>
                                          <RadioGroup
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                            className="space-y-4"
                                          >
                                            {projectTypes.map((pt) => (
                                              <FormItem
                                                key={pt.value}
                                                className={cn(
                                                  "flex items-start space-x-4 border rounded-md p-4 cursor-pointer transition-colors",
                                                  field.value === pt.value ? "border-primary bg-primary/10" : "border-input hover:bg-accent/50"
                                                )}
                                              >
                                                <FormControl>
                                                  <RadioGroupItem value={pt.value} id={pt.value} className="mt-1" />
                                                </FormControl>
                                                <FormLabel
                                                  htmlFor={pt.value}
                                                  className="grid gap-1.5 font-normal leading-normal cursor-pointer flex-1"
                                                >
                                                  <div className="font-semibold">{pt.title}</div>
                                                  <div className="text-sm text-muted-foreground">{pt.description}</div>
                                                </FormLabel>
                                              </FormItem>
                                            ))}
                                          </RadioGroup>
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                )}
                                {step === 1 && (
                                    <div className="space-y-6">
                                        <FormField control={form.control} name="rootName" render={({ field }) => ( <FormItem> <FormLabel>Project Name</FormLabel> <FormControl> <Input placeholder="my-awesome-project" {...field} /> </FormControl> <FormDescription>This will be the name of your root folder and in your package.json.</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="workspaceScope" render={({ field }) => ( <FormItem> <FormLabel>Workspace Scope</FormLabel> <FormControl> <Input placeholder="acme" {...field} /> </FormControl> <FormDescription>The @namespace used for internal packages in your monorepo.</FormDescription> <FormMessage /> </FormItem> )}/>
                                    </div>
                                )}
                                {step === 2 && (
                                    <div className="space-y-4">
                                        <FormField control={form.control} name="contextName" render={({ field }) => ( <FormItem> <FormLabel>Bounded Context Name</FormLabel> <FormControl> <Input placeholder="e.g., Ordering, Identity" {...field} /> </FormControl> <FormDescription>The primary vertical slice or domain of your project.</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="entities" render={({ field }) => ( <FormItem> <FormLabel>Core Entities</FormLabel> <FormControl> <Textarea placeholder="e.g., Order, Product, Customer" {...field} /> </FormControl> <FormDescription>A comma-separated list of the main domain objects in your context.</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="useCases" render={({ field }) => ( <FormItem> <FormLabel>Use Cases</FormLabel> <FormControl> <Textarea placeholder="e.g., CreateOrder, GetOrder, AddOrderItem" {...field} /> </FormControl> <FormDescription>A comma-separated list of the application's use cases (inbound ports).</FormDescription> <FormMessage /> </FormItem> )}/>
                                        <FormField control={form.control} name="externalApiPorts" render={({ field }) => ( <FormItem> <FormLabel>External API Ports</FormLabel> <FormControl> <Textarea placeholder="e.g., Stripe, SendGrid, GoogleMaps" {...field} /> </FormControl> <FormDescription>A comma-separated list of external services to create outbound ports for.</FormDescription> <FormMessage /> </FormItem> )}/>
                                    </div>
                                )}
                                {step === 3 && (
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <FormField
                                            control={form.control}
                                            name="apiFramework"
                                            render={({ field }) => (
                                                <FormItem className="space-y-3">
                                                    <FormLabel>API Framework</FormLabel>
                                                    <FormDescription>The driver for your API.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                            {projectConfigSchema.shape.apiFramework._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`api-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`api-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                        )}/>
                                        <FormField
                                            control={form.control}
                                            name="uiFramework"
                                            render={({ field }) => (
                                                <FormItem className="space-y-3">
                                                    <FormLabel>UI Framework</FormLabel>
                                                    <FormDescription>The driver for your user interface.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                            {projectConfigSchema.shape.uiFramework._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                     <FormControl>
                                                                        <RadioGroupItem value={option} id={`ui-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`ui-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                        )}/>
                                    </div>
                                )}
                                {step === 4 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <FormField
                                            control={form.control}
                                            name="persistenceAdapter"
                                            render={({ field }) => (
                                                <FormItem className="space-y-3">
                                                    <FormLabel>Persistence</FormLabel>
                                                    <FormDescription>The ORM or query builder for data access.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                            {projectConfigSchema.shape.persistenceAdapter._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`persistence-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`persistence-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                        )}/>
                                        <FormField
                                            control={form.control}
                                            name="messagingAdapter"
                                            render={({ field }) => (
                                                <FormItem className="space-y-3">
                                                    <FormLabel>Messaging / Queue</FormLabel>
                                                    <FormDescription>The library for managing background jobs.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                            {projectConfigSchema.shape.messagingAdapter._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`messaging-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`messaging-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                        )}/>
                                    </div>
                                )}
                                {step === 5 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <FormField
                                            control={form.control}
                                            name="telemetryProvider"
                                            render={({ field }) => (
                                                <FormItem className="space-y-3">
                                                    <FormLabel>Telemetry</FormLabel>
                                                    <FormDescription>The tool for logging and tracing.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                            {projectConfigSchema.shape.telemetryProvider._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`telemetry-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`telemetry-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                        )}/>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-between items-center p-4 bg-slate-50 border-t">
                                <div className="flex space-x-2 items-center">
                                    {wizardSteps.map((_, i) => (
                                        <span key={i} className={`w-2 h-2 rounded-full ${i === step ? 'bg-primary' : 'bg-muted'}`} />
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    {step > 0 && (
                                        <Button type="button" variant="outline" onClick={goToPrevStep}>
                                            Back
                                        </Button>
                                    )}
                                    {step < wizardSteps.length - 1 ? (
                                        <Button type="button" onClick={goToNextStep}>
                                            Next
                                        </Button>
                                    ) : (
                                        <Button type="submit">
                                            {projectId ? "Update Project" : "Generate Project"}
                                        </Button>
                                    )}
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
