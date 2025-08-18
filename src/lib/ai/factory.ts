/**
 * AI Provider Factory
 * Factory implementation for creating and managing AI provider instances
 */

import type { AIProvider } from './types';
import type { BaseAIProvider, AIProviderFactory } from './provider-abstraction';
import { GoogleAIProvider } from './providers/google';
import { MistralAIProvider } from './providers/mistral';
import { aiConfig } from './config';

/**
 * Concrete implementation of the AI Provider Factory
 */
export class ConcreteAIProviderFactory implements AIProviderFactory {
  private static instance: ConcreteAIProviderFactory;
  private readonly supportedProviders: Set<AIProvider> = new Set(['google', 'mistral']);

  /**
   * Get singleton instance of the factory
   */
  public static getInstance(): ConcreteAIProviderFactory {
    if (!ConcreteAIProviderFactory.instance) {
      ConcreteAIProviderFactory.instance = new ConcreteAIProviderFactory();
    }
    return ConcreteAIProviderFactory.instance;
  }

  /**
   * Create a provider instance for the specified provider
   */
  public createProvider(provider: AIProvider): BaseAIProvider {
    if (!this.isProviderSupported(provider)) {
      throw new Error(`Provider '${provider}' is not supported`);
    }

    if (!aiConfig.isProviderAvailable(provider)) {
      throw new Error(`Provider '${provider}' is not configured. Please set the required environment variables.`);
    }

    switch (provider) {
      case 'google':
        return new GoogleAIProvider();
      case 'mistral':
        return new MistralAIProvider();
      default:
        throw new Error(`Provider '${provider}' is not implemented`);
    }
  }

  /**
   * Get list of supported providers
   */
  public getSupportedProviders(): AIProvider[] {
    return Array.from(this.supportedProviders);
  }

  /**
   * Check if a provider is supported by this factory
   */
  public isProviderSupported(provider: AIProvider): boolean {
    return this.supportedProviders.has(provider);
  }

  /**
   * Register a new provider type (for extensibility)
   */
  public registerProvider(provider: AIProvider): void {
    this.supportedProviders.add(provider);
  }

  /**
   * Unregister a provider type
   */
  public unregisterProvider(provider: AIProvider): void {
    this.supportedProviders.delete(provider);
  }

  /**
   * Get available providers (supported and configured)
   */
  public getAvailableProviders(): AIProvider[] {
    return this.getSupportedProviders().filter(provider => 
      aiConfig.isProviderAvailable(provider)
    );
  }

  /**
   * Validate that all required providers are available
   */
  public validateProviders(requiredProviders: AIProvider[]): { valid: boolean; missing: AIProvider[] } {
    const missing = requiredProviders.filter(provider => 
      !this.isProviderSupported(provider) || !aiConfig.isProviderAvailable(provider)
    );

    return {
      valid: missing.length === 0,
      missing,
    };
  }

  /**
   * Get provider capabilities and model information
   */
  public getProviderInfo(provider: AIProvider): {
    supported: boolean;
    configured: boolean;
    defaultModel: string;
    capabilities: string[];
  } {
    const supported = this.isProviderSupported(provider);
    const configured = aiConfig.isProviderAvailable(provider);
    
    let defaultModel = '';
    let capabilities: string[] = [];

    if (configured) {
      try {
        const config = aiConfig.getProviderConfig(provider);
        defaultModel = config.defaultModel;
        
        // Define capabilities based on provider
        switch (provider) {
          case 'google':
            capabilities = [
              'text-generation',
              'object-generation', 
              'text-embedding',
              'multimodal',
              'search-grounding',
              'code-execution',
              'reasoning',
              'streaming'
            ];
            break;
          case 'mistral':
            capabilities = [
              'text-generation',
              'object-generation',
              'text-embedding',
              'multimodal',
              'reasoning',
              'streaming',
              'document-processing'
            ];
            break;
        }
      } catch {
        // Provider not configured properly
      }
    }

    return {
      supported,
      configured,
      defaultModel,
      capabilities,
    };
  }

  /**
   * Get recommended provider for a specific use case
   */
  public getRecommendedProvider(useCase: 'text' | 'object' | 'embedding' | 'multimodal' | 'reasoning'): AIProvider | null {
    const availableProviders = this.getAvailableProviders();
    
    if (availableProviders.length === 0) {
      return null;
    }

    // Provider recommendations based on use case
    switch (useCase) {
      case 'text':
      case 'object':
        // Both providers are excellent for text generation
        return availableProviders.includes('google') ? 'google' : availableProviders[0];
      
      case 'embedding':
        // Both providers support embeddings
        return availableProviders.includes('google') ? 'google' : availableProviders[0];
      
      case 'multimodal':
        // Both providers support multimodal
        return availableProviders.includes('google') ? 'google' : availableProviders[0];
      
      case 'reasoning':
        // Mistral has specialized reasoning models
        return availableProviders.includes('mistral') ? 'mistral' : availableProviders[0];
      
      default:
        return availableProviders[0];
    }
  }

  /**
   * Create multiple providers for load balancing or fallback
   */
  public createProviderPool(providers: AIProvider[]): Map<AIProvider, BaseAIProvider> {
    const pool = new Map<AIProvider, BaseAIProvider>();
    
    for (const provider of providers) {
      try {
        const instance = this.createProvider(provider);
        pool.set(provider, instance);
      } catch (error) {
        console.warn(`Failed to create provider '${provider}':`, error);
      }
    }
    
    return pool;
  }

  /**
   * Health check for all available providers
   */
  public async healthCheck(): Promise<Map<AIProvider, boolean>> {
    const results = new Map<AIProvider, boolean>();
    const availableProviders = this.getAvailableProviders();
    
    for (const provider of availableProviders) {
      try {
        const instance = this.createProvider(provider);
        // Simple health check - try to create the provider
        results.set(provider, true);
      } catch (error) {
        results.set(provider, false);
      }
    }
    
    return results;
  }
}

// Export singleton instance
export const aiProviderFactory = ConcreteAIProviderFactory.getInstance();

// Convenience functions
export function createAIProvider(provider: AIProvider): BaseAIProvider {
  return aiProviderFactory.createProvider(provider);
}

export function getSupportedProviders(): AIProvider[] {
  return aiProviderFactory.getSupportedProviders();
}

export function getAvailableProviders(): AIProvider[] {
  return aiProviderFactory.getAvailableProviders();
}

export function getRecommendedProvider(useCase: 'text' | 'object' | 'embedding' | 'multimodal' | 'reasoning'): AIProvider | null {
  return aiProviderFactory.getRecommendedProvider(useCase);
}

export function validateProviders(requiredProviders: AIProvider[]): { valid: boolean; missing: AIProvider[] } {
  return aiProviderFactory.validateProviders(requiredProviders);
}

export function getProviderInfo(provider: AIProvider) {
  return aiProviderFactory.getProviderInfo(provider);
}
