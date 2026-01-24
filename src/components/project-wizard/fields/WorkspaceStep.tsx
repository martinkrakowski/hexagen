
"use client";

import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export const WorkspaceStep = () => {
  const form = useFormContext();
  return (
    <div className="space-y-6">
      <FormField
        control={form.control}
        name="rootName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Project Name</FormLabel>
            <FormControl>
              <Input placeholder="my-awesome-project" {...field} />
            </FormControl>
            <FormDescription className="font-light">
              This will be the name of your root folder and in your package.json.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="workspaceScope"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Workspace Scope</FormLabel>
            <FormControl>
              <Input placeholder="acme" {...field} />
            </FormControl>
            <FormDescription className="font-light">
              The @namespace used for internal packages in your monorepo.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="contextName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bounded Context Name</FormLabel>
            <FormControl>
              <Input
                placeholder="e.g., Ordering, Identity, Agent"
                {...field}
              />
            </FormControl>
            <FormDescription className="font-light">
              The primary vertical slice or domain of your project.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
