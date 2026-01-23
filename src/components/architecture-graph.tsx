
"use client";

import * as React from 'react';
import { motion } from 'framer-motion';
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
  'DefaultLLM': <BrainCircuit />,
  'DefaultBlockchain': <Package />
};

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-center font-mono text-xs uppercase tracking-widest text-white/40 mb-6">{children}</h2>
);

const TechTag = ({ children }: { children: React.ReactNode }) => (
  <div className="text-[10px] bg-white/5 text-white/50 px-2 py-0.5 rounded-full">{children}</div>
);

const AdapterNode = ({
  icon,
  title,
  subtitle,
  tags,
  color,
  delay = 0
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  tags: string[];
  color: 'blue' | 'emerald';
  delay?: number;
}) => {
  const colorClass = color === 'blue' ? 'border-blue-500/50' : 'border-emerald-500/50';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1 }}
      whileHover={{ y: -5 }}
      className={cn("bg-[#1E293B]/60 border border-white/10 rounded-2xl p-4 shadow-xl backdrop-blur-lg w-full max-w-xs mx-auto", colorClass)}
    >
      <div className="flex items-start gap-4">
        <div className="bg-white/5 p-2 rounded-lg text-white/80">
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-[10px] uppercase font-mono tracking-wider text-white/40">{subtitle}</p>
          <h3 className="font-bold text-white text-sm">{title}</h3>
        </div>
      </div>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {tags.map(tag => <TechTag key={tag}>{tag}</TechTag>)}
        </div>
      )}
    </motion.div>
  );
};

const DataArrow = ({ delay }: { delay: number }) => (
    <ArrowRight
      className="text-emerald-400/50 animate-pulse"
      style={{ animationDelay: `${delay * 150}ms` }}
    />
);

const CorePortTag = ({ children, color, icon }: { children: React.ReactNode; color: 'blue' | 'emerald'; icon: React.ReactNode }) => {
    const bgClass = color === 'blue' ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400';
    return (
        <div className={cn("flex items-center gap-1.5 font-mono text-[10px] px-2 py-1 rounded-md", bgClass)}>
            {icon}
            {children}
        </div>
    )
}

const Legend = () => (
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-[#1E293B]/80 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-3 shadow-2xl">
        <div className="flex items-center gap-6 text-xs text-white/60">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" /> Primary Adapters
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-500" /> Core Hexagon
            </div>
            <div className="flex items-center gap-2">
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
      <div className="relative bg-[#020617] text-white p-8 md:p-16 min-h-full overflow-hidden font-sans">
        <div className="absolute inset-0 z-0 bg-[#0F172A] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="absolute inset-0 z-0 opacity-[0.05] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:40px_40px]" />
        
        <div className="relative z-10 max-w-7xl mx-auto">
            <h1 className="text-center text-3xl font-bold font-headline mb-4">Architecture: <span className="text-purple-400">{rootName}</span></h1>
            <p className="text-center text-white/50 mb-16">Visualizing the flow of control in a hexagonal system.</p>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1.5fr_auto_1fr] gap-8 items-center">
              <div className="space-y-6">
                <SectionTitle>Drivers</SectionTitle>
                {drivers.map((driver, i) => (
                    <AdapterNode
                      key={driver.name}
                      icon={ICON_MAP[driver.name] || <Code />}
                      title={driver.name}
                      subtitle={driver.type}
                      tags={driver.tags}
                      color="blue"
                      delay={i}
                    />
                ))}
              </div>
              
              <div className="hidden lg:flex flex-col items-center justify-around h-full">
                {drivers.map((driver, i) => (
                  <DataArrow key={driver.name} delay={i} />
                ))}
              </div>

              <div className="relative flex justify-center">
                <div className="absolute inset-0 bg-purple-500/20 blur-3xl" />
                <div className="relative bg-[#1E293B]/50 border border-purple-500/30 rounded-[2rem] p-6 w-[420px] backdrop-blur-xl">
                  <SectionTitle>Core Hexagon</SectionTitle>
                  <div className="flex items-center gap-2 justify-center mb-4">
                      <div className="bg-purple-500/20 p-2 rounded-lg text-purple-300">
                          <Package />
                      </div>
                      <div>
                          <p className="text-xs uppercase font-mono text-purple-300/60">Bounded Context</p>
                          <h3 className="font-bold text-purple-200">{contextName}</h3>
                      </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-6">
                      <div className="bg-[#0F172A] rounded-lg p-3 space-y-2">
                        <h4 className="font-bold text-sm text-white/80 flex items-center gap-2"><Layers size={14}/> Domain</h4>
                        {entityList.map(e => <p key={e} className="text-xs text-white/60 pl-2 border-l-2 border-white/10">{e}</p>)}
                      </div>
                      <div className="bg-[#0F172A] rounded-lg p-3 space-y-2">
                        <h4 className="font-bold text-sm text-white/80 flex items-center gap-2"><Briefcase size={14}/> Application</h4>
                        {useCaseList.map(uc => <p key={uc} className="text-xs text-white/60 pl-2 border-l-2 border-white/10">{uc}</p>)}
                      </div>
                  </div>

                  <div className="mt-4 space-y-3">
                      <div>
                        <h4 className="font-mono text-[10px] text-white/40 mb-2">INBOUND PORTS (API)</h4>
                        <div className="flex flex-wrap gap-2">
                            {useCaseList.map(uc => <CorePortTag key={uc} color="blue" icon={<ArrowRight size={12}/>}>{`I${uc}Port`}</CorePortTag>)}
                        </div>
                      </div>
                       <div>
                        <h4 className="font-mono text-[10px] text-white/40 mb-2">OUTBOUND PORTS (SPI)</h4>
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

              <div className="hidden lg:flex flex-col items-center justify-around h-full">
                {drivenAdapters.map((adapter, i) => <DataArrow key={adapter.name || i} delay={i + drivers.length} />)}
              </div>

              <div className="space-y-6">
                <SectionTitle>Driven Adapters</SectionTitle>
                 {drivenAdapters.map((adapter, i) => {
                    let icon = ICON_MAP[adapter.name] || ICON_MAP['DefaultExternal'];
                    if (adapter.type === 'LLM Provider') icon = ICON_MAP['DefaultLLM'];
                    if (adapter.type === 'Blockchain Network') icon = ICON_MAP['DefaultBlockchain'];
                    
                    return (<AdapterNode
                      key={adapter.name}
                      icon={icon}
                      title={adapter.name}
                      subtitle={adapter.type}
                      tags={adapter.tags}
                      color="emerald"
                      delay={i + drivers.length}
                    />)
                })}
              </div>
            </div>
        </div>

        <Legend />
      </div>
    );
}
