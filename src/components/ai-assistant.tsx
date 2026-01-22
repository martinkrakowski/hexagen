"use client";

import * as React from "react";
import { useChat } from "ai/react";
import { Send, Wand2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CodeViewer } from "./code-viewer";

export function AiAssistant() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
      api: "/api/generate",
  });

  const latestAiResponse = messages.length > 0 && messages[messages.length - 1].role === 'assistant' 
    ? messages[messages.length - 1].content 
    : "";

  return (
    <div className="flex flex-col h-full p-4 gap-4">
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-bold font-headline">AI Assistant</h3>
        </div>
        <p className="text-muted-foreground text-sm">
            Use a local LLM (like Llama 3 via Ollama) to generate boilerplate code. Describe what you need, and the AI will create it based on hexagonal architecture principles.
        </p>

        {latestAiResponse ? (
             <CodeViewer file={{ name: "generated-code.ts", content: latestAiResponse }} />
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-muted/20 h-full rounded-lg">
                <Wand2 className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-bold font-headline text-muted-foreground">The AI is ready to assist</h3>
                <p className="text-muted-foreground max-w-sm">
                    Your generated code will appear here.
                </p>
            </div>
        )}

      </div>
      <form onSubmit={handleSubmit} className="flex items-start gap-2">
        <Textarea
          value={input}
          onChange={handleInputChange}
          placeholder="e.g., Generate a Prisma adapter for a 'Product' entity"
          className="flex-1 resize-none"
          rows={2}
          disabled={isLoading}
        />
        <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
            {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
            <span className="sr-only">Generate Code</span>
        </Button>
      </form>
    </div>
  );
}
