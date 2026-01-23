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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { projectConfigSchema } from '../config';

export const DriversStep = () => {
    const form = useFormContext();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
                control={form.control}
                name="apiFramework"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>API Framework</FormLabel>
                        <FormDescription className="font-light">The driver for your API.</FormDescription>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                {projectConfigSchema.shape.apiFramework._def.innerType.options.map((option: string) => (
                                    <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value={option} id={`api-${option}`} />
                                        </FormControl>
                                        <FormLabel htmlFor={`api-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
                                    </FormItem>
                                ))}
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="uiFramework"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>UI Framework</FormLabel>
                        <FormDescription className="font-light">The driver for your user interface.</FormDescription>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                {projectConfigSchema.shape.uiFramework._def.innerType.options.map((option: string) => (
                                    <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value={option} id={`ui-${option}`} />
                                        </FormControl>
                                        <FormLabel htmlFor={`ui-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
                                    </FormItem>
                                ))}
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    );
};
