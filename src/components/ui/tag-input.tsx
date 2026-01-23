"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TagInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string[];
  onChange: (value: string[]) => void;
}

export const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(
  ({ className, value, onChange, ...props }, ref) => {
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
          onChange([...currentTags, newTag]);
        }
        setInputValue("");
      } else if (e.key === 'Backspace' && inputValue === '' && Array.isArray(value) && value.length > 0) {
        onChange(value.slice(0, -1));
      }
    };

    const removeTag = (tagToRemove: string) => {
      const currentTags = Array.isArray(value) ? value : [];
      onChange(currentTags.filter(tag => tag !== tagToRemove));
    };

    // Destructure to remove the `onChange` from react-hook-form that's passed in `...props`
    const { onChange: _rhfOnChange, ...rest } = props;

    const tags = Array.isArray(value) ? value : [];

    return (
      <div
        className={cn(
          "flex min-h-[40px] w-full flex-wrap items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          className
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="gap-1.5 pr-1.5">
            {tag}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation(); // prevent focus on input
                removeTag(tag);
              }}
              className="rounded-full outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <X className="h-3 w-3" />
              <span className="sr-only">Remove {tag}</span>
            </button>
          </Badge>
        ))}
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          className="h-auto min-w-[60px] flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
          {...rest}
        />
      </div>
    );
  }
);

TagInput.displayName = "TagInput";
