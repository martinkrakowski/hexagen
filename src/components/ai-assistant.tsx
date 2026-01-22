"use client";

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CodeViewer } from "./code-viewer";

export function AiAssistant() {
  const [prompt, setPrompt] = React.useState("");
  const [generatedCode, setGeneratedCode] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        variant: "destructive",
        title: "Prompt is empty",
        description: "Please enter a prompt to generate code.",
      });
      return;
    }

    setIsLoading(true);
    setGeneratedCode(null);

    try {
      const response = await fetch('/api/genkit/flow/generateBoilerplateFlow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: { prompt } }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP error! status: ${response.status}. ${errorData}`);
      }

      const result = await response.json();
      const code = result.output?.generatedCode || "No code generated.";
      
      setGeneratedCode(code);

    } catch (error) {
      console.error("Failed to generate code:", error);
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: "Could not generate code. Make sure Ollama is running locally.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold font-headline">AI Assistant</h3>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Describe a component, port, or adapter, and let AI generate the boilerplate for you. This feature uses a local Ollama instance.
        </p>
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <Textarea
              placeholder="e.g., 'Generate a NestJS controller for a User entity with CRUD operations'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              disabled={isLoading}
            />
            <Button onClick={handleGenerate} disabled={isLoading}>
              <Sparkles className="mr-2 h-4 w-4" />
              {isLoading ? "Generating..." : "Generate Code"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex items-center justify-center p-8">
            <Sparkles className="h-8 w-8 text-primary animate-pulse" />
            <p className="ml-4 text-muted-foreground">AI is thinking...</p>
        </div>
      )}

      {generatedCode && (
         <div className="h-[500px] flex flex-col">
            <CodeViewer file={{ name: "GeneratedCode.ts", content: generatedCode }} />
        </div>
      )}
    </div>
  );
}
