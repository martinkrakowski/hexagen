"use client";

import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { projectConfigSchema } from '../config';

export const AdaptersStep = () => {
    const form = useFormContext();

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
                control={form.control}
                name="persistenceAdapter"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Persistence</FormLabel>
                        <FormDescription className="font-light">The ORM or query builder for data access.</FormDescription>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                {projectConfigSchema.shape.persistenceAdapter._def.innerType.options.map((option: string) => (
                                    <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value={option} id={`persistence-${option}`} />
                                        </FormControl>
                                        <FormLabel htmlFor={`persistence-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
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
                name="messagingAdapter"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Messaging / Queue</FormLabel>
                        <FormDescription className="font-light">The library for managing background jobs.</FormDescription>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                {projectConfigSchema.shape.messagingAdapter._def.innerType.options.map((option: string) => (
                                    <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value={option} id={`messaging-${option}`} />
                                        </FormControl>
                                        <FormLabel htmlFor={`messaging-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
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
                name="telemetryProvider"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Telemetry</FormLabel>
                        <FormDescription className="font-light">The tool for logging and tracing.</FormDescription>
                        <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                {projectConfigSchema.shape.telemetryProvider._def.innerType.options.map((option: string) => (
                                    <FormItem key={option} className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value={option} id={`telemetry-${option}`} />
                                        </FormControl>
                                        <FormLabel htmlFor={`telemetry-${option}`} className="font-normal cursor-pointer">{option}</FormLabel>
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
