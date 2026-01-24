
"use client";

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, Edit, Trash2, FolderSearch } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { HexRocketIllustration } from './HexRocketIllustration';
import type { SavedProject } from '@/hooks/use-project-generator';

interface PreviousProjectsListProps {
  isClient: boolean;
  savedProjects: SavedProject[];
  onView: (project: SavedProject) => void;
  onEdit: (project: SavedProject) => void;
  onDelete: (project: SavedProject) => void;
  onBack: () => void;
}

export const PreviousProjectsList: React.FC<PreviousProjectsListProps> = ({
  isClient,
  savedProjects,
  onView,
  onEdit,
  onDelete,
  onBack,
}) => {
  const sortedProjects = React.useMemo(() => {
    if (!isClient) return [];
    return [...savedProjects].sort((a, b) => b.id.localeCompare(a.id));
  }, [savedProjects, isClient]);

  return (
    <div className="w-full max-w-5xl mx-auto transition-all duration-300">
      <Card className="w-full overflow-hidden shadow-2xl flex flex-col md:flex-row h-[800px] bg-card">
        <HexRocketIllustration />
        <div className="w-full md:w-2/3 flex flex-col relative">
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className='p-8 pb-0 flex flex-col'>
              <h2 className="text-2xl font-light text-foreground">Previously Generated Projects</h2>
              <p className="text-muted-foreground font-light mt-2 mb-6">View, edit, or delete your past configurations.</p>
            </div>
            <div className="flex-1 px-8 overflow-y-auto">
              {isClient && sortedProjects.length > 0 ? (
                <div className="space-y-4">
                  {sortedProjects.map((saved, index) => (
                    <div
                      key={saved.id}
                      className={cn(
                        'flex rounded-lg border bg-card overflow-hidden transition-all duration-500 ease-in-out hover:border-muted-foreground/50',
                        saved.isDeleting && '!max-h-0 !p-0 !my-0 !border-0 opacity-0'
                      )}
                    >
                      <div className="flex w-10 items-center justify-center bg-secondary/50 text-muted-foreground font-light text-[9px]">
                        {sortedProjects.length - index}
                      </div>
                      <div className="flex flex-1 items-center justify-between p-4">
                        <div>
                          <p className="font-semibold">{saved.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Created: {saved.createdAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <TooltipProvider delayDuration={0}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button type="button" variant="ghost" size="icon" onClick={() => onView(saved)}>
                                  <Eye className="h-5 w-5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>View Project</p></TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button type="button" variant="ghost" size="icon" onClick={() => onEdit(saved)}>
                                  <Edit className="h-5 w-5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>Edit Config</p></TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button type="button" variant="destructive" size="icon" onClick={(e) => { e.preventDefault(); onDelete(saved); }}>
                                  <Trash2 className="h-5 w-5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>Delete Project</p></TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center">
                    <FolderSearch className="h-16 w-16 mb-4 text-muted-foreground/50" />
                    <h3 className="text-lg font-semibold text-foreground">No Projects Found</h3>
                    <p className="text-sm text-muted-foreground">You haven't generated any projects yet.</p>
                    <p className="text-sm text-muted-foreground">Click "Back" to create a new one.</p>
                </div>
              )}
            </div>
          </div>
          <footer className="mt-auto flex items-center justify-between p-8 border-t border-border bg-card">
            <div className="w-full flex justify-end">
              <Button type="button" size="lg" variant="secondary" onClick={onBack}>
                Back
              </Button>
            </div>
          </footer>
        </div>
      </Card>
    </div>
  );
};
