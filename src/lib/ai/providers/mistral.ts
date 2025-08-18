/**
 * Mistral AI Provider Implementation
 * Full production implementation for Mistral AI with AI SDK v5
 */

import { mistral } from '@ai-sdk/mistral';
import { 
  generateText, 
  streamText, 
  generateObject, 
  embed, 
  embedMany,
  convertToModelMessages,
  wrapLanguageModel,
  extractReasoningMiddleware,
} from 'ai';

import type {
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
  MistralProviderOptions,
} from '../types';

import { BaseAIProvider } from '../provider-abstraction';
import { aiConfig } from '../config';
import { 
  AIConfigurationError,
  AIRateLimitError,
  AIQuotaExceededError,
  AIModelNotFoundError,
  AIContentFilterError,
  AITimeoutError,
  AINetworkError,
} from '../types';

export class MistralAIProvider extends BaseAIProvider {
  private readonly config: any;

  constructor() {
    super('mistral');
    this.config = aiConfig.getProviderConfig('mistral');
  }

  /**
   * Create Mistral model instance with configuration
   */
  private createModel(modelName?: string, providerOptions?: MistralProviderOptions) {
    const model = modelName || this.config.defaultModel;
    
    try {
      const mistralModel = mistral(model);
      
      // Check if this is a reasoning model and wrap with reasoning middleware
      if (model.includes('magistral')) {
        return wrapLanguageModel({
          model: mistralModel,
          middleware: extractReasoningMiddleware({
            tagName: 'think',
          }),
        });
      }
      
      return mistralModel;
    } catch (error) {
      throw new AIConfigurationError(
        `Failed to create Mistral model '${model}'`,
        'mistral',
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Create provider options for Mistral AI
   */
  private createProviderOptions(options?: MistralProviderOptions) {
    const providerOptions: any = {};

    if (options?.safePrompt !== undefined || this.config.enableSafePrompt) {
      providerOptions.safePrompt = options?.safePrompt ?? this.config.enableSafePrompt;
    }

    if (options?.documentImageLimit) {
      providerOptions.documentImageLimit = options.documentImageLimit;
    }

    if (options?.documentPageLimit) {
      providerOptions.documentPageLimit = options.documentPageLimit;
    }

    return Object.keys(providerOptions).length > 0 ? { mistral: providerOptions } : undefined;
  }

  /**
   * Handle Mistral-specific errors
   */
  private handleError(error: any): AIError {
    const message = error.message || 'Unknown Mistral AI error';
    
    if (error.status === 429) {
      const retryAfter = error.headers?.['retry-after'] 
        ? parseInt(error.headers['retry-after'], 10) 
        : undefined;
      
      if (message.toLowerCase().includes('quota')) {
        return new AIQuotaExceededError(message, 'mistral');
      }
      return new AIRateLimitError(message, 'mistral', retryAfter);
    }

    if (error.status === 404) {
      return new AIModelNotFoundError(message, 'mistral', '');
    }

    if (error.status === 400 && message.toLowerCase().includes('content')) {
      return new AIContentFilterError(message, 'mistral');
    }

    if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND') {
      return new AINetworkError(message, 'mistral', error);
    }

    if (error.name === 'TimeoutError') {
      return new AITimeoutError(message, 'mistral', 30000);
    }

    return new AIError(message, 'UNKNOWN_ERROR', 'mistral', {
      statusCode: error.status,
      retryable: error.status >= 500,
      cause: error,
    });
  }

  /**
   * Generate text using Mistral AI
   */
  public async generateText(request: AITextRequest): Promise<AITextResponse> {
    const startTime = Date.now();
    
    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = this.createModel(request.model, request.providerOptions as MistralProviderOptions);
      const providerOptions = this.createProviderOptions(request.providerOptions as MistralProviderOptions);

      const result = await generateText({
        model,
        messages: convertToModelMessages(request.messages),
        maxOutputTokens: request.maxOutputTokens || this.config.maxOutputTokens,
        temperature: request.temperature,
        topP: request.topP,
        tools: request.tools,
        system: request.systemPrompt,
        providerOptions,
      });

      const response: AITextResponse = {
        text: result.text,
        finishReason: result.finishReason as any,
        usage: {
          promptTokens: result.usage.promptTokens,
          completionTokens: result.usage.completionTokens,
          totalTokens: result.usage.totalTokens,
        },
        providerMetadata: result.providerMetadata,
        toolCalls: result.toolCalls,
        toolResults: result.toolResults,
        reasoning: result.reasoningText,
      };

      await this.executeAfterResponseMiddleware(response);

      // Create usage metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'text',
        request.model || this.config.defaultModel,
        result.usage,
        duration,
        true
      );

      return response;
    } catch (error) {
      const aiError = this.handleError(error);
      await this.executeErrorMiddleware(aiError);
      
      // Create error metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'text',
        request.model || this.config.defaultModel,
        { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        duration,
        false,
        aiError.message
      );

      throw aiError;
    }
  }

  /**
   * Stream text generation using Mistral AI
   */
  public async *streamText(
    request: AITextRequest,
    onProgress?: AIProgressCallback
  ): AsyncIterable<AIStreamChunk> {
    const startTime = Date.now();
    
    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = this.createModel(request.model, request.providerOptions as MistralProviderOptions);
      const providerOptions = this.createProviderOptions(request.providerOptions as MistralProviderOptions);

      const result = streamText({
        model,
        messages: convertToModelMessages(request.messages),
        maxOutputTokens: request.maxOutputTokens || this.config.maxOutputTokens,
        temperature: request.temperature,
        topP: request.topP,
        tools: request.tools,
        system: request.systemPrompt,
        providerOptions,
      });

      for await (const chunk of result.fullStream) {
        const streamChunk: AIStreamChunk = {
          type: chunk.type as any,
          content: chunk.type === 'text-delta' ? chunk.text : undefined,
          toolCall: chunk.type === 'tool-call' ? chunk : undefined,
          toolResult: chunk.type === 'tool-result' ? chunk : undefined,
          finishReason: chunk.type === 'finish' ? chunk.finishReason : undefined,
        };

        if (onProgress) {
          onProgress(streamChunk);
        }

        yield streamChunk;
      }

      // Create success metrics
      const duration = Date.now() - startTime;
      const finalResult = await result;
      const metrics = this.createUsageMetrics(
        'stream',
        request.model || this.config.defaultModel,
        finalResult.usage,
        duration,
        true
      );

    } catch (error) {
      const aiError = this.handleError(error);
      await this.executeErrorMiddleware(aiError);
      
      const errorChunk: AIStreamChunk = {
        type: 'error',
        error: aiError,
      };

      if (onProgress) {
        onProgress(errorChunk);
      }

      yield errorChunk;
      throw aiError;
    }
  }

  /**
   * Generate structured object using Mistral AI
   */
  public async generateObject<T>(request: AIObjectRequest<T>): Promise<AIObjectResponse<T>> {
    const startTime = Date.now();
    
    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = this.createModel(request.model, request.providerOptions as MistralProviderOptions);
      const providerOptions = this.createProviderOptions(request.providerOptions as MistralProviderOptions);

      const result = await generateObject({
        model,
        messages: convertToModelMessages(request.messages),
        schema: request.schema,
        maxOutputTokens: request.maxOutputTokens || this.config.maxOutputTokens,
        temperature: request.temperature,
        mode: request.mode,
        system: request.systemPrompt,
        providerOptions,
      });

      const response: AIObjectResponse<T> = {
        object: result.object,
        finishReason: result.finishReason as any,
        usage: {
          promptTokens: result.usage.promptTokens,
          completionTokens: result.usage.completionTokens,
          totalTokens: result.usage.totalTokens,
        },
        providerMetadata: result.providerMetadata,
      };

      await this.executeAfterResponseMiddleware(response);

      // Create usage metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'object',
        request.model || this.config.defaultModel,
        result.usage,
        duration,
        true
      );

      return response;
    } catch (error) {
      const aiError = this.handleError(error);
      await this.executeErrorMiddleware(aiError);
      
      // Create error metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'object',
        request.model || this.config.defaultModel,
        { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
        duration,
        false,
        aiError.message
      );

      throw aiError;
    }
  }

  /**
   * Generate single embedding using Mistral AI
   */
  public async generateEmbedding(request: AIEmbeddingRequest): Promise<AIEmbeddingResponse> {
    const startTime = Date.now();

    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = mistral.textEmbedding(request.model || 'mistral-embed');

      const result = await embed({
        model,
        value: Array.isArray(request.value) ? request.value[0] : request.value,
        providerOptions: request.dimensions ? {
          mistral: {
            dimensions: request.dimensions,
          }
        } : undefined,
      });

      const response: AIEmbeddingResponse = {
        embedding: result.embedding,
        usage: {
          tokens: result.usage?.tokens || 0,
        },
        providerMetadata: result.providerMetadata,
      };

      await this.executeAfterResponseMiddleware(response);

      // Create usage metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'embedding',
        request.model || 'mistral-embed',
        { promptTokens: result.usage?.tokens || 0, totalTokens: result.usage?.tokens || 0 },
        duration,
        true
      );

      return response;
    } catch (error) {
      const aiError = this.handleError(error);
      await this.executeErrorMiddleware(aiError);

      // Create error metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'embedding',
        request.model || 'mistral-embed',
        { promptTokens: 0, totalTokens: 0 },
        duration,
        false,
        aiError.message
      );

      throw aiError;
    }
  }

  /**
   * Generate multiple embeddings using Mistral AI
   */
  public async generateEmbeddings(request: AIEmbeddingRequest): Promise<AIEmbeddingManyResponse> {
    const startTime = Date.now();

    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = mistral.textEmbedding(request.model || 'mistral-embed');
      const values = Array.isArray(request.value) ? request.value : [request.value];

      const result = await embedMany({
        model,
        values,
        providerOptions: request.dimensions ? {
          mistral: {
            dimensions: request.dimensions,
          }
        } : undefined,
      });

      const response: AIEmbeddingManyResponse = {
        embeddings: result.embeddings,
        usage: {
          tokens: result.usage?.tokens || 0,
        },
        providerMetadata: result.providerMetadata,
      };

      await this.executeAfterResponseMiddleware(response);

      // Create usage metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'embedding',
        request.model || 'mistral-embed',
        { promptTokens: result.usage?.tokens || 0, totalTokens: result.usage?.tokens || 0 },
        duration,
        true
      );

      return response;
    } catch (error) {
      const aiError = this.handleError(error);
      await this.executeErrorMiddleware(aiError);

      // Create error metrics
      const duration = Date.now() - startTime;
      const metrics = this.createUsageMetrics(
        'embedding',
        request.model || 'mistral-embed',
        { promptTokens: 0, totalTokens: 0 },
        duration,
        false,
        aiError.message
      );

      throw aiError;
    }
  }
}
