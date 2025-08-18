/**
 * AI SDK v5 Configuration Module
 * Centralized configuration management for AI providers, API keys, and model settings
 */

import { z } from 'zod';

// Environment variable validation schema
const envSchema = z.object({
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
  MISTRAL_API_KEY: z.string().optional(),
  AI_DEFAULT_PROVIDER: z.enum(['google', 'mistral']).default('google'),
  AI_LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  AI_ENABLE_CACHING: z.boolean().default(true),
  AI_MAX_RETRIES: z.number().min(0).max(10).default(3),
  AI_TIMEOUT_MS: z.number().min(1000).max(300000).default(30000),
});

// Provider-specific configuration schemas
const googleConfigSchema = z.object({
  apiKey: z.string(),
  baseURL: z.string().url().optional(),
  defaultModel: z.string().default('gemini-2.5-flash'),
  enableSearchGrounding: z.boolean().default(false),
  enableCodeExecution: z.boolean().default(false),
  safetySettings: z.array(z.object({
    category: z.string(),
    threshold: z.string(),
  })).optional(),
  maxOutputTokens: z.number().min(1).max(8192).default(2048),
});

const mistralConfigSchema = z.object({
  apiKey: z.string(),
  baseURL: z.string().url().optional(),
  defaultModel: z.string().default('mistral-large-latest'),
  enableSafePrompt: z.boolean().default(false),
  maxOutputTokens: z.number().min(1).max(32768).default(4096),
});

// Main configuration schema
const aiConfigSchema = z.object({
  defaultProvider: z.enum(['google', 'mistral']),
  logLevel: z.enum(['debug', 'info', 'warn', 'error']),
  enableCaching: z.boolean(),
  maxRetries: z.number(),
  timeoutMs: z.number(),
  providers: z.object({
    google: googleConfigSchema.optional(),
    mistral: mistralConfigSchema.optional(),
  }),
});

// Type definitions
export type AIConfig = z.infer<typeof aiConfigSchema>;
export type GoogleConfig = z.infer<typeof googleConfigSchema>;
export type MistralConfig = z.infer<typeof mistralConfigSchema>;

export type AIProvider = 'google' | 'mistral';

export interface ModelConfig {
  provider: AIProvider;
  model: string;
  maxOutputTokens?: number;
  temperature?: number;
  topP?: number;
  topK?: number;
}

export interface EmbeddingConfig {
  provider: AIProvider;
  model: string;
  dimensions?: number;
}

// Configuration class
class AIConfigManager {
  private config: AIConfig | null = null;
  private initialized = false;

  /**
   * Initialize the configuration from environment variables
   */
  public initialize(): AIConfig {
    if (this.initialized && this.config) {
      return this.config;
    }

    try {
      // Parse environment variables
      const env = envSchema.parse({
        GOOGLE_GENERATIVE_AI_API_KEY: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
        MISTRAL_API_KEY: process.env.MISTRAL_API_KEY,
        AI_DEFAULT_PROVIDER: process.env.AI_DEFAULT_PROVIDER,
        AI_LOG_LEVEL: process.env.AI_LOG_LEVEL,
        AI_ENABLE_CACHING: process.env.AI_ENABLE_CACHING === 'true',
        AI_MAX_RETRIES: process.env.AI_MAX_RETRIES ? parseInt(process.env.AI_MAX_RETRIES, 10) : undefined,
        AI_TIMEOUT_MS: process.env.AI_TIMEOUT_MS ? parseInt(process.env.AI_TIMEOUT_MS, 10) : undefined,
      });

      // Build provider configurations
      const providers: AIConfig['providers'] = {};

      if (env.GOOGLE_GENERATIVE_AI_API_KEY) {
        providers.google = {
          apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
          defaultModel: process.env.GOOGLE_DEFAULT_MODEL || 'gemini-2.5-flash',
          enableSearchGrounding: process.env.GOOGLE_ENABLE_SEARCH_GROUNDING === 'true',
          enableCodeExecution: process.env.GOOGLE_ENABLE_CODE_EXECUTION === 'true',
          maxOutputTokens: process.env.GOOGLE_MAX_OUTPUT_TOKENS 
            ? parseInt(process.env.GOOGLE_MAX_OUTPUT_TOKENS, 10) 
            : 2048,
        };
      }

      if (env.MISTRAL_API_KEY) {
        providers.mistral = {
          apiKey: env.MISTRAL_API_KEY,
          defaultModel: process.env.MISTRAL_DEFAULT_MODEL || 'mistral-large-latest',
          enableSafePrompt: process.env.MISTRAL_ENABLE_SAFE_PROMPT === 'true',
          maxOutputTokens: process.env.MISTRAL_MAX_OUTPUT_TOKENS 
            ? parseInt(process.env.MISTRAL_MAX_OUTPUT_TOKENS, 10) 
            : 4096,
        };
      }

      // Create and validate configuration
      this.config = aiConfigSchema.parse({
        defaultProvider: env.AI_DEFAULT_PROVIDER,
        logLevel: env.AI_LOG_LEVEL,
        enableCaching: env.AI_ENABLE_CACHING,
        maxRetries: env.AI_MAX_RETRIES,
        timeoutMs: env.AI_TIMEOUT_MS,
        providers,
      });

      this.initialized = true;
      return this.config;
    } catch (error) {
      throw new Error(`Failed to initialize AI configuration: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get the current configuration
   */
  public getConfig(): AIConfig {
    if (!this.initialized || !this.config) {
      return this.initialize();
    }
    return this.config;
  }

  /**
   * Get configuration for a specific provider
   */
  public getProviderConfig(provider: AIProvider): GoogleConfig | MistralConfig {
    const config = this.getConfig();
    const providerConfig = config.providers[provider];
    
    if (!providerConfig) {
      throw new Error(`Provider '${provider}' is not configured. Please set the required environment variables.`);
    }
    
    return providerConfig;
  }

  /**
   * Check if a provider is available
   */
  public isProviderAvailable(provider: AIProvider): boolean {
    try {
      const config = this.getConfig();
      return !!config.providers[provider];
    } catch {
      return false;
    }
  }

  /**
   * Get available providers
   */
  public getAvailableProviders(): AIProvider[] {
    const config = this.getConfig();
    return Object.keys(config.providers).filter(
      provider => config.providers[provider as AIProvider]
    ) as AIProvider[];
  }

  /**
   * Get default model configuration for a provider
   */
  public getDefaultModelConfig(provider: AIProvider): ModelConfig {
    const providerConfig = this.getProviderConfig(provider);
    
    return {
      provider,
      model: providerConfig.defaultModel,
      maxOutputTokens: providerConfig.maxOutputTokens,
    };
  }

  /**
   * Validate configuration without throwing
   */
  public validateConfig(): { valid: boolean; errors: string[] } {
    try {
      this.initialize();
      return { valid: true, errors: [] };
    } catch (error) {
      return {
        valid: false,
        errors: [error instanceof Error ? error.message : 'Unknown validation error'],
      };
    }
  }
}

// Export singleton instance
export const aiConfig = new AIConfigManager();

// Utility functions
export function getDefaultProvider(): AIProvider {
  return aiConfig.getConfig().defaultProvider;
}

export function createModelConfig(
  provider: AIProvider,
  model?: string,
  options?: Partial<ModelConfig>
): ModelConfig {
  const defaultConfig = aiConfig.getDefaultModelConfig(provider);
  
  return {
    ...defaultConfig,
    model: model || defaultConfig.model,
    ...options,
  };
}

export function createEmbeddingConfig(
  provider: AIProvider,
  model?: string,
  dimensions?: number
): EmbeddingConfig {
  const defaultModels = {
    google: 'gemini-embedding-001',
    mistral: 'mistral-embed',
  };

  return {
    provider,
    model: model || defaultModels[provider],
    dimensions,
  };
}
