
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

const projectConfigSchema = z.object({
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
    id: "workspace",
    title: "Workspace Identity",
    fields: ["rootName", "workspaceScope"],
  },
  {
    id: "drivers",
    title: "Inbound Drivers",
    fields: ["apiFramework", "uiFramework"],
  },
  {
    id: "core",
    title: "Hexagon Core",
    fields: ["contextName", "entities", "useCases", "externalApiPorts"],
  },
  {
    id: "data_messaging_adapters",
    title: "Data & Messaging Adapters",
    fields: ["persistenceAdapter", "messagingAdapter"],
  },
  {
    id: "observability_adapter",
    title: "Observability Adapter",
    fields: ["telemetryProvider"],
  },
];


interface ProjectWizardProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onGenerate: (config: ProjectConfig, id?: string) => void;
  initialConfig?: Partial<ProjectConfig>;
  projectId?: string;
}

const RadioGroupField = ({ name, label, description, options, control }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem className="space-y-3">
        <FormLabel className="font-semibold">{label}</FormLabel>
        <FormDescription>{description}</FormDescription>
        <FormControl>
          <RadioGroup
            onValueChange={field.onChange}
            defaultValue={field.value}
            className="flex flex-col space-y-2"
          >
            {options.map((option: string) => (
              <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                <FormControl>
                  <RadioGroupItem value={option} />
                </FormControl>
                <FormLabel className="font-normal">{option}</FormLabel>
              </FormItem>
            ))}
          </RadioGroup>
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

export function ProjectWizard({ isOpen, onOpenChange, onGenerate, initialConfig, projectId }: ProjectWizardProps) {
  const [step, setStep] = React.useState(0);

  const form = useForm<ProjectConfig>({
    resolver: zodResolver(projectConfigSchema),
    defaultValues: {
      ...projectConfigSchema.parse({}),
      ...initialConfig,
    },
    mode: "onChange",
  });
  
  React.useEffect(() => {
    if (initialConfig) {
      form.reset({
        ...projectConfigSchema.parse({}),
        ...initialConfig,
      });
    } else {
      form.reset(projectConfigSchema.parse({}))
    }
  }, [initialConfig, form]);


  async function goToNextStep() {
    const fields = wizardSteps[step].fields;
    const output = await form.trigger(fields as (keyof ProjectConfig)[], { shouldFocus: true });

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
    onOpenChange(false);
    // Reset form for next time
    form.reset(projectConfigSchema.parse({}));
    setStep(0);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Project Configuration Wizard</DialogTitle>
          <DialogDescription>
            Step {step + 1} of {wizardSteps.length}: {wizardSteps[step].title}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="min-h-[350px] py-4">
              {step === 0 && (
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="rootName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name</FormLabel>
                        <FormControl>
                          <Input placeholder="my-awesome-project" {...field} />
                        </FormControl>
                        <FormDescription>This will be the name of your root folder and in your package.json.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="workspaceScope"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Workspace Scope</FormLabel>
                        <FormControl>
                          <Input placeholder="acme" {...field} />
                        </FormControl>
                        <FormDescription>The @namespace used for internal packages in your monorepo.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
              {step === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <RadioGroupField
                    name="apiFramework"
                    label="API Framework"
                    description="The driver for your API."
                    options={projectConfigSchema.shape.apiFramework._def.innerType.options}
                    control={form.control}
                  />
                  <RadioGroupField
                    name="uiFramework"
                    label="UI Framework"
                    description="The driver for your user interface."
                    options={projectConfigSchema.shape.uiFramework._def.innerType.options}
                    control={form.control}
                  />
                </div>
              )}
              {step === 2 && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="contextName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bounded Context Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Ordering, Identity" {...field} />
                        </FormControl>
                        <FormDescription>The primary vertical slice or domain of your project.</FormDescription>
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
                          <Textarea placeholder="e.g., Order, Product, Customer" {...field} />
                        </FormControl>
                        <FormDescription>A comma-separated list of the main domain objects in your context.</FormDescription>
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
                          <Textarea placeholder="e.g., CreateOrder, GetOrder, AddOrderItem" {...field} />
                        </FormControl>
                        <FormDescription>A comma-separated list of the application's use cases (inbound ports).</FormDescription>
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
                          <Textarea placeholder="e.g., Stripe, SendGrid, GoogleMaps" {...field} />
                        </FormControl>
                        <FormDescription>A comma-separated list of external services to create outbound ports for.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
              {step === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <RadioGroupField
                    name="persistenceAdapter"
                    label="Persistence"
                    description="The ORM or query builder for data access."
                    options={projectConfigSchema.shape.persistenceAdapter._def.innerType.options}
                    control={form.control}
                  />
                  <RadioGroupField
                    name="messagingAdapter"
                    label="Messaging / Queue"
                    description="The library for managing background jobs."
                    options={projectConfigSchema.shape.messagingAdapter._def.innerType.options}
                    control={form.control}
                  />
                </div>
              )}
              {step === 4 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <RadioGroupField
                    name="telemetryProvider"
                    label="Telemetry"
                    description="The tool for logging and tracing."
                    options={projectConfigSchema.shape.telemetryProvider._def.innerType.options}
                    control={form.control}
                  />
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:justify-between pt-4">
              <div>
                {step > 0 && (
                  <Button type="button" variant="outline" onClick={goToPrevStep}>
                    Back
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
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
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
