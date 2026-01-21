
"use client";

import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useState, type FC, useEffect } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SavedProject } from './cli-tool';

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
  entities: z.string().min(2, { message: "Please define at least one entity." }).default("Task, Category, User"),
  useCases: z.string().min(2, { message: "Please define at least one use case." }).default("CreateTask, UpdateTaskStatus, GetUserTasks"),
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
        <div className="relative w-48 h-48">
            <svg className="absolute inset-0 w-full h-full text-slate-200" fill="none" viewBox="0 0 100 100">
                <path d="M0 25 L25 12.5 L50 25 L50 50 L25 62.5 L0 50 Z" stroke="currentColor" strokeWidth="1"/>
                <path d="M50 25 L75 12.5 L100 25 L100 50 L75 62.5 L50 50 Z" stroke="currentColor" strokeWidth="1"/>
                <path d="M25 62.5 L50 50 L75 62.5 L75 87.5 L50 100 L25 87.5 Z" stroke="currentColor" strokeWidth="1"/>
            </svg>
            <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-45">
                <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.54.96-1.64.96-2.52s-.25-1.98-.96-2.52c-1.5-1.26-2-5-2-5s3.74.5 5 2c.71.54.96 1.64.96 2.52s-.25 1.98-.96 2.52z"/>
                <path d="m21.5 2.5-19 19"/>
                <path d="M13 5.42c-1.1.43-2.3.43-3.4 0"/><path d="M7.5 10.5c-1.1.43-2.3.43-3.4 0"/><path d="M13 16.5c-1.1.43-2.3.43-3.4 0"/><path d="M18.5 10.5c-1.1.43-2.3.43-3.4 0"/>
            </svg>
        </div>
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
    const [step, setStep] = useState(0);

    const form = useForm<ProjectConfig>({
        resolver: zodResolver(projectConfigSchema),
        defaultValues: {
          ...projectConfigSchema.parse({}),
          ...initialConfig,
        },
        mode: "onChange",
      });

    useEffect(() => {
        if (initialConfig) {
          form.reset({
            ...projectConfigSchema.parse({}),
            ...initialConfig,
          });
          setStep(1); // Start at the workspace step if editing
        } else {
          form.reset(projectConfigSchema.parse({}))
          setStep(0);
        }
      }, [initialConfig, form]);

    async function goToNextStep() {
        const fields = wizardSteps[step].fields;
        const output = await form.trigger(fields as (keyof ProjectConfig)[]);
    
        if (!output) return;
    
        if (step < wizardSteps.length - 1) {
          setStep((prev) => prev + 1);
        }
    }

    function goToPrevStep() {
        if (step > 0) {
          setStep((prev) => prev - 1);
        }
    }

    function onSubmit(data: ProjectConfig) {
        onGenerate(data, projectId);
        form.reset(projectConfigSchema.parse({}));
        setStep(0);
    }

    const currentStepInfo = wizardSteps[step];

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Card className="w-full overflow-hidden shadow-lg flex flex-col">
                        <div className="flex flex-col md:flex-row flex-1 min-h-[450px]">
                            <HexRocketIllustration />
                            <div className="w-full md:w-2/3 p-8 flex flex-col">
                                <h2 className="text-2xl font-bold font-headline mb-2">{currentStepInfo.title}</h2>
                                {currentStepInfo.description && <p className="text-muted-foreground mb-6">{currentStepInfo.description}</p>}
                                
                                {step === 0 && (
                                    <FormField
                                        control={form.control}
                                        name="projectType"
                                        render={({ field }) => (
                                            <FormItem className="space-y-4">
                                                <FormControl>
                                                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="space-y-4">
                                                        {projectTypes.map(pt => (
                                                          <Label
                                                              key={pt.value}
                                                              htmlFor={pt.value}
                                                              className={`flex items-start space-x-4 border rounded-md p-4 cursor-pointer transition-colors hover:bg-accent/50 ${field.value === pt.value ? 'border-primary bg-primary/10' : 'border-input'}`}
                                                          >
                                                              <RadioGroupItem value={pt.value} id={pt.value} className="mt-1" />
                                                              <div className="grid gap-1.5 leading-normal">
                                                                  <p className="font-semibold">{pt.title}</p>
                                                                  <p className="text-sm text-muted-foreground">{pt.description}</p>
                                                              </div>
                                                          </Label>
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
                                        <div>
                                            <h3 className="font-semibold mb-2">API Framework</h3>
                                            <FormField
                                                control={form.control}
                                                name="apiFramework"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-3">
                                                    <FormDescription>The driver for your API.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-2" >
                                                            {projectConfigSchema.shape.apiFramework._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`apiFramework-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`apiFramework-${option}`} className="font-normal">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold mb-2">UI Framework</h3>
                                            <FormField
                                                control={form.control}
                                                name="uiFramework"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-3">
                                                    <FormDescription>The driver for your user interface.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-2" >
                                                            {projectConfigSchema.shape.uiFramework._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`uiFramework-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`uiFramework-${option}`} className="font-normal">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                )}
                                {step === 4 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div>
                                            <h3 className="font-semibold mb-2">Persistence</h3>
                                            <FormField
                                                control={form.control}
                                                name="persistenceAdapter"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-3">
                                                    <FormDescription>The ORM or query builder for data access.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-2" >
                                                            {projectConfigSchema.shape.persistenceAdapter._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`persistenceAdapter-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`persistenceAdapter-${option}`} className="font-normal">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold mb-2">Messaging / Queue</h3>
                                             <FormField
                                                control={form.control}
                                                name="messagingAdapter"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-3">
                                                    <FormDescription>The library for managing background jobs.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-2" >
                                                            {projectConfigSchema.shape.messagingAdapter._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`messagingAdapter-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`messagingAdapter-${option}`} className="font-normal">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                    </div>
                                )}
                                {step === 5 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                       <div>
                                            <h3 className="font-semibold mb-2">Telemetry</h3>
                                            <FormField
                                                control={form.control}
                                                name="telemetryProvider"
                                                render={({ field }) => (
                                                    <FormItem className="space-y-3">
                                                    <FormDescription>The tool for logging and tracing.</FormDescription>
                                                    <FormControl>
                                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-2" >
                                                            {projectConfigSchema.shape.telemetryProvider._def.innerType.options.map((option: string) => (
                                                                <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                                                    <FormControl>
                                                                        <RadioGroupItem value={option} id={`telemetryProvider-${option}`} />
                                                                    </FormControl>
                                                                    <FormLabel htmlFor={`telemetryProvider-${option}`} className="font-normal">{option}</FormLabel>
                                                                </FormItem>
                                                            ))}
                                                        </RadioGroup>
                                                    </FormControl>
                                                    <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                       </div>
                                    </div>
                                )}
                            </div>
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
                    </Card>
                </form>
            </Form>

            {isClient && savedProjects.length > 0 && (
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
