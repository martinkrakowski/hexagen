import { CliTool } from "@/components/cli-tool";
import { Github } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between bg-background px-4 sm:px-6">
        <div className="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="h-6 w-6 text-primary">
              <rect width="256" height="256" fill="none"></rect>
              <path d="M128,24a104,104,0,0,0,0,208c57.4,0,88-33.6,88-88s-30.6-88-88-88S40,89.6,40,144,70.6,232,128,232a104,104,0,0,0,0-208Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></path>
              <path d="M128,24V232" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></path>
              <path d="M48.2,76.5,207.8,179.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></path>
              <path d="M48.2,179.5,207.8,76.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16"></path>
            </svg>
            <span className="font-bold font-headline">HexaGen UI</span>
        </div>
        <Button variant="ghost" size="icon" asChild>
            <Link href="https://github.com" target="_blank">
            <Github className="h-5 w-5" />
            <span className="sr-only">GitHub</span>
            </Link>
        </Button>
      </header>
      <main className="flex-1 overflow-hidden">
        <CliTool />
      </main>
    </div>
  );
}
