/**
 * AI Error Handling and Logging Module
 * Robust error handling system with proper logging, retry mechanisms, and graceful fallbacks
 */

import type {
  AIError,
  AIProvider,
  AITextRequest,
  AIObjectRequest,
  AIEmbeddingRequest,
  AIUsageMetrics,
  AIMiddleware,
} from './types';

import {
  isAIError,
  isRetryableError,
  isRateLimitError,
  isQuotaExceededError,
  AIRateLimitError,
  AITimeoutError,
  AINetworkError,
} from './types';

import { aiConfig } from './config';

// Logging levels
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

// Logger interface
export interface AILogger {
  debug(message: string, meta?: any): void;
  info(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
}

// Default console logger implementation
export class ConsoleAILogger implements AILogger {
  private readonly logLevel: LogLevel;

  constructor(logLevel: LogLevel = LogLevel.INFO) {
    this.logLevel = logLevel;
  }

  debug(message: string, meta?: any): void {
    if (this.logLevel <= LogLevel.DEBUG) {
      console.debug(`[AI-DEBUG] ${message}`, meta || '');
    }
  }

  info(message: string, meta?: any): void {
    if (this.logLevel <= LogLevel.INFO) {
      console.info(`[AI-INFO] ${message}`, meta || '');
    }
  }

  warn(message: string, meta?: any): void {
    if (this.logLevel <= LogLevel.WARN) {
      console.warn(`[AI-WARN] ${message}`, meta || '');
    }
  }

  error(message: string, meta?: any): void {
    if (this.logLevel <= LogLevel.ERROR) {
      console.error(`[AI-ERROR] ${message}`, meta || '');
    }
  }
}

// Retry configuration
export interface RetryConfig {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  retryableErrors: string[];
}

// Default retry configuration
export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
  retryableErrors: [
    'RATE_LIMIT_ERROR',
    'TIMEOUT_ERROR',
    'NETWORK_ERROR',
    'UNKNOWN_ERROR',
  ],
};

// Circuit breaker state
enum CircuitBreakerState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

// Circuit breaker configuration
export interface CircuitBreakerConfig {
  failureThreshold: number;
  recoveryTimeoutMs: number;
  monitoringPeriodMs: number;
}

// Default circuit breaker configuration
export const DEFAULT_CIRCUIT_BREAKER_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 5,
  recoveryTimeoutMs: 60000,
  monitoringPeriodMs: 10000,
};

// Circuit breaker implementation
export class CircuitBreaker {
  private state: CircuitBreakerState = CircuitBreakerState.CLOSED;
  private failureCount = 0;
  private lastFailureTime = 0;
  private nextAttemptTime = 0;

  constructor(
    private readonly config: CircuitBreakerConfig,
    private readonly logger: AILogger
  ) {}

  public async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === CircuitBreakerState.OPEN) {
      if (Date.now() < this.nextAttemptTime) {
        throw new Error('Circuit breaker is OPEN');
      }
      this.state = CircuitBreakerState.HALF_OPEN;
      this.logger.info('Circuit breaker transitioning to HALF_OPEN');
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;
    this.state = CircuitBreakerState.CLOSED;
    this.logger.debug('Circuit breaker reset to CLOSED');
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.config.failureThreshold) {
      this.state = CircuitBreakerState.OPEN;
      this.nextAttemptTime = Date.now() + this.config.recoveryTimeoutMs;
      this.logger.warn(`Circuit breaker opened after ${this.failureCount} failures`);
    }
  }

  public getState(): CircuitBreakerState {
    return this.state;
  }

  public getFailureCount(): number {
    return this.failureCount;
  }
}

// Retry utility with exponential backoff
export class RetryHandler {
  constructor(
    private readonly config: RetryConfig,
    private readonly logger: AILogger
  ) {}

  public async execute<T>(
    operation: () => Promise<T>,
    context: string = 'AI operation'
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        if (attempt > 0) {
          const delay = this.calculateDelay(attempt);
          this.logger.info(`Retrying ${context} (attempt ${attempt + 1}/${this.config.maxRetries + 1}) after ${delay}ms`);
          await this.sleep(delay);
        }

        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        if (!this.shouldRetry(error, attempt)) {
          this.logger.error(`${context} failed permanently`, { error: lastError.message, attempt });
          throw lastError;
        }

        this.logger.warn(`${context} failed, will retry`, { 
          error: lastError.message, 
          attempt: attempt + 1,
          maxRetries: this.config.maxRetries 
        });
      }
    }

    throw lastError!;
  }

  private shouldRetry(error: unknown, attempt: number): boolean {
    if (attempt >= this.config.maxRetries) {
      return false;
    }

    if (!isAIError(error)) {
      return false;
    }

    if (!isRetryableError(error)) {
      return false;
    }

    return this.config.retryableErrors.includes(error.code);
  }

  private calculateDelay(attempt: number): number {
    const delay = this.config.baseDelayMs * Math.pow(this.config.backoffMultiplier, attempt - 1);
    return Math.min(delay, this.config.maxDelayMs);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Error handler middleware
export class ErrorHandlingMiddleware implements AIMiddleware {
  public readonly name = 'error-handling';

  constructor(
    private readonly logger: AILogger,
    private readonly retryHandler: RetryHandler,
    private readonly circuitBreaker?: CircuitBreaker
  ) {}

  public async onError(error: AIError): Promise<void> {
    // Log the error with context
    this.logger.error(`AI operation failed: ${error.message}`, {
      provider: error.provider,
      code: error.code,
      statusCode: error.statusCode,
      retryable: error.retryable,
      stack: error.stack,
    });

    // Handle specific error types
    if (isRateLimitError(error)) {
      this.logger.warn(`Rate limit exceeded for provider ${error.provider}`, {
        retryAfter: error.retryAfter,
      });
    }

    if (isQuotaExceededError(error)) {
      this.logger.error(`Quota exceeded for provider ${error.provider}`);
    }

    // Update circuit breaker if configured
    if (this.circuitBreaker && !error.retryable) {
      // Circuit breaker failure is handled in the execute method
    }
  }
}

// Usage metrics collector middleware
export class MetricsCollectorMiddleware implements AIMiddleware {
  public readonly name = 'metrics-collector';
  private metrics: AIUsageMetrics[] = [];

  constructor(private readonly logger: AILogger) {}

  public async afterResponse(response: any): Promise<void> {
    // Metrics are typically created in the provider implementations
    // This middleware can collect and aggregate them
    this.logger.debug('AI operation completed successfully', {
      usage: response.usage,
      provider: response.providerMetadata?.provider,
    });
  }

  public async onError(error: AIError): Promise<void> {
    this.logger.debug('AI operation failed', {
      provider: error.provider,
      code: error.code,
    });
  }

  public getMetrics(): AIUsageMetrics[] {
    return [...this.metrics];
  }

  public clearMetrics(): void {
    this.metrics = [];
  }
}

// Main error handler factory
export class AIErrorHandler {
  private logger: AILogger;
  private retryHandler: RetryHandler;
  private circuitBreaker?: CircuitBreaker;

  constructor(
    logger?: AILogger,
    retryConfig?: Partial<RetryConfig>,
    circuitBreakerConfig?: CircuitBreakerConfig
  ) {
    const config = aiConfig.getConfig();
    const logLevel = this.getLogLevel(config.logLevel);
    
    this.logger = logger || new ConsoleAILogger(logLevel);
    this.retryHandler = new RetryHandler(
      { ...DEFAULT_RETRY_CONFIG, ...retryConfig },
      this.logger
    );

    if (circuitBreakerConfig) {
      this.circuitBreaker = new CircuitBreaker(circuitBreakerConfig, this.logger);
    }
  }

  private getLogLevel(level: string): LogLevel {
    switch (level.toLowerCase()) {
      case 'debug': return LogLevel.DEBUG;
      case 'info': return LogLevel.INFO;
      case 'warn': return LogLevel.WARN;
      case 'error': return LogLevel.ERROR;
      default: return LogLevel.INFO;
    }
  }

  public getErrorHandlingMiddleware(): ErrorHandlingMiddleware {
    return new ErrorHandlingMiddleware(this.logger, this.retryHandler, this.circuitBreaker);
  }

  public getMetricsCollectorMiddleware(): MetricsCollectorMiddleware {
    return new MetricsCollectorMiddleware(this.logger);
  }

  public async executeWithRetry<T>(
    operation: () => Promise<T>,
    context?: string
  ): Promise<T> {
    if (this.circuitBreaker) {
      return this.circuitBreaker.execute(() => 
        this.retryHandler.execute(operation, context)
      );
    }
    
    return this.retryHandler.execute(operation, context);
  }

  public getLogger(): AILogger {
    return this.logger;
  }

  public getCircuitBreakerState(): CircuitBreakerState | null {
    return this.circuitBreaker?.getState() || null;
  }
}

// Export singleton instance
export const aiErrorHandler = new AIErrorHandler();
