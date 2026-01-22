
export const externalApiAdapterMap: Record<string, { deps?: Record<string, string>, devDeps?: Record<string, string> }> = {
  'OpenAI': { deps: { 'openai': '^4.47.1' } },
  'Anthropic': { deps: { '@anthropic-ai/sdk': '^0.21.0' } },
  'Grok': { deps: {} }, // Grok API access is typically via a generic http client
  'Gemini': { deps: { '@google/generative-ai': '^0.11.3' } },
  'MistralAI': { deps: { '@mistralai/mistralai': '^0.3.0' } },
  'Ollama': { deps: { 'ollama': '^0.5.1' } },
  'Replicate': { deps: { 'replicate': '^0.29.1' } },
  'GoogleCalendar': { deps: { 'googleapis': '^137.1.0' } },
  'Slack': { deps: { '@slack/web-api': '^7.2.0' } },
  'Stripe': { deps: { 'stripe': '^15.8.0' } },
  'SendGrid': { deps: { '@sendgrid/mail': '^8.1.3' } },
  'GoogleMaps': { deps: { '@googlemaps/google-maps-services-js': '^3.4.0' } },
  'LlmProvider': { deps: {} },
  'ChainReader': { deps: {} },
  'ChainWriter': { deps: {} },
  'Ethereum': { deps: { 'viem': '^2.10.9' } },
  'Solana': { deps: { '@solana/web3.js': '^1.92.3' } },
  'Cosmos': { deps: { '@cosmjs/stargate': '^0.32.3' } },
  'Polygon': { deps: { 'viem': '^2.10.9' } },
  'Arbitrum': { deps: { 'viem': '^2.10.9' } },
};

    