"use client";

import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  useFormField
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { projectAddons } from '../config';

const ClickableCardLabel = ({
  children,
  isChecked,
  isDisabled,
}: {
  children: React.ReactNode;
  isChecked: boolean;
  isDisabled?: boolean;
}) => {
  const { formItemId } = useFormField();
  return (
    <label
      htmlFor={formItemId}
      className={cn(
        "flex items-start gap-4 p-4 rounded-lg border-2 transition-all",
        isChecked
          ? "border-accent bg-accent/10"
          : "border-border hover:border-muted-foreground/50 hover:bg-muted/20",
        !isDisabled && "cursor-pointer",
        isDisabled && "cursor-not-allowed"
      )}
    >
      {children}
    </label>
  );
};

export const ProjectTypeStep = () => {
  const form = useFormContext();

  return (
    <div className="space-y-4">
      <label className={cn("flex items-start gap-4 p-4 rounded-lg border-2 border-accent bg-accent/10")}>
        <Checkbox checked disabled className="mt-1 opacity-50" />
        <div className="grid gap-1.5 font-normal leading-normal flex-1">
          <div className="font-medium">Standard Hexagonal Monorepo</div>
          <div className="text-sm text-muted-foreground font-light leading-relaxed">
            General-purpose TypeScript monorepo with Yarn workspaces + Turborepo (fast builds & caching) and Vite (rapid dev & bundling). Includes Prisma, NestJS/Fastify, BullMQ, OpenTelemetry, and strict hexagonal boundaries.
          </div>
        </div>
      </label>

      {projectAddons.map(item => (
        <FormField
          key={item.id}
          control={form.control}
          name={item.id}
          render={({ field }) => (
            <FormItem>
              <ClickableCardLabel isChecked={field.value} isDisabled={false}>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="mt-1"
                  />
                </FormControl>
                <div className="grid gap-1.5 font-normal leading-normal flex-1">
                  <div className="font-medium">{item.title}</div>
                  <div className="text-sm text-muted-foreground font-light leading-relaxed">{item.description}</div>
                </div>
              </ClickableCardLabel>
            </FormItem>
          )}
        />
      ))}
    </div>
  );
};
