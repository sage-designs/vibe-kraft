/**
 * AI Store - Global state management for AI-powered features
 * Manages chat history, generated code, suggestions, and AI service configuration
 */

import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

// Message types for AI chat
export type MessageRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  timestamp: Date
  metadata?: {
    tokens?: number
    model?: string
    processingTime?: number
    error?: string
  }
}

// Generated code representation
export interface GeneratedCode {
  id: string
  prompt: string
  code: string
  language: 'typescript' | 'javascript' | 'jsx' | 'tsx'
  componentType: string
  status: 'generating' | 'success' | 'error' | 'validating'
  error?: string
  validation?: {
    isValid: boolean
    errors: string[]
    warnings: string[]
  }
  preview?: {
    available: boolean
    error?: string
  }
  metadata: {
    createdAt: Date
    model: string
    tokens: number
    processingTime: number
  }
}

// AI suggestion types
export interface AISuggestion {
  id: string
  type: 'improvement' | 'optimization' | 'feature' | 'fix'
  title: string
  description: string
  code?: string
  priority: 'low' | 'medium' | 'high'
  category: string
  targetComponentId?: string
  metadata: {
    createdAt: Date
    confidence: number
    model: string
  }
}

// AI provider configuration
export interface AIProviderConfig {
  provider: 'openai' | 'anthropic' | 'mistral' | 'local'
  model: string
  apiKey?: string
  baseUrl?: string
  maxTokens: number
  temperature: number
  topP?: number
  enabled: boolean
}

// AI service status
export interface AIServiceStatus {
  isConnected: boolean
  isGenerating: boolean
  currentProvider: string
  lastError?: string
  requestCount: number
  tokenUsage: {
    total: number
    today: number
    thisMonth: number
  }
  rateLimits: {
    requestsPerMinute: number
    tokensPerMinute: number
    remaining: number
  }
}

// AI store state interface
export interface AIState {
  // Chat management
  conversations: Map<string, ChatMessage[]>
  currentConversationId: string
  isTyping: boolean
  
  // Code generation
  generatedCode: Map<string, GeneratedCode>
  currentGenerationId: string | null
  generationQueue: string[]
  
  // Suggestions
  suggestions: AISuggestion[]
  dismissedSuggestions: Set<string>
  
  // Configuration
  providers: Map<string, AIProviderConfig>
  activeProvider: string
  
  // Service status
  status: AIServiceStatus
  
  // UI state
  chatPanelOpen: boolean
  suggestionsVisible: boolean
  codePreviewOpen: boolean
  
  // Settings
  autoSuggestions: boolean
  realTimeValidation: boolean
  showTokenUsage: boolean
}

// AI store actions interface
export interface AIActions {
  // Chat management
  createConversation: () => string
  switchConversation: (id: string) => void
  addMessage: (conversationId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => string
  updateMessage: (conversationId: string, messageId: string, updates: Partial<ChatMessage>) => void
  clearConversation: (conversationId: string) => void
  deleteConversation: (conversationId: string) => void
  setTyping: (isTyping: boolean) => void
  
  // Code generation
  generateCode: (prompt: string, componentType?: string) => Promise<string>
  updateGeneratedCode: (id: string, updates: Partial<GeneratedCode>) => void
  validateCode: (id: string) => Promise<boolean>
  acceptCode: (id: string) => void
  rejectCode: (id: string) => void
  regenerateCode: (id: string) => Promise<void>
  
  // Suggestions
  addSuggestion: (suggestion: Omit<AISuggestion, 'id' | 'metadata'>) => string
  dismissSuggestion: (id: string) => void
  applySuggestion: (id: string) => Promise<void>
  clearSuggestions: () => void
  refreshSuggestions: () => Promise<void>
  
  // Provider management
  addProvider: (config: AIProviderConfig) => void
  updateProvider: (provider: string, updates: Partial<AIProviderConfig>) => void
  setActiveProvider: (provider: string) => void
  testProvider: (provider: string) => Promise<boolean>
  
  // Service status
  updateStatus: (updates: Partial<AIServiceStatus>) => void
  incrementTokenUsage: (tokens: number) => void
  resetDailyUsage: () => void
  
  // UI controls
  toggleChatPanel: () => void
  toggleSuggestions: () => void
  toggleCodePreview: () => void
  
  // Settings
  updateSettings: (settings: Partial<Pick<AIState, 'autoSuggestions' | 'realTimeValidation' | 'showTokenUsage'>>) => void
  
  // Utility functions
  getCurrentConversation: () => ChatMessage[]
  getGeneratedCode: (id: string) => GeneratedCode | undefined
  getSuggestionsByComponent: (componentId: string) => AISuggestion[]
  getActiveProvider: () => AIProviderConfig | undefined
}

// Combined store type
export type AIStore = AIState & AIActions

// Default provider configurations
const defaultProviders: Map<string, AIProviderConfig> = new Map([
  ['openai', {
    provider: 'openai',
    model: 'gpt-4',
    maxTokens: 4000,
    temperature: 0.7,
    enabled: true
  }],
  ['anthropic', {
    provider: 'anthropic',
    model: 'claude-3-sonnet-20240229',
    maxTokens: 4000,
    temperature: 0.7,
    enabled: false
  }],
  ['mistral', {
    provider: 'mistral',
    model: 'mistral-large-latest',
    maxTokens: 4000,
    temperature: 0.7,
    enabled: false
  }]
])

// Default state values
const defaultState: AIState = {
  conversations: new Map(),
  currentConversationId: '',
  isTyping: false,
  
  generatedCode: new Map(),
  currentGenerationId: null,
  generationQueue: [],
  
  suggestions: [],
  dismissedSuggestions: new Set(),
  
  providers: defaultProviders,
  activeProvider: 'openai',
  
  status: {
    isConnected: false,
    isGenerating: false,
    currentProvider: 'openai',
    requestCount: 0,
    tokenUsage: {
      total: 0,
      today: 0,
      thisMonth: 0
    },
    rateLimits: {
      requestsPerMinute: 60,
      tokensPerMinute: 10000,
      remaining: 60
    }
  },
  
  chatPanelOpen: false,
  suggestionsVisible: true,
  codePreviewOpen: false,
  
  autoSuggestions: true,
  realTimeValidation: true,
  showTokenUsage: true
}

// Create the AI store
export const useAIStore = create<AIStore>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        ...defaultState,
        
        // Initialize with default conversation
        conversations: new Map([['default', []]]),
        currentConversationId: 'default',
        
        // Chat management
        createConversation: () => {
          const id = `conversation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          set((state) => {
            state.conversations.set(id, [])
          })
          return id
        },
        
        switchConversation: (id) => set((state) => {
          if (state.conversations.has(id)) {
            state.currentConversationId = id
          }
        }),
        
        addMessage: (conversationId, message) => {
          const id = `message_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          const newMessage: ChatMessage = {
            ...message,
            id,
            timestamp: new Date()
          }
          
          set((state) => {
            const conversation = state.conversations.get(conversationId)
            if (conversation) {
              conversation.push(newMessage)
            }
          })
          
          return id
        },
        
        updateMessage: (conversationId, messageId, updates) => set((state) => {
          const conversation = state.conversations.get(conversationId)
          if (conversation) {
            const messageIndex = conversation.findIndex(m => m.id === messageId)
            if (messageIndex !== -1) {
              Object.assign(conversation[messageIndex], updates)
            }
          }
        }),
        
        clearConversation: (conversationId) => set((state) => {
          const conversation = state.conversations.get(conversationId)
          if (conversation) {
            conversation.length = 0
          }
        }),
        
        deleteConversation: (conversationId) => set((state) => {
          state.conversations.delete(conversationId)
          if (state.currentConversationId === conversationId) {
            const firstConversation = state.conversations.keys().next().value
            state.currentConversationId = firstConversation || ''
          }
        }),
        
        setTyping: (isTyping) => set((state) => {
          state.isTyping = isTyping
        }),
        
        // Code generation
        generateCode: async (prompt, componentType = 'component') => {
          const id = `code_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          
          const generatedCode: GeneratedCode = {
            id,
            prompt,
            code: '',
            language: 'tsx',
            componentType,
            status: 'generating',
            metadata: {
              createdAt: new Date(),
              model: get().activeProvider,
              tokens: 0,
              processingTime: 0
            }
          }
          
          set((state) => {
            state.generatedCode.set(id, generatedCode)
            state.currentGenerationId = id
            state.generationQueue.push(id)
            state.status.isGenerating = true
          })
          
          return id
        },
        
        updateGeneratedCode: (id, updates) => set((state) => {
          const code = state.generatedCode.get(id)
          if (code) {
            Object.assign(code, updates)
          }
        }),
        
        validateCode: async (id) => {
          // This would integrate with the actual validation service
          const code = get().generatedCode.get(id)
          if (!code) return false
          
          set((state) => {
            const codeObj = state.generatedCode.get(id)
            if (codeObj) {
              codeObj.status = 'validating'
            }
          })
          
          // Simulate validation
          await new Promise(resolve => setTimeout(resolve, 1000))
          
          set((state) => {
            const codeObj = state.generatedCode.get(id)
            if (codeObj) {
              codeObj.status = 'success'
              codeObj.validation = {
                isValid: true,
                errors: [],
                warnings: []
              }
            }
          })
          
          return true
        },
        
        acceptCode: (id) => set((state) => {
          const code = state.generatedCode.get(id)
          if (code) {
            // Mark as accepted and potentially move to components
            code.status = 'success'
          }
        }),
        
        rejectCode: (id) => set((state) => {
          state.generatedCode.delete(id)
          state.generationQueue = state.generationQueue.filter(qid => qid !== id)
          if (state.currentGenerationId === id) {
            state.currentGenerationId = null
          }
        }),
        
        regenerateCode: async (id) => {
          const code = get().generatedCode.get(id)
          if (code) {
            await get().generateCode(code.prompt, code.componentType)
          }
        },
        
        // Suggestions
        addSuggestion: (suggestion) => {
          const id = `suggestion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          const newSuggestion: AISuggestion = {
            ...suggestion,
            id,
            metadata: {
              createdAt: new Date(),
              confidence: 0.8,
              model: get().activeProvider
            }
          }
          
          set((state) => {
            state.suggestions.push(newSuggestion)
          })
          
          return id
        },
        
        dismissSuggestion: (id) => set((state) => {
          state.dismissedSuggestions.add(id)
          state.suggestions = state.suggestions.filter(s => s.id !== id)
        }),
        
        applySuggestion: async (id) => {
          const suggestion = get().suggestions.find(s => s.id === id)
          if (suggestion && suggestion.code) {
            // Apply the suggestion code
            await get().generateCode(suggestion.description, suggestion.category)
          }
        },
        
        clearSuggestions: () => set((state) => {
          state.suggestions = []
          state.dismissedSuggestions.clear()
        }),
        
        refreshSuggestions: async () => {
          // This would analyze current components and generate new suggestions
          set((state) => {
            state.suggestions = []
          })
        },
        
        // Provider management
        addProvider: (config) => set((state) => {
          state.providers.set(config.provider, config)
        }),
        
        updateProvider: (provider, updates) => set((state) => {
          const config = state.providers.get(provider)
          if (config) {
            Object.assign(config, updates)
          }
        }),
        
        setActiveProvider: (provider) => set((state) => {
          if (state.providers.has(provider)) {
            state.activeProvider = provider
            state.status.currentProvider = provider
          }
        }),
        
        testProvider: async (provider) => {
          const config = get().providers.get(provider)
          if (!config) return false
          
          // This would test the actual provider connection
          return true
        },
        
        // Service status
        updateStatus: (updates) => set((state) => {
          Object.assign(state.status, updates)
        }),
        
        incrementTokenUsage: (tokens) => set((state) => {
          state.status.tokenUsage.total += tokens
          state.status.tokenUsage.today += tokens
          state.status.tokenUsage.thisMonth += tokens
        }),
        
        resetDailyUsage: () => set((state) => {
          state.status.tokenUsage.today = 0
        }),
        
        // UI controls
        toggleChatPanel: () => set((state) => {
          state.chatPanelOpen = !state.chatPanelOpen
        }),
        
        toggleSuggestions: () => set((state) => {
          state.suggestionsVisible = !state.suggestionsVisible
        }),
        
        toggleCodePreview: () => set((state) => {
          state.codePreviewOpen = !state.codePreviewOpen
        }),
        
        // Settings
        updateSettings: (settings) => set((state) => {
          Object.assign(state, settings)
        }),
        
        // Utility functions
        getCurrentConversation: () => {
          const state = get()
          return state.conversations.get(state.currentConversationId) || []
        },
        
        getGeneratedCode: (id) => {
          return get().generatedCode.get(id)
        },
        
        getSuggestionsByComponent: (componentId) => {
          return get().suggestions.filter(s => s.targetComponentId === componentId)
        },
        
        getActiveProvider: () => {
          const state = get()
          return state.providers.get(state.activeProvider)
        }
      })),
      {
        name: 'ai-store',
        version: 1
      }
    )
  )
)

// Selectors for common use cases
export const useChatPanel = () => useAIStore(state => ({
  isOpen: state.chatPanelOpen,
  toggle: state.toggleChatPanel
}))

export const useCurrentConversation = () => useAIStore(state => state.getCurrentConversation())
export const useIsGenerating = () => useAIStore(state => state.status.isGenerating)
export const useAISuggestions = () => useAIStore(state => state.suggestions)
export const useActiveProvider = () => useAIStore(state => state.getActiveProvider())
export const useTokenUsage = () => useAIStore(state => state.status.tokenUsage)
