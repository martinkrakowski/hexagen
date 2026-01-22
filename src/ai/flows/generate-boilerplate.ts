'use server';
/**
 * @fileOverview An AI flow for generating boilerplate code based on a user prompt.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const GenerateBoilerplateInputSchema = z.object({
  prompt: z.string().describe("The user's request for code generation."),
});
export type GenerateBoilerplateInput = z.infer<typeof GenerateBoilerplateInputSchema>;

export const GenerateBoilerplateOutputSchema = z.object({
  generatedCode: z.string().describe("The generated code as a string."),
});
export type GenerateBoilerplateOutput = z.infer<typeof GenerateBoilerplateOutputSchema>;

export async function generateBoilerplate(input: GenerateBoilerplateInput): Promise<GenerateBoilerplateOutput> {
  return generateBoilerplateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateBoilerplatePrompt',
  input: { schema: GenerateBoilerplateInputSchema },
  prompt: `You are an expert in software development and hexagonal architecture.
  A user wants to generate some boilerplate code.
  The user's request is: "{{prompt}}"

  Generate the code requested by the user. The output should be only the code, formatted nicely inside a markdown block.
  For example:
  \`\`\`typescript
  // your code here
  \`\`\`
  `,
});

const generateBoilerplateFlow = ai.defineFlow(
  {
    name: 'generateBoilerplateFlow',
    inputSchema: GenerateBoilerplateInputSchema,
    outputSchema: GenerateBoilerplateOutputSchema,
  },
  async (input) => {
    const response = await ai.generate({
      model: 'ollama/llama3',
      prompt: await prompt.render(input),
    });

    return {
      generatedCode: response.text,
    };
  }
);
