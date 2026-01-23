
"use client";

import * as React from 'react';
import {
  Server, Monitor, GitBranch, Layers, Briefcase, ArrowRight, Database, Rabbit, Zap, Package, BrainCircuit, Code
} from 'lucide-react';
import type { ProjectConfig } from '@/components/project-wizard/config';
import { cn } from '@/lib/utils';

// Icon mapping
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
  return (
    <div
      className={cn("bg-white rounded-3xl p-5 shadow-xl border border-gray-200/50 w-full max-w-xs mx-auto")}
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
    </div>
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
              <div className="relative flex justify-center px-8 mt-8">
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
