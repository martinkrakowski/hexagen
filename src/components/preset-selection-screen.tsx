
"use client";

import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useState, type FC } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SavedProject } from './cli-tool';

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
  setIsWizardOpen: (isOpen: boolean) => void;
  isClient: boolean;
  savedProjects: SavedProject[];
  handleView: (project: SavedProject) => void;
  handleEdit: (project: SavedProject) => void;
  handleDelete: (project: SavedProject) => void;
}

export const PresetSelectionScreen: FC<PresetSelectionScreenProps> = ({
    setIsWizardOpen,
    isClient,
    savedProjects,
    handleView,
    handleEdit,
    handleDelete
}) => {
    const [selectedType, setSelectedType] = useState('all-purpose');

    const handleNext = () => {
        setIsWizardOpen(true);
    };
    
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
    ]

    return (
        <div className="w-full max-w-5xl mx-auto space-y-8">
            <Card className="w-full overflow-hidden shadow-lg flex flex-col">
                <div className="flex flex-col md:flex-row flex-1">
                    <HexRocketIllustration />
                    <div className="w-full md:w-2/3 p-8 flex flex-col">
                        <div className='flex-1'>
                            <h2 className="text-2xl font-bold font-headline mb-2">Project Type</h2>
                            <p className="text-muted-foreground mb-6">What kind of hexagonal project would you like to generate?</p>
                            <RadioGroup value={selectedType} onValueChange={setSelectedType}>
                                <div className="space-y-4">
                                    {projectTypes.map(pt => (
                                        <Label key={pt.value}
                                            htmlFor={pt.value}
                                            className={`flex items-start space-x-4 border rounded-md p-4 cursor-pointer transition-colors hover:bg-accent/50 ${selectedType === pt.value ? 'border-primary bg-primary/10' : 'border-input'}`}
                                        >
                                            <RadioGroupItem value={pt.value} id={pt.value} className="mt-1" />
                                            <div className="grid gap-1.5 leading-normal">
                                                <p className="font-semibold">{pt.title}</p>
                                                <p className="text-sm text-muted-foreground">{pt.description}</p>
                                            </div>
                                        </Label>
                                    ))}
                                </div>
                            </RadioGroup>
                        </div>
                    </div>
                </div>
                 <div className="flex justify-between items-center p-4 bg-slate-50 border-t">
                    <div className="flex space-x-2 items-center">
                        <span className="w-3 h-3 rounded-full bg-primary" />
                        <span className="w-2 h-2 rounded-full bg-muted" />
                        <span className="w-2 h-2 rounded-full bg-muted" />
                        <span className="w-2 h-2 rounded-full bg-muted" />
                    </div>
                    <Button onClick={handleNext} disabled={!selectedType}>Next</Button>
                </div>
            </Card>

            {isClient && savedProjects.length > 0 && (
                <div className="space-y-4">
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
