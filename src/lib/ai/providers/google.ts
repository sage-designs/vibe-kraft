/**
 * Google AI Provider Implementation
 * Full production implementation for Google Generative AI with AI SDK v5
 */

import { google } from '@ai-sdk/google';
import { 
  generateText, 
  streamText, 
  generateObject, 
  embed, 
  embedMany,
  convertToModelMessages,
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
  GoogleProviderOptions,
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

export class GoogleAIProvider extends BaseAIProvider {
  private readonly config: any;

  constructor() {
    super('google');
    this.config = aiConfig.getProviderConfig('google');
  }

  /**
   * Create Google model instance with configuration
   */
  private createModel(modelName?: string, providerOptions?: GoogleProviderOptions) {
    const model = modelName || this.config.defaultModel;
    
    try {
      const googleModel = google(model);
      return googleModel;
    } catch (error) {
      throw new AIConfigurationError(
        `Failed to create Google model '${model}'`,
        'google',
        error instanceof Error ? error : undefined
      );
    }
  }

  /**
   * Create provider options for Google AI
   */
  private createProviderOptions(options?: GoogleProviderOptions) {
    const providerOptions: any = {};

    if (options?.safetySettings || this.config.safetySettings) {
      providerOptions.safetySettings = options?.safetySettings || this.config.safetySettings;
    }

    if (options?.responseModalities) {
      providerOptions.responseModalities = options.responseModalities;
    }

    if (options?.thinkingConfig) {
      providerOptions.thinkingConfig = options.thinkingConfig;
    }

    if (options?.cachedContent) {
      providerOptions.cachedContent = options.cachedContent;
    }

    return Object.keys(providerOptions).length > 0 ? { google: providerOptions } : undefined;
  }

  /**
   * Create tools configuration including Google-specific tools
   */
  private createTools(request: AITextRequest, options?: GoogleProviderOptions) {
    const tools: any = { ...request.tools };

    // Add Google Search tool if enabled
    if (options?.enableSearchGrounding || this.config.enableSearchGrounding) {
      tools.google_search = google.tools.googleSearch({});
    }

    // Add Code Execution tool if enabled
    if (options?.enableCodeExecution || this.config.enableCodeExecution) {
      tools.code_execution = google.tools.codeExecution({});
    }

    return Object.keys(tools).length > 0 ? tools : undefined;
  }

  /**
   * Handle Google-specific errors
   */
  private handleError(error: any): AIError {
    const message = error.message || 'Unknown Google AI error';
    
    if (error.status === 429) {
      const retryAfter = error.headers?.['retry-after'] 
        ? parseInt(error.headers['retry-after'], 10) 
        : undefined;
      
      if (message.toLowerCase().includes('quota')) {
        return new AIQuotaExceededError(message, 'google');
      }
      return new AIRateLimitError(message, 'google', retryAfter);
    }

    if (error.status === 404) {
      return new AIModelNotFoundError(message, 'google', '');
    }

    if (error.status === 400 && message.toLowerCase().includes('safety')) {
      return new AIContentFilterError(message, 'google');
    }

    if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND') {
      return new AINetworkError(message, 'google', error);
    }

    if (error.name === 'TimeoutError') {
      return new AITimeoutError(message, 'google', 30000);
    }

    return new AIError(message, 'UNKNOWN_ERROR', 'google', {
      statusCode: error.status,
      retryable: error.status >= 500,
      cause: error,
    });
  }

  /**
   * Generate text using Google AI
   */
  public async generateText(request: AITextRequest): Promise<AITextResponse> {
    const startTime = Date.now();
    
    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = this.createModel(request.model, request.providerOptions as GoogleProviderOptions);
      const providerOptions = this.createProviderOptions(request.providerOptions as GoogleProviderOptions);
      const tools = this.createTools(request, request.providerOptions as GoogleProviderOptions);

      const result = await generateText({
        model,
        messages: convertToModelMessages(request.messages),
        maxOutputTokens: request.maxOutputTokens || this.config.maxOutputTokens,
        temperature: request.temperature,
        topP: request.topP,
        topK: request.topK,
        tools,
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
        sources: result.sources?.map(source => ({
          title: source.title,
          url: source.url,
          snippet: source.snippet,
          metadata: source.metadata,
        })),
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
   * Stream text generation using Google AI
   */
  public async *streamText(
    request: AITextRequest,
    onProgress?: AIProgressCallback
  ): AsyncIterable<AIStreamChunk> {
    const startTime = Date.now();
    
    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = this.createModel(request.model, request.providerOptions as GoogleProviderOptions);
      const providerOptions = this.createProviderOptions(request.providerOptions as GoogleProviderOptions);
      const tools = this.createTools(request, request.providerOptions as GoogleProviderOptions);

      const result = streamText({
        model,
        messages: convertToModelMessages(request.messages),
        maxOutputTokens: request.maxOutputTokens || this.config.maxOutputTokens,
        temperature: request.temperature,
        topP: request.topP,
        topK: request.topK,
        tools,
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
   * Generate structured object using Google AI
   */
  public async generateObject<T>(request: AIObjectRequest<T>): Promise<AIObjectResponse<T>> {
    const startTime = Date.now();
    
    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = this.createModel(request.model, request.providerOptions as GoogleProviderOptions);
      const providerOptions = this.createProviderOptions(request.providerOptions as GoogleProviderOptions);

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
   * Generate single embedding using Google AI
   */
  public async generateEmbedding(request: AIEmbeddingRequest): Promise<AIEmbeddingResponse> {
    const startTime = Date.now();

    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = google.textEmbedding(request.model || 'gemini-embedding-001');

      const result = await embed({
        model,
        value: Array.isArray(request.value) ? request.value[0] : request.value,
        providerOptions: request.dimensions ? {
          google: {
            outputDimensionality: request.dimensions,
            taskType: 'SEMANTIC_SIMILARITY',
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
        request.model || 'gemini-embedding-001',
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
        request.model || 'gemini-embedding-001',
        { promptTokens: 0, totalTokens: 0 },
        duration,
        false,
        aiError.message
      );

      throw aiError;
    }
  }

  /**
   * Generate multiple embeddings using Google AI
   */
  public async generateEmbeddings(request: AIEmbeddingRequest): Promise<AIEmbeddingManyResponse> {
    const startTime = Date.now();

    try {
      await this.executeBeforeRequestMiddleware(request);

      const model = google.textEmbedding(request.model || 'gemini-embedding-001');
      const values = Array.isArray(request.value) ? request.value : [request.value];

      const result = await embedMany({
        model,
        values,
        providerOptions: request.dimensions ? {
          google: {
            outputDimensionality: request.dimensions,
            taskType: 'SEMANTIC_SIMILARITY',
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
        request.model || 'gemini-embedding-001',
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
        request.model || 'gemini-embedding-001',
        { promptTokens: 0, totalTokens: 0 },
        duration,
        false,
        aiError.message
      );

      throw aiError;
    }
  }
}
