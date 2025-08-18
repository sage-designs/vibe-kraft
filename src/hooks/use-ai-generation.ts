/**
 * Custom hook for AI-powered component generation
 * Provides a clean interface for generating and managing AI-created components
 */

import { useState, useCallback, useRef } from 'react'
import { useAIStore } from '@/stores/ai-store'
import { useEditorStore } from '@/stores/editor-store'
import { ai } from '@/lib/ai'
import type { GeneratedCode } from '@/stores/ai-store'

export interface GenerationOptions {
  componentType?: string
  editorType?: string
  includeContext?: boolean
  temperature?: number
  maxTokens?: number
}

export interface GenerationResult {
  id: string
  code: string
  isValid: boolean
  errors: string[]
  warnings: string[]
  preview?: string
}

export interface UseAIGenerationReturn {
  // State
  isGenerating: boolean
  currentGeneration: GeneratedCode | null
  generationHistory: GeneratedCode[]
  error: string | null
  
  // Actions
  generateComponent: (prompt: string, options?: GenerationOptions) => Promise<GenerationResult>
  regenerateComponent: (id: string) => Promise<GenerationResult>
  validateGeneration: (id: string) => Promise<boolean>
  acceptGeneration: (id: string) => void
  rejectGeneration: (id: string) => void
  
  // Utilities
  getGeneration: (id: string) => GeneratedCode | undefined
  clearHistory: () => void
}

export function useAIGeneration(): UseAIGenerationReturn {
  const [error, setError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  
  // Store hooks
  const {
    generatedCode,
    currentGenerationId,
    status,
    generateCode,
    updateGeneratedCode,
    validateCode,
    acceptCode,
    rejectCode,
    addMessage,
    currentConversationId
  } = useAIStore()
  
  const {
    currentEditor,
    getSelectedComponents,
    addComponent
  } = useEditorStore()
  
  const generateComponent = useCallback(async (
    prompt: string, 
    options: GenerationOptions = {}
  ): Promise<GenerationResult> => {
    try {
      setError(null)
      
      // Cancel any ongoing generation
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      
      abortControllerRef.current = new AbortController()
      
      // Add user message to conversation
      addMessage(currentConversationId, {
        role: 'user',
        content: prompt
      })
      
      // Build context for AI generation
      const context = buildGenerationContext(options)
      
      // Generate the component code
      const generationId = await generateCode(prompt, options.componentType)
      
      // Build the full prompt with context
      const fullPrompt = buildPrompt(prompt, context, options)
      
      // Call AI service
      const response = await ai.generateText({
        messages: [
          {
            role: 'system',
            content: getSystemPrompt(options.editorType || currentEditor)
          },
          {
            role: 'user',
            content: fullPrompt
          }
        ],
        model: 'gpt-4',
        temperature: options.temperature || 0.7,
        maxOutputTokens: options.maxTokens || 4000
      })
      
      // Extract code from response
      const extractedCode = extractCodeFromResponse(response.text)
      
      // Update the generated code
      updateGeneratedCode(generationId, {
        code: extractedCode,
        status: 'success',
        metadata: {
          ...generatedCode.get(generationId)?.metadata!,
          tokens: response.usage?.totalTokens || 0,
          processingTime: Date.now() - Date.now() // This would be calculated properly
        }
      })
      
      // Add assistant message to conversation
      addMessage(currentConversationId, {
        role: 'assistant',
        content: `I've generated a ${options.componentType || 'component'} based on your request. Here's the code:\n\n\`\`\`tsx\n${extractedCode}\n\`\`\``,
        metadata: {
          tokens: response.usage?.totalTokens,
          model: 'gpt-4',
          processingTime: 0
        }
      })
      
      // Validate the generated code
      const isValid = await validateGeneration(generationId)
      
      return {
        id: generationId,
        code: extractedCode,
        isValid,
        errors: [],
        warnings: []
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Generation failed'
      setError(errorMessage)
      
      // Add error message to conversation
      addMessage(currentConversationId, {
        role: 'assistant',
        content: `I encountered an error while generating the component: ${errorMessage}`,
        metadata: {
          error: errorMessage
        }
      })
      
      throw new Error(errorMessage)
    }
  }, [
    currentConversationId,
    currentEditor,
    addMessage,
    generateCode,
    generatedCode,
    updateGeneratedCode
  ])
  
  const regenerateComponent = useCallback(async (id: string): Promise<GenerationResult> => {
    const generation = generatedCode.get(id)
    if (!generation) {
      throw new Error('Generation not found')
    }
    
    return generateComponent(generation.prompt, {
      componentType: generation.componentType
    })
  }, [generateComponent, generatedCode])
  
  const validateGeneration = useCallback(async (id: string): Promise<boolean> => {
    try {
      const result = await validateCode(id)
      return result
    } catch (err) {
      console.error('Validation failed:', err)
      return false
    }
  }, [validateCode])
  
  const acceptGeneration = useCallback((id: string) => {
    const generation = generatedCode.get(id)
    if (!generation) return
    
    // Add to editor as a component
    const componentId = addComponent({
      type: generation.componentType,
      name: `AI Generated ${generation.componentType}`,
      pixiObject: null,
      properties: {},
      position: { x: 100, y: 100 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      alpha: 1,
      visible: true,
      locked: false,
      children: []
    })
    
    // Mark as accepted in AI store
    acceptCode(id)
    
    // Update component metadata
    const editorStore = useEditorStore.getState()
    editorStore.updateComponent(componentId, {
      metadata: {
        ...editorStore.getComponent(componentId)?.metadata!,
        createdBy: 'ai',
        aiPrompt: generation.prompt
      }
    })
  }, [generatedCode, addComponent, acceptCode])
  
  const rejectGeneration = useCallback((id: string) => {
    rejectCode(id)
  }, [rejectCode])
  
  const getGeneration = useCallback((id: string) => {
    return generatedCode.get(id)
  }, [generatedCode])
  
  const clearHistory = useCallback(() => {
    // This would clear the generation history
    // Implementation depends on store structure
  }, [])
  
  // Helper functions
  const buildGenerationContext = useCallback((options: GenerationOptions) => {
    const context: any = {
      editorType: options.editorType || currentEditor,
      availableLibraries: [
        '@pixi/react',
        '@pixi/sound',
        '@pixi/layout',
        '@pixi/ui',
        'pixi-filters',
        '@esotericsoftware/spine-pixi-v8'
      ]
    }
    
    if (options.includeContext) {
      const selectedComponents = getSelectedComponents()
      context.selectedComponents = selectedComponents.map(comp => ({
        type: comp.type,
        properties: comp.properties
      }))
    }
    
    return context
  }, [currentEditor, getSelectedComponents])
  
  const buildPrompt = useCallback((
    userPrompt: string, 
    context: any, 
    options: GenerationOptions
  ) => {
    return `
Create a ${options.componentType || 'React component'} for the ${context.editorType} editor based on this request:

"${userPrompt}"

Context:
- Editor Type: ${context.editorType}
- Available Libraries: ${context.availableLibraries.join(', ')}
${context.selectedComponents ? `- Selected Components: ${JSON.stringify(context.selectedComponents, null, 2)}` : ''}

Requirements:
- Use TypeScript with proper type definitions
- Follow React functional component patterns
- Use appropriate PixiJS libraries for the functionality
- Include proper error handling
- Make the component reusable and configurable
- Add JSDoc comments for documentation

Generate only the component code without explanations.
    `.trim()
  }, [])
  
  const getSystemPrompt = useCallback((editorType: string) => {
    const basePrompt = `You are an expert React and PixiJS developer creating components for the vibe-kraft AI-powered interactive designer system.`
    
    const editorSpecificPrompts = {
      'visual-effects': 'Focus on creating components that use PixiJS filters and visual effects. Use pixi-filters library for advanced effects.',
      'sound': 'Focus on creating components that integrate with @pixi/sound for audio functionality and real-time audio processing.',
      'layout': 'Focus on creating components that use @pixi/layout for responsive layouts and CSS Flexbox-style positioning.',
      'ui-components': 'Focus on creating interactive UI components using @pixi/ui library with proper event handling.',
      'animation': 'Focus on creating animated components using Spine skeletal animation system or PixiJS animation features.',
      'game': 'Focus on creating game-related components with physics, collision detection, and game loop integration.'
    }
    
    return `${basePrompt}\n\n${editorSpecificPrompts[editorType as keyof typeof editorSpecificPrompts] || editorSpecificPrompts['visual-effects']}`
  }, [])
  
  const extractCodeFromResponse = useCallback((response: string): string => {
    // Extract code from markdown code blocks
    const codeBlockRegex = /```(?:tsx?|jsx?|typescript|javascript)?\n([\s\S]*?)\n```/g
    const matches = response.match(codeBlockRegex)
    
    if (matches && matches.length > 0) {
      // Get the first code block and remove the markdown syntax
      return matches[0].replace(/```(?:tsx?|jsx?|typescript|javascript)?\n/, '').replace(/\n```$/, '')
    }
    
    // If no code blocks found, return the response as-is
    return response
  }, [])
  
  return {
    isGenerating: status.isGenerating,
    currentGeneration: currentGenerationId ? generatedCode.get(currentGenerationId) || null : null,
    generationHistory: Array.from(generatedCode.values()),
    error,
    
    generateComponent,
    regenerateComponent,
    validateGeneration,
    acceptGeneration,
    rejectGeneration,
    
    getGeneration,
    clearHistory
  }
}

// Hook for managing AI suggestions
export function useAISuggestions() {
  const {
    suggestions,
    addSuggestion,
    dismissSuggestion,
    applySuggestion,
    clearSuggestions,
    refreshSuggestions
  } = useAIStore()
  
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  const refresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      await refreshSuggestions()
    } finally {
      setIsRefreshing(false)
    }
  }, [refreshSuggestions])
  
  return {
    suggestions,
    isRefreshing,
    addSuggestion,
    dismissSuggestion,
    applySuggestion,
    clearSuggestions,
    refresh
  }
}

// Hook for AI chat functionality
export function useAIChat() {
  const {
    getCurrentConversation,
    addMessage,
    currentConversationId,
    isTyping,
    setTyping
  } = useAIStore()
  
  const [isProcessing, setIsProcessing] = useState(false)
  
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return
    
    // Add user message
    addMessage(currentConversationId, {
      role: 'user',
      content: content.trim()
    })
    
    setIsProcessing(true)
    setTyping(true)
    
    try {
      // This would integrate with the AI service for chat responses
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate processing
      
      // Add AI response
      addMessage(currentConversationId, {
        role: 'assistant',
        content: 'I understand your request. Let me help you create that component.',
        metadata: {
          tokens: 50,
          model: 'gpt-4',
          processingTime: 1000
        }
      })
    } catch (error) {
      addMessage(currentConversationId, {
        role: 'assistant',
        content: 'I encountered an error processing your request. Please try again.',
        metadata: {
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      })
    } finally {
      setIsProcessing(false)
      setTyping(false)
    }
  }, [currentConversationId, addMessage, setTyping])
  
  return {
    messages: getCurrentConversation(),
    isProcessing,
    isTyping,
    sendMessage
  }
}
