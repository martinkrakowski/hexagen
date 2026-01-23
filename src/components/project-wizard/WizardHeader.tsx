"use client";

import { Badge } from '@/components/ui/badge';

export const WizardHeader = ({ title, description, projectId }: { title: string; description: string; projectId?: string }) => (
    <div className='p-8 pb-0 flex flex-col'>
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-light text-foreground">{title}</h2>
        {projectId && <Badge variant="outline" className="font-normal bg-accent/10 text-accent border-accent/20">Editing</Badge>}
      </div>
      <p className="text-muted-foreground font-light mt-2 mb-6">{description}</p>
    </div>
);
