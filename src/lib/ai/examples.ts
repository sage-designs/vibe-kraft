/**
 * AI SDK v5 Usage Examples
 * Comprehensive examples demonstrating how to use the AI integration
 */

import { z } from 'zod';
import {
  generateText,
  streamText,
  generateObject,
  generateEmbedding,
  generateEmbeddings,
  getAvailableProviders,
  getRecommendedProvider,
  validateConfiguration,
  healthCheck,
  ai,
} from './index';

import type { AIProvider, ModelMessage } from './types';

// Example 1: Basic text generation
export async function basicTextGeneration() {
  console.log('=== Basic Text Generation ===');
  
  try {
    const messages: ModelMessage[] = [
      {
        role: 'user',
        content: 'Explain quantum computing in simple terms.',
      },
    ];

    const response = await generateText(messages, {
      provider: 'google',
      model: 'gemini-2.5-flash',
      maxOutputTokens: 500,
      temperature: 0.7,
    });

    console.log('Response:', response.text);
    console.log('Usage:', response.usage);
    console.log('Finish Reason:', response.finishReason);
  } catch (error) {
    console.error('Text generation failed:', error);
  }
}

// Example 2: Streaming text generation
export async function streamingTextGeneration() {
  console.log('=== Streaming Text Generation ===');
  
  try {
    const messages: ModelMessage[] = [
      {
        role: 'user',
        content: 'Write a short story about a robot learning to paint.',
      },
    ];

    let fullText = '';
    
    for await (const chunk of streamText(messages, {
      provider: 'mistral',
      model: 'mistral-large-latest',
      maxOutputTokens: 1000,
      temperature: 0.8,
      onProgress: (chunk) => {
        if (chunk.type === 'text-delta' && chunk.content) {
          process.stdout.write(chunk.content);
          fullText += chunk.content;
        }
      },
    })) {
      if (chunk.type === 'finish') {
        console.log('\n\nStreaming completed!');
        console.log('Finish Reason:', chunk.finishReason);
        break;
      }
    }
  } catch (error) {
    console.error('Streaming failed:', error);
  }
}

// Example 3: Structured object generation
export async function structuredObjectGeneration() {
  console.log('=== Structured Object Generation ===');
  
  try {
    const personSchema = z.object({
      name: z.string().describe('Full name of the person'),
      age: z.number().describe('Age in years'),
      occupation: z.string().describe('Current job or profession'),
      skills: z.array(z.string()).describe('List of key skills'),
      bio: z.string().describe('Brief biography'),
    });

    const messages: ModelMessage[] = [
      {
        role: 'user',
        content: 'Create a profile for a fictional software engineer named Alex who specializes in AI development.',
      },
    ];

    const response = await generateObject(messages, personSchema, {
      provider: 'google',
      model: 'gemini-2.5-flash',
      temperature: 0.6,
      mode: 'json',
    });

    console.log('Generated Person:', JSON.stringify(response.object, null, 2));
    console.log('Usage:', response.usage);
  } catch (error) {
    console.error('Object generation failed:', error);
  }
}

// Example 4: Embedding generation
export async function embeddingGeneration() {
  console.log('=== Embedding Generation ===');
  
  try {
    // Single embedding
    const singleResponse = await generateEmbedding(
      'Artificial intelligence is transforming the world.',
      {
        provider: 'google',
        model: 'gemini-embedding-001',
        dimensions: 768,
      }
    );

    console.log('Single Embedding Dimensions:', singleResponse.embedding.length);
    console.log('Usage:', singleResponse.usage);

    // Multiple embeddings
    const texts = [
      'Machine learning enables computers to learn from data.',
      'Deep learning uses neural networks with multiple layers.',
      'Natural language processing helps computers understand human language.',
    ];

    const multipleResponse = await generateEmbeddings(texts, {
      provider: 'mistral',
      model: 'mistral-embed',
    });

    console.log('Multiple Embeddings Count:', multipleResponse.embeddings.length);
    console.log('Each Embedding Dimensions:', multipleResponse.embeddings[0].length);
    console.log('Usage:', multipleResponse.usage);
  } catch (error) {
    console.error('Embedding generation failed:', error);
  }
}

// Example 5: Multi-provider comparison
export async function multiProviderComparison() {
  console.log('=== Multi-Provider Comparison ===');
  
  const prompt = 'Explain the benefits of renewable energy in 3 bullet points.';
  const messages: ModelMessage[] = [{ role: 'user', content: prompt }];
  
  const providers: AIProvider[] = ['google', 'mistral'];
  
  for (const provider of providers) {
    try {
      console.log(`\n--- ${provider.toUpperCase()} Response ---`);
      
      const response = await generateText(messages, {
        provider,
        maxOutputTokens: 300,
        temperature: 0.5,
      });

      console.log('Text:', response.text);
      console.log('Usage:', response.usage);
      console.log('Model:', response.providerMetadata?.model || 'default');
    } catch (error) {
      console.error(`${provider} failed:`, error);
    }
  }
}

// Example 6: Tool usage with Google Search
export async function toolUsageExample() {
  console.log('=== Tool Usage Example ===');
  
  try {
    const messages: ModelMessage[] = [
      {
        role: 'user',
        content: 'What are the latest developments in quantum computing? Please search for recent information.',
      },
    ];

    const response = await generateText(messages, {
      provider: 'google',
      model: 'gemini-2.5-flash',
      providerOptions: {
        enableSearchGrounding: true,
      },
    });

    console.log('Response with Search:', response.text);
    
    if (response.sources) {
      console.log('\nSources:');
      response.sources.forEach((source, index) => {
        console.log(`${index + 1}. ${source.title} - ${source.url}`);
      });
    }
  } catch (error) {
    console.error('Tool usage failed:', error);
  }
}

// Example 7: Reasoning with Mistral
export async function reasoningExample() {
  console.log('=== Reasoning Example ===');
  
  try {
    const messages: ModelMessage[] = [
      {
        role: 'user',
        content: 'Solve this step by step: If a train travels 120 km in 2 hours, and then 180 km in 3 hours, what is the average speed for the entire journey?',
      },
    ];

    const response = await generateText(messages, {
      provider: 'mistral',
      model: 'mistral-large-latest',
      maxOutputTokens: 500,
      temperature: 0.1,
    });

    console.log('Reasoning Response:', response.text);
    
    if (response.reasoning) {
      console.log('\nReasoning Process:', response.reasoning);
    }
  } catch (error) {
    console.error('Reasoning failed:', error);
  }
}

// Example 8: Error handling and fallbacks
export async function errorHandlingExample() {
  console.log('=== Error Handling Example ===');
  
  try {
    // Try with an invalid model to demonstrate error handling
    const messages: ModelMessage[] = [
      { role: 'user', content: 'Hello, world!' },
    ];

    const response = await generateText(messages, {
      provider: 'google',
      model: 'invalid-model-name',
    });

    console.log('Unexpected success:', response.text);
  } catch (error) {
    console.log('Caught expected error:', error);
    
    // Fallback to default model
    try {
      console.log('Trying fallback...');
      const fallbackResponse = await generateText(messages, {
        provider: 'google', // Will use default model
      });
      
      console.log('Fallback success:', fallbackResponse.text);
    } catch (fallbackError) {
      console.error('Fallback also failed:', fallbackError);
    }
  }
}

// Example 9: Configuration and health checks
export async function configurationExample() {
  console.log('=== Configuration Example ===');
  
  // Validate configuration
  const validation = validateConfiguration();
  console.log('Configuration valid:', validation.valid);
  if (!validation.valid) {
    console.log('Errors:', validation.errors);
  }

  // Check available providers
  const availableProviders = getAvailableProviders();
  console.log('Available providers:', availableProviders);

  // Get recommended provider for different use cases
  const textProvider = getRecommendedProvider('text');
  const reasoningProvider = getRecommendedProvider('reasoning');
  const embeddingProvider = getRecommendedProvider('embedding');
  
  console.log('Recommended providers:');
  console.log('- Text:', textProvider);
  console.log('- Reasoning:', reasoningProvider);
  console.log('- Embedding:', embeddingProvider);

  // Health check
  const healthResults = await healthCheck();
  console.log('Health check results:');
  for (const [provider, healthy] of healthResults) {
    console.log(`- ${provider}: ${healthy ? '✅' : '❌'}`);
  }
}

// Example 10: Advanced middleware usage
export async function middlewareExample() {
  console.log('=== Middleware Example ===');
  
  // Add custom logging middleware
  ai.addGlobalMiddleware({
    name: 'custom-logger',
    beforeRequest: async (request) => {
      console.log('🚀 Starting AI request:', {
        provider: request.provider,
        model: request.model,
        messageCount: request.messages.length,
      });
    },
    afterResponse: async (response) => {
      console.log('✅ AI request completed:', {
        usage: response.usage,
        finishReason: response.finishReason,
      });
    },
    onError: async (error) => {
      console.log('❌ AI request failed:', {
        provider: error.provider,
        code: error.code,
        message: error.message,
      });
    },
  });

  // Now make a request to see the middleware in action
  try {
    const response = await generateText([
      { role: 'user', content: 'Say hello!' },
    ]);
    
    console.log('Response:', response.text);
  } catch (error) {
    console.error('Request failed:', error);
  }
}

// Run all examples
export async function runAllExamples() {
  console.log('🤖 AI SDK v5 Integration Examples\n');
  
  const examples = [
    basicTextGeneration,
    streamingTextGeneration,
    structuredObjectGeneration,
    embeddingGeneration,
    multiProviderComparison,
    toolUsageExample,
    reasoningExample,
    errorHandlingExample,
    configurationExample,
    middlewareExample,
  ];

  for (const example of examples) {
    try {
      await example();
      console.log('\n' + '='.repeat(50) + '\n');
    } catch (error) {
      console.error(`Example ${example.name} failed:`, error);
      console.log('\n' + '='.repeat(50) + '\n');
    }
  }
}

// Export for individual use
export {
  basicTextGeneration,
  streamingTextGeneration,
  structuredObjectGeneration,
  embeddingGeneration,
  multiProviderComparison,
  toolUsageExample,
  reasoningExample,
  errorHandlingExample,
  configurationExample,
  middlewareExample,
};
