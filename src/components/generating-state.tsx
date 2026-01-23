import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Terminal } from "lucide-react";
import Image from "next/image";

export const generationSteps = [
  "Initializing monorepo...",
  "Configuring Yarn workspaces...",
  "Setting up Turbo pipeline...",
  "Creating 'apps' directory...",
  "Scaffolding the frontend...",
  "Scaffolding API...",
  "Creating 'packages' directory...",
  "Building domain core...",
  "Implementing application layer...",
  "Adding persistence adapter...",
  "Adding messaging adapter...",
  "Adding telemetry adapter...",
  "Finalizing project structure...",
];

export const GeneratingState = ({ progress, currentStep }: { progress: number; currentStep: string }) => (
    <Card className="max-w-2xl rounded-xl bg-card p-0 shadow-2xl overflow-hidden relative">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: 'radial-gradient(circle at center, hsla(var(--primary) / 0.03) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="flex flex-col items-center gap-8 p-12 relative z-10">
        <div className="h-80 flex items-center justify-center">
          <Image
            src="/images/rocket-illustration.png"
            alt="Generating Project..."
            width={280}
            height={280}
            className="animate-breathe mix-blend-multiply"
          />
        </div>
  
        <div className="flex flex-col items-center text-center gap-4 w-full max-w-md">
          <div className="flex items-center gap-3">
            <Terminal className="h-8 w-8 text-primary" strokeWidth={1.5} />
            <h2 className="text-3xl font-light tracking-tight text-foreground">Generating Project...</h2>
          </div>
          
          <Progress value={progress} className="w-full h-2 bg-muted/50 [&>div]:bg-primary [&>div]:shadow-[0_0_10px_hsla(var(--primary),0.3)]" />
          
          <p className="text-sm text-muted-foreground font-light h-5">
            {currentStep}
          </p>
        </div>
      </div>
    </Card>
  );
