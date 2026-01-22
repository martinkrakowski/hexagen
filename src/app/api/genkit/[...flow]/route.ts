import { createApiHandler } from '@genkit-ai/next';
import '@/ai/dev'; // Import flows to register them

export const { GET, POST } = createApiHandler();
