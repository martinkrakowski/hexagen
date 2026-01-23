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
import { Checkbox } from "@/components/ui/checkbox";
import { blockchainNetworkOptions } from '../config';

export const BlockchainConfigStep = () => {
  const form = useFormContext();

  return (
    <FormField
      control={form.control}
      name="blockchainNetworks"
      render={() => (
        <FormItem>
          <div className="mb-4">
            <FormLabel className="text-base">Blockchain Networks</FormLabel>
            <FormDescription className="font-light">Select which networks to set up adapters for.</FormDescription>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {blockchainNetworkOptions.map((item) => (
              <FormField
                key={item}
                control={form.control}
                name="blockchainNetworks"
                render={({ field }) => (
                  <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value?.includes(item)}
                        onCheckedChange={(checked) => {
                          return checked
                            ? field.onChange([...(field.value || []), item])
                            : field.onChange(field.value?.filter((value) => value !== item))
                        }}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">{item}</FormLabel>
                  </FormItem>
                )}
              />
            ))}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
