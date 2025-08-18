/**
 * AI SDK v5 Type Definitions
 * Comprehensive TypeScript types for AI operations, requests, responses, and error handling
 */

import type { 
  ModelMessage, 
  UIMessage, 
  ToolCall, 
  ToolResult,
  GenerateTextResult,
  StreamTextResult,
  GenerateObjectResult,
  EmbedResult,
  EmbedManyResult,
} from 'ai';

// Re-export core AI SDK types
export type {
  ModelMessage,
  UIMessage,
  ToolCall,
  ToolResult,
  GenerateTextResult,
  StreamTextResult,
  GenerateObjectResult,
  EmbedResult,
  EmbedManyResult,
};

// Provider types
export type AIProvider = 'google' | 'mistral';

// Message content types
export interface TextContent {
  type: 'text';
  text: string;
}

export interface ImageContent {
  type: 'image';
  image: string | Uint8Array | Buffer | ArrayBuffer | URL;
  mediaType?: string;
}

export interface FileContent {
  type: 'file';
  data: string | Uint8Array | Buffer | ArrayBuffer | URL;
  mediaType: string;
}

export type MessageContent = TextContent | ImageContent | FileContent;

// AI Request types
export interface AITextRequest {
  messages: ModelMessage[];
  model?: string;
  provider?: AIProvider;
  maxOutputTokens?: number;
  temperature?: number;
  topP?: number;
  topK?: number;
  stream?: boolean;
  tools?: Record<string, any>;
  systemPrompt?: string;
}

export interface AIObjectRequest<T = any> {
  messages: ModelMessage[];
  schema: any; // Zod schema
  model?: string;
  provider?: AIProvider;
  maxOutputTokens?: number;
  temperature?: number;
  mode?: 'auto' | 'json' | 'tool';
  systemPrompt?: string;
}

export interface AIEmbeddingRequest {
  value: string | string[];
  model?: string;
  provider?: AIProvider;
  dimensions?: number;
}

// AI Response types
export interface AITextResponse {
  text: string;
  finishReason: 'stop' | 'length' | 'content-filter' | 'tool-calls' | 'error' | 'other' | 'unknown';
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  providerMetadata?: Record<string, any>;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  reasoning?: string;
  sources?: AISource[];
}

export interface AIObjectResponse<T = any> {
  object: T;
  finishReason: 'stop' | 'length' | 'content-filter' | 'error' | 'other' | 'unknown';
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  providerMetadata?: Record<string, any>;
}

export interface AIEmbeddingResponse {
  embedding: number[];
  usage: {
    tokens: number;
  };
  providerMetadata?: Record<string, any>;
}

export interface AIEmbeddingManyResponse {
  embeddings: number[][];
  usage: {
    tokens: number;
  };
  providerMetadata?: Record<string, any>;
}

// Streaming types
export interface AIStreamChunk {
  type: 'text-delta' | 'tool-call' | 'tool-result' | 'finish' | 'error';
  content?: string;
  toolCall?: ToolCall;
  toolResult?: ToolResult;
  finishReason?: string;
  error?: AIError;
}

// Source information for grounded responses
export interface AISource {
  title?: string;
  url?: string;
  snippet?: string;
  metadata?: Record<string, any>;
}

// Error types
export class AIError extends Error {
  public readonly code: string;
  public readonly provider: AIProvider;
  public readonly statusCode?: number;
  public readonly retryable: boolean;
  public readonly cause?: Error;

  constructor(
    message: string,
    code: string,
    provider: AIProvider,
    options?: {
      statusCode?: number;
      retryable?: boolean;
      cause?: Error;
    }
  ) {
    super(message);
    this.name = 'AIError';
    this.code = code;
    this.provider = provider;
    this.statusCode = options?.statusCode;
    this.retryable = options?.retryable ?? false;
    this.cause = options?.cause;
  }
}

export class AIConfigurationError extends AIError {
  constructor(message: string, provider: AIProvider, cause?: Error) {
    super(message, 'CONFIGURATION_ERROR', provider, { retryable: false, cause });
    this.name = 'AIConfigurationError';
  }
}

export class AIRateLimitError extends AIError {
  public readonly retryAfter?: number;

  constructor(message: string, provider: AIProvider, retryAfter?: number) {
    super(message, 'RATE_LIMIT_ERROR', provider, { retryable: true, statusCode: 429 });
    this.name = 'AIRateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class AIQuotaExceededError extends AIError {
  constructor(message: string, provider: AIProvider) {
    super(message, 'QUOTA_EXCEEDED_ERROR', provider, { retryable: false, statusCode: 429 });
    this.name = 'AIQuotaExceededError';
  }
}

export class AIModelNotFoundError extends AIError {
  constructor(message: string, provider: AIProvider, model: string) {
    super(`${message}: ${model}`, 'MODEL_NOT_FOUND_ERROR', provider, { retryable: false, statusCode: 404 });
    this.name = 'AIModelNotFoundError';
  }
}

export class AIContentFilterError extends AIError {
  constructor(message: string, provider: AIProvider) {
    super(message, 'CONTENT_FILTER_ERROR', provider, { retryable: false, statusCode: 400 });
    this.name = 'AIContentFilterError';
  }
}

export class AITimeoutError extends AIError {
  constructor(message: string, provider: AIProvider, timeoutMs: number) {
    super(`${message} (timeout: ${timeoutMs}ms)`, 'TIMEOUT_ERROR', provider, { retryable: true });
    this.name = 'AITimeoutError';
  }
}

export class AINetworkError extends AIError {
  constructor(message: string, provider: AIProvider, cause?: Error) {
    super(message, 'NETWORK_ERROR', provider, { retryable: true, cause });
    this.name = 'AINetworkError';
  }
}

// Tool types
export interface AITool {
  name: string;
  description: string;
  inputSchema: any; // Zod schema
  execute: (input: any) => Promise<any> | any;
}

export interface AIToolCall {
  id: string;
  name: string;
  input: any;
  output?: any;
  error?: string;
}

// Provider-specific types
export interface GoogleProviderOptions {
  safetySettings?: Array<{
    category: string;
    threshold: string;
  }>;
  responseModalities?: string[];
  enableSearchGrounding?: boolean;
  enableCodeExecution?: boolean;
  cachedContent?: string;
  thinkingConfig?: {
    thinkingBudget: number;
    includeThoughts: boolean;
  };
}

export interface MistralProviderOptions {
  safePrompt?: boolean;
  documentImageLimit?: number;
  documentPageLimit?: number;
}

// Utility types
export type ProviderOptions<T extends AIProvider> = 
  T extends 'google' ? GoogleProviderOptions :
  T extends 'mistral' ? MistralProviderOptions :
  never;

export interface AIOperationOptions<T extends AIProvider = AIProvider> {
  provider?: T;
  model?: string;
  maxRetries?: number;
  timeoutMs?: number;
  providerOptions?: ProviderOptions<T>;
}

// Callback types
export type AIProgressCallback = (chunk: AIStreamChunk) => void;
export type AIErrorCallback = (error: AIError) => void;
export type AICompleteCallback = (response: AITextResponse | AIObjectResponse) => void;

// Middleware types
export interface AIMiddleware {
  name: string;
  beforeRequest?: (request: AITextRequest | AIObjectRequest | AIEmbeddingRequest) => Promise<void> | void;
  afterResponse?: (response: AITextResponse | AIObjectResponse | AIEmbeddingResponse | AIEmbeddingManyResponse) => Promise<void> | void;
  onError?: (error: AIError) => Promise<void> | void;
}

// Analytics and monitoring types
export interface AIUsageMetrics {
  provider: AIProvider;
  model: string;
  operation: 'text' | 'object' | 'embedding' | 'stream';
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  duration: number;
  success: boolean;
  error?: string;
  timestamp: Date;
}

export interface AIPerformanceMetrics {
  averageLatency: number;
  successRate: number;
  errorRate: number;
  totalRequests: number;
  tokenUsage: {
    total: number;
    prompt: number;
    completion: number;
  };
}

// Configuration validation types
export interface AIValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// Export utility type guards
export function isAIError(error: unknown): error is AIError {
  return error instanceof AIError;
}

export function isRetryableError(error: unknown): boolean {
  return isAIError(error) && error.retryable;
}

export function isRateLimitError(error: unknown): error is AIRateLimitError {
  return error instanceof AIRateLimitError;
}

export function isQuotaExceededError(error: unknown): error is AIQuotaExceededError {
  return error instanceof AIQuotaExceededError;
}

export function isContentFilterError(error: unknown): error is AIContentFilterError {
  return error instanceof AIContentFilterError;
}
