# AI SDK v5 Integration

A comprehensive, production-ready AI integration for Google and Mistral AI providers using AI SDK v5. This modular architecture provides a unified interface for AI operations with robust error handling, retry mechanisms, and extensibility.

## Features

- 🤖 **Multi-Provider Support**: Google AI and Mistral AI with easy extensibility
- 🔄 **Unified Interface**: Single API for all AI operations across providers
- 🛡️ **Robust Error Handling**: Comprehensive error types with retry mechanisms
- 📊 **Built-in Monitoring**: Usage metrics and performance tracking
- 🔧 **Middleware System**: Extensible middleware for logging, caching, and custom logic
- ⚡ **Streaming Support**: Real-time text generation with progress callbacks
- 🎯 **Type Safety**: Full TypeScript support with comprehensive type definitions
- 🔒 **Secure Configuration**: Environment-based configuration management

## Installation

```bash
pnpm add ai @ai-sdk/google @ai-sdk/mistral zod
```

## Quick Start

### 1. Environment Setup

Copy `.env.example` to `.env` and configure your API keys:

```bash
cp .env.example .env
```

```env
# Required: Add your API keys
GOOGLE_GENERATIVE_AI_API_KEY=your_google_api_key_here
MISTRAL_API_KEY=your_mistral_api_key_here

# Optional: Configure default provider
AI_DEFAULT_PROVIDER=google
```

### 2. Basic Usage

```typescript
import { generateText, streamText, generateObject } from '@/lib/ai';

// Simple text generation
const response = await generateText([
  { role: 'user', content: 'Explain quantum computing' }
], {
  provider: 'google',
  model: 'gemini-2.5-flash',
  maxOutputTokens: 500
});

console.log(response.text);
```

### 3. Streaming Text

```typescript
for await (const chunk of streamText([
  { role: 'user', content: 'Write a story about AI' }
], {
  provider: 'mistral',
  onProgress: (chunk) => {
    if (chunk.type === 'text-delta') {
      process.stdout.write(chunk.content);
    }
  }
})) {
  // Handle streaming chunks
}
```

### 4. Structured Output

```typescript
import { z } from 'zod';

const schema = z.object({
  name: z.string(),
  age: z.number(),
  skills: z.array(z.string())
});

const result = await generateObject([
  { role: 'user', content: 'Create a developer profile' }
], schema, {
  provider: 'google',
  mode: 'json'
});

console.log(result.object); // Typed object matching schema
```

## Advanced Features

### Provider-Specific Features

#### Google AI Features

```typescript
import { generateText } from '@/lib/ai';

// Search grounding
const response = await generateText([
  { role: 'user', content: 'Latest AI developments?' }
], {
  provider: 'google',
  providerOptions: {
    enableSearchGrounding: true,
    enableCodeExecution: true
  }
});

// Access search sources
if (response.sources) {
  response.sources.forEach(source => {
    console.log(`${source.title}: ${source.url}`);
  });
}
```

#### Mistral AI Features

```typescript
// Reasoning models
const response = await generateText([
  { role: 'user', content: 'Solve this math problem step by step' }
], {
  provider: 'mistral',
  model: 'mistral-large-latest'
});

// Access reasoning process
if (response.reasoning) {
  console.log('Reasoning:', response.reasoning);
}
```

### Embeddings

```typescript
import { generateEmbedding, generateEmbeddings } from '@/lib/ai';

// Single embedding
const embedding = await generateEmbedding('Hello world', {
  provider: 'google',
  model: 'gemini-embedding-001',
  dimensions: 768
});

// Multiple embeddings
const embeddings = await generateEmbeddings([
  'First text',
  'Second text',
  'Third text'
], {
  provider: 'mistral',
  model: 'mistral-embed'
});
```

### Error Handling

```typescript
import { executeWithRetry, isRateLimitError } from '@/lib/ai';

try {
  const response = await executeWithRetry(async () => {
    return generateText([
      { role: 'user', content: 'Hello' }
    ]);
  }, 'text generation');
} catch (error) {
  if (isRateLimitError(error)) {
    console.log(`Rate limited. Retry after: ${error.retryAfter}s`);
  }
}
```

### Middleware

```typescript
import { ai } from '@/lib/ai';

// Add custom middleware
ai.addGlobalMiddleware({
  name: 'custom-logger',
  beforeRequest: async (request) => {
    console.log('Starting request:', request);
  },
  afterResponse: async (response) => {
    console.log('Request completed:', response.usage);
  },
  onError: async (error) => {
    console.error('Request failed:', error.message);
  }
});
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Google AI API key | - |
| `MISTRAL_API_KEY` | Mistral AI API key | - |
| `AI_DEFAULT_PROVIDER` | Default provider (`google` \| `mistral`) | `google` |
| `AI_LOG_LEVEL` | Logging level (`debug` \| `info` \| `warn` \| `error`) | `info` |
| `AI_MAX_RETRIES` | Maximum retry attempts | `3` |
| `AI_TIMEOUT_MS` | Request timeout in milliseconds | `30000` |

### Provider Configuration

```typescript
import { aiConfig } from '@/lib/ai';

// Get provider configuration
const config = aiConfig.getProviderConfig('google');
console.log('Default model:', config.defaultModel);

// Check provider availability
const available = aiConfig.isProviderAvailable('mistral');
console.log('Mistral available:', available);
```

## API Reference

### Core Functions

- `generateText(messages, options)` - Generate text response
- `streamText(messages, options)` - Stream text generation
- `generateObject(messages, schema, options)` - Generate structured object
- `generateEmbedding(text, options)` - Generate single embedding
- `generateEmbeddings(texts, options)` - Generate multiple embeddings

### Utility Functions

- `getAvailableProviders()` - List configured providers
- `getRecommendedProvider(useCase)` - Get recommended provider
- `validateConfiguration()` - Validate current configuration
- `healthCheck()` - Check provider health status

### Types

All types are fully documented with TypeScript. Key types include:

- `AIProvider` - Provider identifiers
- `AITextRequest/Response` - Text generation types
- `AIObjectRequest/Response` - Object generation types
- `AIEmbeddingRequest/Response` - Embedding types
- `AIError` - Error types with provider context

## Examples

See `examples.ts` for comprehensive usage examples including:

- Basic text generation
- Streaming responses
- Structured output
- Multi-provider comparison
- Tool usage
- Error handling
- Configuration management

## Architecture

```
src/lib/ai/
├── index.ts              # Main entry point
├── config.ts             # Configuration management
├── types.ts              # Type definitions
├── provider-abstraction.ts # Provider interface
├── factory.ts            # Provider factory
├── error-handling.ts     # Error handling & retry logic
├── providers/
│   ├── google.ts         # Google AI implementation
│   └── mistral.ts        # Mistral AI implementation
├── examples.ts           # Usage examples
└── README.md            # This file
```

## Contributing

To add a new AI provider:

1. Create a new provider class extending `BaseAIProvider`
2. Implement all required methods
3. Add provider to the factory
4. Update types and configuration
5. Add tests and examples

## License

This AI integration follows the same license as the main project.
