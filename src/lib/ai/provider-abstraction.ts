/**
 * AI Provider Abstraction Layer
 * Unified interface for AI operations that abstracts provider-specific implementations
 */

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
  AIError,
  AIOperationOptions,
  AIMiddleware,
  AIUsageMetrics,
} from './types';

import { aiConfig } from './config';

// Abstract base provider interface
export abstract class BaseAIProvider {
  protected readonly provider: AIProvider;
  protected readonly middlewares: AIMiddleware[] = [];

  constructor(provider: AIProvider) {
    this.provider = provider;
  }

  // Abstract methods that must be implemented by concrete providers
  abstract generateText(request: AITextRequest): Promise<AITextResponse>;
  abstract streamText(request: AITextRequest, onProgress?: AIProgressCallback): AsyncIterable<AIStreamChunk>;
  abstract generateObject<T>(request: AIObjectRequest<T>): Promise<AIObjectResponse<T>>;
  abstract generateEmbedding(request: AIEmbeddingRequest): Promise<AIEmbeddingResponse>;
  abstract generateEmbeddings(request: AIEmbeddingRequest): Promise<AIEmbeddingManyResponse>;

  // Middleware management
  public addMiddleware(middleware: AIMiddleware): void {
    this.middlewares.push(middleware);
  }

  public removeMiddleware(name: string): void {
    const index = this.middlewares.findIndex(m => m.name === name);
    if (index !== -1) {
      this.middlewares.splice(index, 1);
    }
  }

  // Protected helper methods for middleware execution
  protected async executeBeforeRequestMiddleware(
    request: AITextRequest | AIObjectRequest | AIEmbeddingRequest
  ): Promise<void> {
    for (const middleware of this.middlewares) {
      if (middleware.beforeRequest) {
        await middleware.beforeRequest(request);
      }
    }
  }

  protected async executeAfterResponseMiddleware(
    response: AITextResponse | AIObjectResponse | AIEmbeddingResponse | AIEmbeddingManyResponse
  ): Promise<void> {
    for (const middleware of this.middlewares) {
      if (middleware.afterResponse) {
        await middleware.afterResponse(response);
      }
    }
  }

  protected async executeErrorMiddleware(error: AIError): Promise<void> {
    for (const middleware of this.middlewares) {
      if (middleware.onError) {
        await middleware.onError(error);
      }
    }
  }

  // Utility methods
  protected createUsageMetrics(
    operation: 'text' | 'object' | 'embedding' | 'stream',
    model: string,
    usage: { promptTokens: number; completionTokens?: number; totalTokens: number },
    duration: number,
    success: boolean,
    error?: string
  ): AIUsageMetrics {
    return {
      provider: this.provider,
      model,
      operation,
      promptTokens: usage.promptTokens,
      completionTokens: usage.completionTokens || 0,
      totalTokens: usage.totalTokens,
      duration,
      success,
      error,
      timestamp: new Date(),
    };
  }
}

// Provider factory interface
export interface AIProviderFactory {
  createProvider(provider: AIProvider): BaseAIProvider;
  getSupportedProviders(): AIProvider[];
  isProviderSupported(provider: AIProvider): boolean;
}

// Main AI service class that orchestrates providers
export class AIService {
  private providers: Map<AIProvider, BaseAIProvider> = new Map();
  private factory: AIProviderFactory;
  private globalMiddlewares: AIMiddleware[] = [];

  constructor(factory: AIProviderFactory) {
    this.factory = factory;
  }

  /**
   * Get or create a provider instance
   */
  private getProvider(provider?: AIProvider): BaseAIProvider {
    const targetProvider = provider || aiConfig.getConfig().defaultProvider;
    
    if (!this.factory.isProviderSupported(targetProvider)) {
      throw new Error(`Provider '${targetProvider}' is not supported`);
    }

    if (!aiConfig.isProviderAvailable(targetProvider)) {
      throw new Error(`Provider '${targetProvider}' is not configured`);
    }

    let providerInstance = this.providers.get(targetProvider);
    if (!providerInstance) {
      providerInstance = this.factory.createProvider(targetProvider);
      
      // Add global middlewares to the provider
      for (const middleware of this.globalMiddlewares) {
        providerInstance.addMiddleware(middleware);
      }
      
      this.providers.set(targetProvider, providerInstance);
    }

    return providerInstance;
  }

  /**
   * Generate text using the specified or default provider
   */
  public async generateText(
    request: AITextRequest,
    options?: AIOperationOptions
  ): Promise<AITextResponse> {
    const provider = this.getProvider(options?.provider || request.provider);
    
    // Apply operation-level options
    const enhancedRequest = {
      ...request,
      model: options?.model || request.model,
      maxOutputTokens: request.maxOutputTokens || aiConfig.getProviderConfig(provider.provider).maxOutputTokens,
    };

    return provider.generateText(enhancedRequest);
  }

  /**
   * Stream text generation using the specified or default provider
   */
  public async *streamText(
    request: AITextRequest,
    onProgress?: AIProgressCallback,
    options?: AIOperationOptions
  ): AsyncIterable<AIStreamChunk> {
    const provider = this.getProvider(options?.provider || request.provider);
    
    // Apply operation-level options
    const enhancedRequest = {
      ...request,
      model: options?.model || request.model,
      maxOutputTokens: request.maxOutputTokens || aiConfig.getProviderConfig(provider.provider).maxOutputTokens,
    };

    yield* provider.streamText(enhancedRequest, onProgress);
  }

  /**
   * Generate structured object using the specified or default provider
   */
  public async generateObject<T>(
    request: AIObjectRequest<T>,
    options?: AIOperationOptions
  ): Promise<AIObjectResponse<T>> {
    const provider = this.getProvider(options?.provider || request.provider);
    
    // Apply operation-level options
    const enhancedRequest = {
      ...request,
      model: options?.model || request.model,
      maxOutputTokens: request.maxOutputTokens || aiConfig.getProviderConfig(provider.provider).maxOutputTokens,
    };

    return provider.generateObject(enhancedRequest);
  }

  /**
   * Generate single embedding using the specified or default provider
   */
  public async generateEmbedding(
    request: AIEmbeddingRequest,
    options?: AIOperationOptions
  ): Promise<AIEmbeddingResponse> {
    const provider = this.getProvider(options?.provider || request.provider);
    
    // Apply operation-level options
    const enhancedRequest = {
      ...request,
      model: options?.model || request.model,
    };

    return provider.generateEmbedding(enhancedRequest);
  }

  /**
   * Generate multiple embeddings using the specified or default provider
   */
  public async generateEmbeddings(
    request: AIEmbeddingRequest,
    options?: AIOperationOptions
  ): Promise<AIEmbeddingManyResponse> {
    const provider = this.getProvider(options?.provider || request.provider);
    
    // Apply operation-level options
    const enhancedRequest = {
      ...request,
      model: options?.model || request.model,
    };

    return provider.generateEmbeddings(enhancedRequest);
  }

  /**
   * Add global middleware that applies to all providers
   */
  public addGlobalMiddleware(middleware: AIMiddleware): void {
    this.globalMiddlewares.push(middleware);
    
    // Add to existing provider instances
    for (const provider of this.providers.values()) {
      provider.addMiddleware(middleware);
    }
  }

  /**
   * Remove global middleware
   */
  public removeGlobalMiddleware(name: string): void {
    const index = this.globalMiddlewares.findIndex(m => m.name === name);
    if (index !== -1) {
      this.globalMiddlewares.splice(index, 1);
    }
    
    // Remove from existing provider instances
    for (const provider of this.providers.values()) {
      provider.removeMiddleware(name);
    }
  }

  /**
   * Add middleware to a specific provider
   */
  public addProviderMiddleware(provider: AIProvider, middleware: AIMiddleware): void {
    const providerInstance = this.getProvider(provider);
    providerInstance.addMiddleware(middleware);
  }

  /**
   * Get available providers
   */
  public getAvailableProviders(): AIProvider[] {
    return aiConfig.getAvailableProviders();
  }

  /**
   * Check if a provider is available
   */
  public isProviderAvailable(provider: AIProvider): boolean {
    return aiConfig.isProviderAvailable(provider);
  }

  /**
   * Get default provider
   */
  public getDefaultProvider(): AIProvider {
    return aiConfig.getConfig().defaultProvider;
  }

  /**
   * Clear provider cache (useful for testing or configuration changes)
   */
  public clearProviderCache(): void {
    this.providers.clear();
  }
}
