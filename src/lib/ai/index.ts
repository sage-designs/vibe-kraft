/**
 * AI SDK v5 Integration - Main Entry Point
 * Unified interface for AI operations with Google and Mistral AI providers
 */

// Core exports
export * from './types';
export * from './config';
export * from './provider-abstraction';
export * from './factory';
export * from './error-handling';

// Provider exports
export { GoogleAIProvider } from './providers/google';
export { MistralAIProvider } from './providers/mistral';

// Main AI service
import { AIService } from './provider-abstraction';
import { aiProviderFactory } from './factory';
import { aiErrorHandler } from './error-handling';
import { aiConfig } from './config';

import type {
  AIProvider,
  AITextRequest,
  AITextResponse,
  AIObjectRequest,
  AIObjectResponse,
  AIEmbeddingRequest,
  AIEmbeddingResponse,
  AIEmbeddingManyResponse,
  AIStreamChunk,
  AIProgressCallback,
  AIOperationOptions,
  ModelConfig,
  EmbeddingConfig,
} from './types';

// Create and configure the main AI service instance
const createAIService = (): AIService => {
  const service = new AIService(aiProviderFactory);
  
  // Add default middleware
  service.addGlobalMiddleware(aiErrorHandler.getErrorHandlingMiddleware());
  service.addGlobalMiddleware(aiErrorHandler.getMetricsCollectorMiddleware());
  
  return service;
};

// Singleton AI service instance
export const ai = createAIService();

// Convenience functions for common operations

/**
 * Generate text using the default or specified provider
 */
export async function generateText(
  messages: AITextRequest['messages'],
  options?: {
    model?: string;
    provider?: AIProvider;
    maxOutputTokens?: number;
    temperature?: number;
    topP?: number;
    topK?: number;
    systemPrompt?: string;
    tools?: Record<string, any>;
  } & AIOperationOptions
): Promise<AITextResponse> {
  const request: AITextRequest = {
    messages,
    model: options?.model,
    provider: options?.provider,
    maxOutputTokens: options?.maxOutputTokens,
    temperature: options?.temperature,
    topP: options?.topP,
    topK: options?.topK,
    systemPrompt: options?.systemPrompt,
    tools: options?.tools,
  };

  return ai.generateText(request, options);
}

/**
 * Stream text generation using the default or specified provider
 */
export async function* streamText(
  messages: AITextRequest['messages'],
  options?: {
    model?: string;
    provider?: AIProvider;
    maxOutputTokens?: number;
    temperature?: number;
    topP?: number;
    topK?: number;
    systemPrompt?: string;
    tools?: Record<string, any>;
    onProgress?: AIProgressCallback;
  } & AIOperationOptions
): AsyncIterable<AIStreamChunk> {
  const request: AITextRequest = {
    messages,
    model: options?.model,
    provider: options?.provider,
    maxOutputTokens: options?.maxOutputTokens,
    temperature: options?.temperature,
    topP: options?.topP,
    topK: options?.topK,
    systemPrompt: options?.systemPrompt,
    tools: options?.tools,
  };

  yield* ai.streamText(request, options?.onProgress, options);
}

/**
 * Generate structured object using the default or specified provider
 */
export async function generateObject<T>(
  messages: AIObjectRequest<T>['messages'],
  schema: any,
  options?: {
    model?: string;
    provider?: AIProvider;
    maxOutputTokens?: number;
    temperature?: number;
    mode?: 'auto' | 'json' | 'tool';
    systemPrompt?: string;
  } & AIOperationOptions
): Promise<AIObjectResponse<T>> {
  const request: AIObjectRequest<T> = {
    messages,
    schema,
    model: options?.model,
    provider: options?.provider,
    maxOutputTokens: options?.maxOutputTokens,
    temperature: options?.temperature,
    mode: options?.mode,
    systemPrompt: options?.systemPrompt,
  };

  return ai.generateObject(request, options);
}

/**
 * Generate single embedding using the default or specified provider
 */
export async function generateEmbedding(
  text: string,
  options?: {
    model?: string;
    provider?: AIProvider;
    dimensions?: number;
  } & AIOperationOptions
): Promise<AIEmbeddingResponse> {
  const request: AIEmbeddingRequest = {
    value: text,
    model: options?.model,
    provider: options?.provider,
    dimensions: options?.dimensions,
  };

  return ai.generateEmbedding(request, options);
}

/**
 * Generate multiple embeddings using the default or specified provider
 */
export async function generateEmbeddings(
  texts: string[],
  options?: {
    model?: string;
    provider?: AIProvider;
    dimensions?: number;
  } & AIOperationOptions
): Promise<AIEmbeddingManyResponse> {
  const request: AIEmbeddingRequest = {
    value: texts,
    model: options?.model,
    provider: options?.provider,
    dimensions: options?.dimensions,
  };

  return ai.generateEmbeddings(request, options);
}

// Configuration and utility functions

/**
 * Initialize AI configuration
 */
export function initializeAI(): void {
  aiConfig.initialize();
}

/**
 * Get available AI providers
 */
export function getAvailableProviders(): AIProvider[] {
  return ai.getAvailableProviders();
}

/**
 * Check if a provider is available
 */
export function isProviderAvailable(provider: AIProvider): boolean {
  return ai.isProviderAvailable(provider);
}

/**
 * Get the default provider
 */
export function getDefaultProvider(): AIProvider {
  return ai.getDefaultProvider();
}

/**
 * Create a model configuration
 */
export function createModelConfig(
  provider: AIProvider,
  model?: string,
  options?: Partial<ModelConfig>
): ModelConfig {
  return aiConfig.getDefaultModelConfig(provider);
}

/**
 * Create an embedding configuration
 */
export function createEmbeddingConfig(
  provider: AIProvider,
  model?: string,
  dimensions?: number
): EmbeddingConfig {
  return {
    provider,
    model: model || (provider === 'google' ? 'gemini-embedding-001' : 'mistral-embed'),
    dimensions,
  };
}

/**
 * Validate AI configuration
 */
export function validateConfiguration(): { valid: boolean; errors: string[] } {
  return aiConfig.validateConfig();
}

/**
 * Get provider information
 */
export function getProviderInfo(provider: AIProvider) {
  return aiProviderFactory.getProviderInfo(provider);
}

/**
 * Get recommended provider for a use case
 */
export function getRecommendedProvider(
  useCase: 'text' | 'object' | 'embedding' | 'multimodal' | 'reasoning'
): AIProvider | null {
  return aiProviderFactory.getRecommendedProvider(useCase);
}

/**
 * Health check for all providers
 */
export async function healthCheck(): Promise<Map<AIProvider, boolean>> {
  return aiProviderFactory.healthCheck();
}

// Advanced features

/**
 * Add global middleware to all providers
 */
export function addGlobalMiddleware(middleware: import('./types').AIMiddleware): void {
  ai.addGlobalMiddleware(middleware);
}

/**
 * Add middleware to a specific provider
 */
export function addProviderMiddleware(provider: AIProvider, middleware: import('./types').AIMiddleware): void {
  ai.addProviderMiddleware(provider, middleware);
}

/**
 * Clear provider cache (useful for testing or configuration changes)
 */
export function clearProviderCache(): void {
  ai.clearProviderCache();
}

/**
 * Execute operation with retry and circuit breaker
 */
export async function executeWithRetry<T>(
  operation: () => Promise<T>,
  context?: string
): Promise<T> {
  return aiErrorHandler.executeWithRetry(operation, context);
}

// Default export
export default ai;
