import {genkit, ollama} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI(),
    ollama({
      models: [{name: 'llama3'}],
      serverAddress: 'http://127.0.0.1:11434', // default address
    }),
  ],
  model: 'googleai/gemini-2.5-flash',
});
