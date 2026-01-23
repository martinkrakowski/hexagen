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
import { Textarea } from "@/components/ui/textarea";

export const CoreStep = () => {
  const form = useFormContext();
  return (
    <div className="space-y-4">
      <FormField
        control={form.control}
        name="contextName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bounded Context Name</FormLabel>
            <FormControl>
              <Input placeholder="e.g., Ordering, Identity" {...field} />
            </FormControl>
            <FormDescription className="font-light">
              The primary vertical slice or domain of your project.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="entities"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Core Entities</FormLabel>
            <FormControl>
              <Textarea placeholder="e.g., Order, Product, Customer" {...field} />
            </FormControl>
            <FormDescription className="font-light">
              A comma-separated list of the main domain objects in your context.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="useCases"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Use Cases</FormLabel>
            <FormControl>
              <Textarea placeholder="e.g., CreateOrder, GetOrder, AddOrderItem" {...field} />
            </FormControl>
            <FormDescription className="font-light">
              A comma-separated list of the application's use cases (inbound ports).
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="externalApiPorts"
        render={({ field }) => (
          <FormItem>
            <FormLabel>External API Ports</FormLabel>
            <FormControl>
              <Textarea placeholder="e.g., Stripe, SendGrid, GoogleMaps" {...field} />
            </FormControl>
            <FormDescription className="font-light">
              A comma-separated list of external services to create outbound ports for.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
