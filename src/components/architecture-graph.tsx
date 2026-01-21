import * as React from 'react';
import type { ProjectConfig } from '@/components/project-wizard';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Database, Rabbit, Layers, Cog, Cpu, Monitor, Zap, Server, GitBranch, Briefcase, Network } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ArchitectureGraphProps {
  config: ProjectConfig;
}

const Node = ({
  title,
  subtitle,
  icon,
  items,
  children,
  color,
  className,
  badge
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  items?: string[];
  children?: React.ReactNode;
  color: 'blue' | 'purple' | 'green' | 'orange';
  className?: string;
  badge?: string;
}) => {
  const colorClasses = {
    blue: 'bg-blue-950/50 border-blue-700/60 text-blue-300',
    purple: 'bg-purple-950/50 border-purple-700/60 text-purple-300',
    green: 'bg-green-950/50 border-green-700/60 text-green-300',
    orange: 'bg-orange-950/50 border-orange-700/60 text-orange-300',
  };

  const badgeColorClasses = {
    blue: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    purple: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    green: 'bg-green-500/20 text-green-300 border-green-500/30',
    orange: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  }

  return (
    <Card className={cn('bg-gray-900/60 border shadow-lg backdrop-blur-sm relative w-full h-full', colorClasses[color], className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-bold text-white">{title}</h3>
            {subtitle && <p className="text-xs text-white/50">{subtitle}</p>}
          </div>
          {icon}
        </div>
        {badge && <Badge variant="outline" className={cn('mt-3', badgeColorClasses[color])}>{badge}</Badge>}
        {items && (
          <div className="mt-3 space-y-1.5">
            {items.map((item) => (
              <div key={item} className="text-sm bg-white/5 px-2 py-1 rounded-md text-white/80 text-ellipsis overflow-hidden whitespace-nowrap">
                {item}
              </div>
            ))}
          </div>
        )}
        {children}
      </CardContent>
    </Card>
  );
};

const Arrow = ({ label, isVertical = false }: { label?: string; isVertical?: boolean }) => (
    <div className={cn("flex items-center justify-center text-green-400/80 w-full h-full", isVertical ? "flex-col" : "flex-row")}>
        {label && <Badge variant="secondary" className="text-xs -mt-6 absolute">{label}</Badge>}
        <ArrowRight className={cn(isVertical && "rotate-90")} />
    </div>
);

const DashedConnector = () => (
    <div className="flex items-center justify-center w-full h-full">
        <div className="w-full border-t-2 border-dashed border-gray-600"></div>
    </div>
);


export function ArchitectureGraph({ config }: ArchitectureGraphProps) {
  if (!config) return null;

  const {
    rootName,
    contextName,
    entities,
    useCases,
    apiFramework,
    uiFramework,
    persistenceAdapter,
    messagingAdapter,
    telemetryProvider,
    externalApiPorts,
  } = config;

  const entityList = entities.split(',').map(e => e.trim()).filter(Boolean);
  const useCaseList = useCases.split(',').map(u => u.trim()).filter(Boolean);
  const externalApiList = (externalApiPorts || '').split(',').map(p => p.trim()).filter(Boolean);
  
  const outboundPorts = [
      ...entityList.map(e => `I${e}Repository`),
      'IMessagingPort',
      'ITelemetryPort',
      ...externalApiList.map(api => `I${api}Port`),
  ];

  const externalServiceMap = {
      [persistenceAdapter]: { name: "PostgreSQL Database", icon: <Database className="text-orange-400" /> },
      [messagingAdapter]: { name: "Message Broker", icon: <Rabbit className="text-orange-400" /> },
      [telemetryProvider]: { name: "Grafana / Loki", icon: <Monitor className="text-orange-400" /> },
      ...externalApiList.reduce((acc, api) => ({...acc, [api]: { name: `${api} API`, icon: <Zap className="text-orange-400" /> }}), {}),
  }

  const adapters = [
      { name: persistenceAdapter, connectsTo: persistenceAdapter },
      { name: messagingAdapter, connectsTo: messagingAdapter },
      { name: telemetryProvider, connectsTo: telemetryProvider },
      ...externalApiList.map(api => ({ name: `${api} Adapter`, connectsTo: api })),
  ]

  return (
    <div className="bg-[#111827] text-gray-300 p-4 md:p-8 w-full min-h-full font-sans overflow-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold font-headline text-white">Hexagonal Architecture: <span className="text-purple-400">{rootName}</span></h2>
      </div>

      <div className="max-w-[90rem] mx-auto">
        <div className="grid grid-cols-[2fr_1fr_3fr_1fr_3fr] gap-x-4 md:gap-x-8 items-stretch">
          
          {/* Col 1: DRIVERS */}
          <div className="space-y-8 flex flex-col justify-center">
            <Node color="blue" title={apiFramework} subtitle="Primary Adapter" icon={<Server />} badge="Controllers" />
            <Node color="blue" title={uiFramework} subtitle="Primary Adapter" icon={<Monitor />} badge="Actions/Loaders"/>
          </div>
          
          {/* Col 2: ARROWS TO CORE */}
          <div className="flex flex-col justify-around items-center">
            <Arrow />
            <Arrow />
          </div>

          {/* Col 3: CORE */}
          <div className="flex">
            <Node color="purple" title="packages/core" subtitle={`${contextName} Bounded Context`} icon={<GitBranch />}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                <Node color="purple" title="Domain" icon={<Layers />} items={entityList} />
                <Node color="purple" title="Application" icon={<Briefcase />} items={useCaseList} />
                <Node color="purple" title="Inbound Ports" icon={<ArrowRight />} items={useCaseList.map(uc => `I${uc}Port`)} />
                <Node color="purple" title="Outbound Ports" icon={<ArrowRight />} items={outboundPorts} />
              </div>
            </Node>
          </div>
          
          {/* Col 4: ARROWS FROM CORE */}
          <div className="flex flex-col justify-around items-center">
            {adapters.map((_, i) => <Arrow key={i} />)}
          </div>

          {/* Col 5: ADAPTERS & EXTERNAL */}
          <div className="space-y-4">
            {adapters.map(adapter => (
              <div key={adapter.name} className="grid grid-cols-[2fr_1fr_2fr] gap-x-2 md:gap-x-4 items-center">
                <Node color="green" title={adapter.name} subtitle="Outbound Adapter" icon={<Cog />} />
                <DashedConnector />
                {externalServiceMap[adapter.connectsTo] ? (
                  <Node color="orange" title={externalServiceMap[adapter.connectsTo].name} subtitle="External Infrastructure" icon={externalServiceMap[adapter.connectsTo].icon} />
                ) : <div />}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* LEGEND */}
      <div className="max-w-md mx-auto mt-16">
        <Card className="bg-gray-900/50 border-gray-700">
            <CardContent className="p-4">
                <h4 className="font-bold text-white mb-3 text-lg font-headline">Legend</h4>
                <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-sm bg-blue-950/50 border border-blue-700/60" /><div>Primary Adapters (Drivers)</div></div>
                    <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-sm bg-purple-950/50 border border-purple-700/60" /><div>Application Core (Hexagon)</div></div>
                    <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-sm bg-green-950/50 border border-green-700/60" /><div>Secondary Adapters (Driven)</div></div>
                    <div className="flex items-center gap-3"><div className="w-4 h-4 rounded-sm bg-orange-950/50 border border-orange-700/60" /><div>External Services & Infrastructure</div></div>
                </div>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}