import { CliTool } from "@/components/cli-tool";
import { Github, Hexagon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between bg-primary px-4 text-primary-foreground sm:px-6">
        <div className="flex items-center space-x-2">
            <Hexagon className="h-6 w-6" />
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
