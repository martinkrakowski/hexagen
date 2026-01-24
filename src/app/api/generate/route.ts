import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { z } from 'zod';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { prompt }: { prompt: string } = await req.json();

    const ollama = createOpenAI({
      baseURL: process.env.OLLAMA_API_URL || 'http://localhost:11434/v1',
      apiKey: 'ollama', // required but unused
    });
    
    const result = await streamText({
      model: ollama('llama3'), // or deepseek-coder, etc.
      prompt: `You are an expert in hexagonal architecture for TypeScript monorepos. Your role is to generate high-quality, production-ready boilerplate code based on user requests.

      User request: "${prompt}"
      
      Generate the requested code. Your response should contain only the code, without any extra explanations, greetings, or markdown formatting like \`\`\`typescript.`,
    });

    return result.toAIStreamResponse();

  } catch (error) {
    console.error(error);

    let errorMessage = 'An unknown error occurred';
    if (error instanceof z.ZodError) {
      errorMessage = error.issues.map((issue) => issue.message).join(', ');
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }

    return new Response(
        JSON.stringify({
          error: errorMessage,
        }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
  }
}
