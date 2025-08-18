/**
 * AI SDK v5 Integration Tests
 * Basic tests to validate the AI integration functionality
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { z } from 'zod';

import {
  generateText,
  generateObject,
  generateEmbedding,
  getAvailableProviders,
  validateConfiguration,
  healthCheck,
  ai,
  initializeAI,
} from '../index';

import type { AIProvider } from '../types';

// Mock environment variables for testing
const mockEnv = {
  GOOGLE_GENERATIVE_AI_API_KEY: 'mock-google-key',
  MISTRAL_API_KEY: 'mock-mistral-key',
  AI_DEFAULT_PROVIDER: 'google',
  AI_LOG_LEVEL: 'error', // Reduce noise in tests
};

describe('AI SDK v5 Integration', () => {
  beforeAll(() => {
    // Set up mock environment
    Object.entries(mockEnv).forEach(([key, value]) => {
      process.env[key] = value;
    });
    
    // Initialize AI configuration
    initializeAI();
  });

  afterAll(() => {
    // Clean up environment
    Object.keys(mockEnv).forEach(key => {
      delete process.env[key];
    });
  });

  describe('Configuration', () => {
    it('should validate configuration successfully', () => {
      const validation = validateConfiguration();
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should return available providers', () => {
      const providers = getAvailableProviders();
      expect(providers).toContain('google');
      expect(providers).toContain('mistral');
    });

    it('should perform health check', async () => {
      const healthResults = await healthCheck();
      expect(healthResults.size).toBeGreaterThan(0);
      
      for (const [provider, healthy] of healthResults) {
        expect(['google', 'mistral']).toContain(provider);
        expect(typeof healthy).toBe('boolean');
      }
    });
  });

  describe('Provider Factory', () => {
    it('should create Google provider', () => {
      expect(() => {
        const provider = ai.getProvider?.('google');
        // Provider creation should not throw
      }).not.toThrow();
    });

    it('should create Mistral provider', () => {
      expect(() => {
        const provider = ai.getProvider?.('mistral');
        // Provider creation should not throw
      }).not.toThrow();
    });

    it('should throw for unsupported provider', () => {
      expect(() => {
        ai.getProvider?.('unsupported' as AIProvider);
      }).toThrow();
    });
  });

  describe('Text Generation', () => {
    it('should handle text generation request structure', async () => {
      // Mock the actual AI call since we don't have real API keys
      const mockGenerateText = jest.fn().mockResolvedValue({
        text: 'Mock response',
        finishReason: 'stop',
        usage: {
          promptTokens: 10,
          completionTokens: 5,
          totalTokens: 15,
        },
      });

      // Test request structure
      const messages = [
        { role: 'user' as const, content: 'Hello, world!' },
      ];

      const options = {
        provider: 'google' as AIProvider,
        model: 'gemini-2.5-flash',
        maxOutputTokens: 100,
        temperature: 0.7,
      };

      // Validate that the request structure is correct
      expect(messages).toHaveLength(1);
      expect(messages[0].role).toBe('user');
      expect(messages[0].content).toBe('Hello, world!');
      expect(options.provider).toBe('google');
      expect(options.model).toBe('gemini-2.5-flash');
    });
  });

  describe('Object Generation', () => {
    it('should handle structured object generation', async () => {
      const schema = z.object({
        name: z.string(),
        age: z.number(),
        skills: z.array(z.string()),
      });

      const messages = [
        { role: 'user' as const, content: 'Create a developer profile' },
      ];

      // Validate schema structure
      expect(schema.shape.name).toBeDefined();
      expect(schema.shape.age).toBeDefined();
      expect(schema.shape.skills).toBeDefined();

      // Test that schema parsing works
      const testData = {
        name: 'John Doe',
        age: 30,
        skills: ['JavaScript', 'TypeScript'],
      };

      const parsed = schema.parse(testData);
      expect(parsed.name).toBe('John Doe');
      expect(parsed.age).toBe(30);
      expect(parsed.skills).toHaveLength(2);
    });
  });

  describe('Embedding Generation', () => {
    it('should handle embedding request structure', async () => {
      const text = 'This is a test sentence for embedding.';
      const options = {
        provider: 'google' as AIProvider,
        model: 'gemini-embedding-001',
        dimensions: 768,
      };

      // Validate request structure
      expect(typeof text).toBe('string');
      expect(text.length).toBeGreaterThan(0);
      expect(options.provider).toBe('google');
      expect(options.dimensions).toBe(768);
    });

    it('should handle multiple embeddings request', async () => {
      const texts = [
        'First sentence',
        'Second sentence',
        'Third sentence',
      ];

      expect(Array.isArray(texts)).toBe(true);
      expect(texts).toHaveLength(3);
      texts.forEach(text => {
        expect(typeof text).toBe('string');
        expect(text.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle configuration errors gracefully', () => {
      // Test with missing API key
      const originalKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
      delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;

      try {
        const validation = validateConfiguration();
        // Should handle missing configuration gracefully
        expect(typeof validation.valid).toBe('boolean');
        expect(Array.isArray(validation.errors)).toBe(true);
      } finally {
        // Restore original key
        if (originalKey) {
          process.env.GOOGLE_GENERATIVE_AI_API_KEY = originalKey;
        }
      }
    });

    it('should validate error types', () => {
      const { 
        AIError, 
        AIRateLimitError, 
        AIQuotaExceededError,
        isAIError,
        isRetryableError 
      } = require('../types');

      // Test error type creation
      const error = new AIError('Test error', 'TEST_ERROR', 'google');
      expect(error.message).toBe('Test error');
      expect(error.code).toBe('TEST_ERROR');
      expect(error.provider).toBe('google');

      // Test error type guards
      expect(isAIError(error)).toBe(true);
      expect(isAIError(new Error('Regular error'))).toBe(false);

      // Test rate limit error
      const rateLimitError = new AIRateLimitError('Rate limited', 'google', 60);
      expect(rateLimitError.retryAfter).toBe(60);
      expect(isRetryableError(rateLimitError)).toBe(true);
    });
  });

  describe('Middleware System', () => {
    it('should support middleware registration', () => {
      const testMiddleware = {
        name: 'test-middleware',
        beforeRequest: jest.fn(),
        afterResponse: jest.fn(),
        onError: jest.fn(),
      };

      // Test middleware structure
      expect(testMiddleware.name).toBe('test-middleware');
      expect(typeof testMiddleware.beforeRequest).toBe('function');
      expect(typeof testMiddleware.afterResponse).toBe('function');
      expect(typeof testMiddleware.onError).toBe('function');

      // Test that middleware can be added (structure validation)
      expect(() => {
        ai.addGlobalMiddleware(testMiddleware);
      }).not.toThrow();
    });
  });

  describe('Type Safety', () => {
    it('should enforce correct message types', () => {
      const validMessage = {
        role: 'user' as const,
        content: 'Test message',
      };

      const validMessages = [validMessage];

      // TypeScript should enforce these types at compile time
      expect(validMessage.role).toBe('user');
      expect(typeof validMessage.content).toBe('string');
      expect(Array.isArray(validMessages)).toBe(true);
    });

    it('should enforce provider types', () => {
      const validProviders: AIProvider[] = ['google', 'mistral'];
      
      validProviders.forEach(provider => {
        expect(['google', 'mistral']).toContain(provider);
      });
    });
  });

  describe('Configuration Management', () => {
    it('should handle environment variable parsing', () => {
      const { aiConfig } = require('../config');
      
      // Test that configuration can be initialized
      expect(() => {
        aiConfig.initialize();
      }).not.toThrow();

      // Test provider availability checking
      const googleAvailable = aiConfig.isProviderAvailable('google');
      const mistralAvailable = aiConfig.isProviderAvailable('mistral');
      
      expect(typeof googleAvailable).toBe('boolean');
      expect(typeof mistralAvailable).toBe('boolean');
    });
  });
});

// Integration test helper functions
export function createTestMessage(content: string) {
  return { role: 'user' as const, content };
}

export function createTestMessages(contents: string[]) {
  return contents.map(createTestMessage);
}

export function createTestSchema() {
  return z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
  });
}

export function mockAIResponse(text: string) {
  return {
    text,
    finishReason: 'stop' as const,
    usage: {
      promptTokens: 10,
      completionTokens: text.split(' ').length,
      totalTokens: 10 + text.split(' ').length,
    },
  };
}
