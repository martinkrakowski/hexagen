"use client";

import * as React from "react";
import { Lock, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TagInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string[];
  onChange: (value: string[]) => void;
  readOnlyTags?: string[];
  max?: number;
  onReadOnlyTagClick?: (tag: string) => void;
}

export const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(
  ({ className, value, onChange, readOnlyTags, max, onReadOnlyTagClick, ...props }, ref) => {
    const [inputValue, setInputValue] = React.useState("");
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value);
    };

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const newTag = inputValue.trim();
        const currentTags = Array.isArray(value) ? value : [];
        if (newTag && !currentTags.includes(newTag)) {
          if (max && currentTags.length >= max) {
            setInputValue("");
            return;
          }
          onChange([...currentTags, newTag]);
        }
        setInputValue("");
      } else if (e.key === 'Backspace' && inputValue === '' && Array.isArray(value) && value.length > 0) {
        const lastTag = value[value.length - 1];
        const readOnly = Array.isArray(readOnlyTags) ? readOnlyTags : [];
        if (!readOnly.includes(lastTag)) {
          onChange(value.slice(0, -1));
        }
      }
    };

    const removeTag = (tagToRemove: string) => {
      const currentTags = Array.isArray(value) ? value : [];
      onChange(currentTags.filter(tag => tag !== tagToRemove));
    };

    const { onChange: _rhfOnChange, ...rest } = props;

    const tags = Array.isArray(value) ? value : [];
    const readOnly = Array.isArray(readOnlyTags) ? readOnlyTags : [];
    const isMax = max && tags.length >= max;


    return (
      <div
        className={cn(
          "flex min-h-[40px] w-full flex-wrap items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          className
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map((tag) => {
            const isReadOnly = readOnly.includes(tag);
            if(isReadOnly) {
                return (
                    <button
                        type="button"
                        key={tag}
                        onClick={(e) => {
                            e.stopPropagation();
                            onReadOnlyTagClick?.(tag);
                        }}
                        className="rounded-md outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        <Badge
                            variant="secondary"
                            className="cursor-pointer gap-1.5 pl-2 pr-2"
                        >
                            <Lock className="h-3 w-3" />
                            {tag}
                        </Badge>
                    </button>
                );
            }
            return (
                <Badge 
                  key={tag} 
                  variant="secondary" 
                  className="gap-1.5 pr-1.5"
                >
                    {tag}
                    <button
                        type="button"
                        onClick={(e) => {
                        e.stopPropagation();
                        removeTag(tag);
                        }}
                        className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                        <X className="h-3 w-3" />
                        <span className="sr-only">Remove {tag}</span>
                    </button>
                </Badge>
            )
        })}
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          className={cn(
            "h-auto min-w-[60px] flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0",
            isMax && "hidden"
          )}
          disabled={isMax}
          {...rest}
        />
      </div>
    );
  }
);

TagInput.displayName = "TagInput";