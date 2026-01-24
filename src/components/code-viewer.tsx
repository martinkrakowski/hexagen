"use client";

import * as React from "react";
import { Check, Copy, FileCode2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CodeViewerProps {
  file: {
    name: string;
    content: string;
  };
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ file }) => {
  const [hasCopied, setHasCopied] = React.useState(false);
  const lines = file.content.split('\n');

  React.useEffect(() => {
    if (hasCopied) {
      const timer = setTimeout(() => {
        setHasCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [hasCopied]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setHasCopied(true);
    } catch (err) {
      console.warn("Clipboard API failed, falling back to legacy method.", err);
      const textArea = document.createElement("textarea");
      textArea.value = file.content;
      
      // Make the textarea out of sight
      textArea.style.position = "fixed";
      textArea.style.top = "-9999px";
      textArea.style.left = "-9999px";
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        const successful = document.execCommand('copy');
        if (successful) {
          setHasCopied(true);
        } else {
          console.error("Failed to copy text using legacy method.");
        }
      } catch (fallbackErr) {
        console.error("Failed to copy text using legacy method: ", fallbackErr);
      }
      
      document.body.removeChild(textArea);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-muted/30">
      <div className="flex items-center justify-between p-3 border-b bg-card">
        <div className="flex items-center gap-2">
          <FileCode2 className="h-5 w-5 text-muted-foreground" />
          <h4 className="font-mono text-sm font-semibold">{file.name}</h4>
        </div>
        <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={onCopy}>
                        {hasCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{hasCopied ? "Copied!" : "Copy content"}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </div>
      <div className="relative flex-1">
        <div className="absolute inset-0 overflow-auto">
          <div className="flex p-4 font-mono text-sm">
              <div className="text-right pr-4 text-muted-foreground select-none">
                  {lines.map((_, index) => (
                      <div key={index}>{index + 1}</div>
                  ))}
              </div>
              <pre className="p-0 m-0">
                <code>{file.content}</code>
              </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
