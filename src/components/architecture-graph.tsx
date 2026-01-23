
"use client";

import * as React from 'react';
import {
  Server, Monitor, GitBranch, Layers, Briefcase, ArrowRight, Database, Rabbit, Zap, Package, BrainCircuit, Code
} from 'lucide-react';
import type { ProjectConfig } from '@/components/project-wizard/config';
import { cn } from '@/lib/utils';
import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { persistenceAdapterMap, messagingAdapterMap, telemetryProviderMap, externalApiAdapterMap } from '@/lib/adapters';
import { DRIVER_MAP } from '@/lib/drivers';

// --- DATA MAPS ---

const ALL_TECH_DETAILS = {
  ...DRIVER_MAP,
  ...persistenceAdapterMap,
  ...messagingAdapterMap,
  ...telemetryProviderMap,
  ...externalApiAdapterMap,
};

const DESCRIPTION_MAP: Record<string, string> = {
  // Drivers
  'NestJS': 'A progressive Node.js framework for building efficient, reliable and scalable server-side applications.',
  'Fastify': 'A fast and low overhead web framework for Node.js, focused on developer experience.',
  'Express': 'A fast, unopinionated, and minimalist web framework for Node.js.',
  'Next.js': 'The React Framework for Production. It enables full-stack Web applications by extending React features.',
  'Remix': 'A full stack web framework that lets you focus on the user interface and work back through web standards.',
  'React Router 7': 'A declarative routing library for React, enabling navigation among views of various components in a React Application.',
  'Vue.js': 'The Progressive JavaScript Framework for building user interfaces on the web.',
  'Angular': 'A platform and framework for building single-page client applications using HTML and TypeScript.',

  // Persistence Adapters
  'Prisma': 'A next-generation Node.js and TypeScript ORM that makes database access easy with an intuitive data model.',
  'TypeORM': 'An ORM that can run in NodeJS, Browser, and other platforms, supporting both TypeScript and JavaScript.',
  'Mongoose': 'An Object Data Modeling (ODM) library for MongoDB and Node.js. It manages relationships between data.',
  'Drizzle': 'A lightweight and performant TypeScript ORM that feels like writing SQL.',

  // Messaging Adapters
  'BullMQ': 'A robust and fast job queue system for Node.js, built on top of Redis.',
  'Temporal': 'A durable execution system to write highly reliable and scalable applications using workflows.',
  'RabbitMQ': 'A popular open-source message broker that implements the Advanced Message Queuing Protocol (AMQP).',

  // Telemetry Providers
  'OpenTelemetry': 'An open-source observability framework for instrumenting, generating, collecting, and exporting telemetry data.',
  'Prometheus': 'An open-source systems monitoring and alerting toolkit with a dimensional data model.',
  'Winston': 'A versatile logging library for Node.js with support for multiple transports.',

  // External APIs / LLM Providers
  'OpenAI': 'Provides access to powerful AI models like GPT-4 for various natural language processing tasks.',
  'Anthropic': 'AI safety and research company, creators of the Claude family of large language models.',
  'Grok': 'A conversational AI from xAI, designed to answer questions with a bit of wit and a rebellious streak.',
  'Gemini': 'A family of multimodal AI models developed by Google AI.',
  'MistralAI': 'A European company developing high-performance open-source and commercial large language models.',
  'Replicate': 'Run open-source machine learning models with a cloud API, without having to set up servers.',
  'Ollama': 'Run large language models, like Llama 2, locally on your own machine.',
  'LocalAI': 'A drop-in replacement REST API that\'s compatible with OpenAI API specifications for local inferencing.',
  'vLLM': 'A fast and easy-to-use library for LLM inference and serving.',
  'LM Studio': 'Discover, download, and run local LLMs from a simple desktop application.',
  'Jan': 'An open-source ChatGPT alternative that runs 100% offline on your computer.',
  'AnythingLLM': 'A full-stack, private ChatGPT alternative that you can host yourself.',
  'llamafile': 'A way to distribute and run large language models with a single file.',
  'llama.cpp': 'A port of Facebook\'s LLaMA model in C/C++ for efficient inference.',
  'node-llama-cpp': 'Node.js bindings for llama.cpp, allowing you to run LLMs in Node.',
  'llama-node': 'A library to run Llama models on Node.js with hardware acceleration.',
  'llamajs': 'A JavaScript library to run Llama models in Node.js.',
  'WebLLM': 'Run high-performance LLM chat models directly in the browser with WebGPU.',
  'Transformers.js': 'State-of-the-art Machine Learning for the web. Run 🤗 Transformers directly in your browser.',
  'GPT4All': 'A free-to-use, locally running, privacy-aware chatbot. No GPU or internet required.',
  'TensorRT-LLM': 'A comprehensive library for optimizing and deploying LLMs on NVIDIA GPUs.',
  'mistral.rs': 'A Rust-based implementation for running Mistral models.',
  'LiteLLM': 'A simple library to call any LLM using the OpenAI format.',
  'Stripe': 'A suite of payment APIs that powers commerce for online businesses of all sizes.',
  'SendGrid': 'A cloud-based email delivery service that assists businesses with email delivery.',
  'GoogleMaps': 'Provides APIs for maps, routes, and places to create location-based applications.',

  // Blockchain Networks
  'Ethereum': 'A decentralized, open-source blockchain with smart contract functionality.',
  'Solana': 'A high-performance blockchain supporting builders around the world creating crypto apps that scale.',
  'Cosmos': 'An ever-expanding ecosystem of interconnected apps and services, built for a decentralized future.',
  'Polygon': 'A "layer 2" scaling solution that runs alongside the Ethereum blockchain, allowing for speedy transactions and low fees.',
  'Arbitrum': 'A layer 2 scaling solution for Ethereum designed to improve the speed and scalability of smart contracts.',
};

const ICON_MAP: Record<string, React.ReactNode> = {
  // Drivers
  'NestJS': <Server />, 'Fastify': <Server />, 'Express': <Server />,
  'Next.js': <Monitor />, 'Remix': <Monitor />, 'React Router 7': <Monitor />, 'Vue.js': <Monitor />, 'Angular': <Monitor />,
  // Adapters
  'Prisma': <Database />, 'TypeORM': <Database />, 'Mongoose': <Database />, 'Drizzle': <Database />,
  'BullMQ': <Rabbit />, 'Temporal': <Rabbit />, 'RabbitMQ': <Rabbit />,
  'OpenTelemetry': <GitBranch />, 'Prometheus': <GitBranch />, 'Winston': <GitBranch />,
  'DefaultExternal': <Zap />,
  'DefaultLlm': <BrainCircuit />,
  'DefaultBlockchain': <Package />
};

// --- SUB-COMPONENTS ---

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-center font-mono text-xs uppercase tracking-widest text-gray-400 mb-8">{children}</h2>
);

const TechTag = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">{children}</div>
);

const AdapterNode = ({
  icon,
  title,
  subtitle,
  tags,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  tags: string[];
}) => {
  const description = DESCRIPTION_MAP[title];
  const techDetails = ALL_TECH_DETAILS[title as keyof typeof ALL_TECH_DETAILS] as any;
  const dependencies = techDetails?.dependencies || techDetails?.deps;
  const devDependencies = techDetails?.devDependencies || techDetails?.devDeps;

  const hasPackageInfo = dependencies || devDependencies;

  const tooltipContent = (
    <div className="max-w-xs p-2">
      <h4 className="font-bold mb-1">{title}</h4>
      {description && <p className="text-sm text-muted-foreground mb-2">{description}</p>}
      
      {hasPackageInfo && (
        <>
          <Separator className="my-2" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Package Info</h4>
          <div className="font-mono text-xs space-y-1">
            {dependencies && Object.entries(dependencies).map(([pkg, version]) => (
              <div key={pkg} className="flex justify-between"><span>{pkg}</span><span>{version as string}</span></div>
            ))}
            {devDependencies && Object.entries(devDependencies).map(([pkg, version]) => (
              <div key={pkg} className="flex justify-between text-muted-foreground/80"><span>{pkg} (dev)</span><span>{version as string}</span></div>
            ))}
          </div>
        </>
      )}
    </div>
  );
  
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300 }}
            className={cn("bg-white rounded-3xl p-5 shadow-xl border border-gray-200/50 w-full max-w-xs mx-auto cursor-help")}
          >
            <div className="flex items-start gap-4">
              <div className="bg-gray-50 p-3 rounded-2xl text-gray-600">
                {icon}
              </div>
              <div className="flex-1">
                <p className="text-[10px] uppercase font-semibold tracking-wider text-gray-400">{subtitle}</p>
                <h3 className="font-bold text-gray-800 text-base">{title}</h3>
              </div>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {tags.map(tag => <TechTag key={tag}>{tag}</TechTag>)}
              </div>
            )}
          </motion.div>
        </TooltipTrigger>
        <TooltipContent>
          {tooltipContent}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};


const DataArrow = () => (
    <ArrowRight
      className="text-emerald-400/80 animate-pulse"
      size={20}
    />
);

const CorePortTag = ({ children, color, icon }: { children: React.ReactNode; color: 'blue' | 'emerald'; icon: React.ReactNode }) => {
    const bgClass = color === 'blue' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700';
    return (
        <div className={cn("flex items-center gap-1.5 font-mono text-xs px-2.5 py-1.5 rounded-lg font-semibold shadow-sm", bgClass)}>
            {icon}
            {children}
        </div>
    )
}

const Legend = () => (
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-gray-200/50 rounded-[2rem] px-8 py-4 shadow-lg">
        <div className="flex items-center gap-8 text-xs text-gray-500 font-medium">
            <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-blue-500" /> Primary Adapters
            </div>
            <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-purple-500" /> Core Hexagon
            </div>
            <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-emerald-500" /> Secondary Adapters
            </div>
        </div>
    </div>
)

export function ArchitectureGraph({ config }: { config: ProjectConfig | null }) {
    if (!config) return null;

    const {
        rootName, contextName, entities, useCases, apiFramework, uiFramework, persistenceAdapter, messagingAdapter, telemetryProvider, externalApiPorts,
        withLlm, withBlockchain, llmProviders, blockchainNetworks
    } = config;
    
    const entityList = entities.split(',').map(e => e.trim()).filter(Boolean);
    const useCaseList = useCases.split(',').map(u => u.trim()).filter(Boolean);
    const externalApiList = (externalApiPorts || '').split(',').map(p => p.trim()).filter(Boolean);
    const llmProviderList = llmProviders || [];
    const blockchainNetworkList = blockchainNetworks || [];

    const drivers = [
      { name: apiFramework, type: 'API', tags: [apiFramework] },
      { name: uiFramework, type: 'UI', tags: [uiFramework] }
    ];

    const drivenAdapters = [
      { name: persistenceAdapter, type: 'Persistence', tags: [persistenceAdapter, 'Database'] },
      { name: messagingAdapter, type: 'Messaging', tags: [messagingAdapter, 'Queue'] },
      { name: telemetryProvider, type: 'Telemetry', tags: [telemetryProvider, 'Monitoring'] },
      ...externalApiList.map(api => ({ name: api, type: 'External API', tags: [api, 'SaaS']})),
      ...(withLlm ? llmProviderList.map(p => ({ name: p, type: 'LLM Provider', tags: [p, 'AI']})) : []),
      ...(withBlockchain ? blockchainNetworkList.map(p => ({ name: p, type: 'Blockchain Network', tags: [p, 'Web3']})) : []),
    ].filter(a => a.name);

    return (
      <div className="relative bg-gray-50 text-gray-800 p-8 md:p-16 min-h-full overflow-hidden font-sans">
        <div className="absolute inset-0 z-0 bg-gray-50 [mask-image:radial-gradient(ellipse_at_center,theme(colors.gray.100)_20%,transparent_80%)]" />
        <div className="absolute inset-0 z-0 opacity-[0.03] [background-image:linear-gradient(to_right,hsl(var(--primary))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary))_1px,transparent_1px)] [background-size:40px_40px]" />
        
        <div className="relative z-10 max-w-7xl mx-auto">
            <h1 className="text-center text-4xl font-light tracking-tighter mb-4">Architecture: <span className="text-blue-600 font-medium">{rootName}</span></h1>
            <p className="text-center text-gray-500 mb-20">Visualizing the flow of control in a hexagonal system.</p>

            <div className="flex items-start justify-center gap-10">
              {/* Drivers Column */}
              <div className="w-[320px] space-y-6">
                <SectionTitle>Primary Adapters (Drivers)</SectionTitle>
                {drivers.map((driver, i) => (
                  <div key={driver.name + i} className="grid grid-cols-[1fr_auto] gap-6 items-center">
                    <AdapterNode
                      icon={ICON_MAP[driver.name] || <Code />}
                      title={driver.name}
                      subtitle={driver.type}
                      tags={driver.tags}
                    />
                    <DataArrow />
                  </div>
                ))}
              </div>

              {/* Core Hexagon */}
               <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="relative flex justify-center px-8 mt-8 cursor-help">
                      <div className="absolute inset-0 bg-blue-500/10 blur-[100px] rounded-full" />
                      <div className="relative bg-white/80 border border-gray-200/50 rounded-[2.5rem] p-8 w-[460px] shadow-2xl backdrop-blur-lg">
                        <SectionTitle>Core Hexagon</SectionTitle>
                        <div className="flex items-center gap-3 justify-center mb-6">
                            <div className="bg-purple-500/10 p-3 rounded-2xl text-purple-600">
                                <Package size={20}/>
                            </div>
                            <div>
                                <p className="text-xs uppercase font-semibold text-purple-400">Bounded Context</p>
                                <h3 className="font-bold text-purple-800 text-lg">{contextName}</h3>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mt-6">
                            <div className="bg-gray-50 rounded-2xl p-4 space-y-2 border border-gray-200/80">
                              <h4 className="font-bold text-sm text-gray-700 flex items-center gap-2"><Layers size={14}/> Domain</h4>
                              {entityList.map(e => <p key={e} className="text-xs text-gray-500 pl-2 border-l-2 border-gray-200 shadow-sm font-mono bg-white/50 py-1 rounded-r-md">{e}</p>)}
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-4 space-y-2 border border-gray-200/80">
                              <h4 className="font-bold text-sm text-gray-700 flex items-center gap-2"><Briefcase size={14}/> Application</h4>
                              {useCaseList.map(uc => <p key={uc} className="text-xs text-gray-500 pl-2 border-l-2 border-gray-200 shadow-sm font-mono bg-white/50 py-1 rounded-r-md">{uc}</p>)}
                            </div>
                        </div>

                        <div className="mt-6 space-y-4">
                            <div>
                              <h4 className="font-mono text-xs text-gray-400 mb-3 uppercase font-bold tracking-[0.15em]">Inbound Ports (API)</h4>
                              <div className="flex flex-wrap gap-2">
                                  {useCaseList.map(uc => <CorePortTag key={uc} color="blue" icon={<ArrowRight size={12}/>}>{`I${uc}Port`}</CorePortTag>)}
                              </div>
                            </div>
                             <div>
                              <h4 className="font-mono text-xs text-gray-400 mb-3 uppercase font-bold tracking-[0.15em]">Outbound Ports (SPI)</h4>
                              <div className="flex flex-wrap gap-2">
                                  {entityList.map(e => <CorePortTag key={e} color="emerald" icon={<ArrowRight size={12}/>}>{`I${e}Repository`}</CorePortTag>)}
                                  <CorePortTag color="emerald" icon={<ArrowRight size={12}/>}>IMessagingPort</CorePortTag>
                                  <CorePortTag color="emerald" icon={<ArrowRight size={12}/>}>ITelemetryPort</CorePortTag>
                                  {externalApiList.map(api => <CorePortTag key={api} color="emerald" icon={<ArrowRight size={12}/>}>{`I${api}Port`}</CorePortTag>)}
                                   {withLlm && <CorePortTag color="emerald" icon={<ArrowRight size={12}/>}>ILlmProviderPort</CorePortTag>}
                                   {withBlockchain && <CorePortTag color="emerald" icon={<ArrowRight size={12}/>}>IChainReaderPort</CorePortTag>}
                              </div>
                            </div>
                        </div>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                     <div className="max-w-xs p-2">
                      <h4 className="font-bold mb-1">Core Hexagon</h4>
                      <p className="text-sm text-muted-foreground">
                        The heart of your application, containing all business logic. It is completely isolated from external concerns like databases or UI frameworks.
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Driven Adapters Column */}
              <div className="w-[320px] space-y-6">
                <SectionTitle>Secondary Adapters (Driven)</SectionTitle>
                 {drivenAdapters.map((adapter, i) => {
                    let icon = ICON_MAP[adapter.name] || ICON_MAP['DefaultExternal'];
                    if (adapter.type === 'LLM Provider') icon = ICON_MAP['DefaultLlm'];
                    if (adapter.type === 'Blockchain Network') icon = ICON_MAP['DefaultBlockchain'];
                    
                    return (
                      <div key={adapter.name + i} className="grid grid-cols-[auto_1fr] gap-6 items-center">
                          <DataArrow />
                          <AdapterNode
                            icon={icon}
                            title={adapter.name}
                            subtitle={adapter.type}
                            tags={adapter.tags}
                          />
                      </div>
                    )
                })}
              </div>
            </div>
        </div>

        <Legend />
      </div>
    );
}
