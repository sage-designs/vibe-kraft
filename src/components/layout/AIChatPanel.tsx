/**
 * AI Chat Panel Component
 * Provides AI-powered assistance and component generation
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { useAIStore } from '@/stores/ai-store'
import { useAIGeneration, useAIChat } from '@/hooks/use-ai-generation'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

// Icons
import { 
  Send, 
  Sparkles, 
  User, 
  Bot, 
  Code, 
  Wand2, 
  Lightbulb,
  Copy,
  Check,
  X,
  RefreshCw
} from 'lucide-react'

export function AIChatPanel() {
  const [inputValue, setInputValue] = useState('')
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  // Hooks
  const { messages, isProcessing, sendMessage } = useAIChat()
  const { 
    isGenerating, 
    currentGeneration, 
    generateComponent, 
    acceptGeneration, 
    rejectGeneration 
  } = useAIGeneration()
  
  const suggestions = useAIStore(state => state.suggestions)
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])
  
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isProcessing) return
    
    const message = inputValue.trim()
    setInputValue('')
    
    // Check if this looks like a component generation request
    const isGenerationRequest = message.toLowerCase().includes('create') || 
                               message.toLowerCase().includes('generate') ||
                               message.toLowerCase().includes('make')
    
    if (isGenerationRequest) {
      try {
        await generateComponent(message)
      } catch (error) {
        console.error('Generation failed:', error)
      }
    } else {
      await sendMessage(message)
    }
  }
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }
  
  const handleCopyCode = async (code: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedMessageId(messageId)
      setTimeout(() => setCopiedMessageId(null), 2000)
    } catch (error) {
      console.error('Failed to copy code:', error)
    }
  }
  
  const formatMessage = (content: string) => {
    // Simple code block detection and formatting
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)\n```/g
    const parts = []
    let lastIndex = 0
    let match
    
    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.slice(lastIndex, match.index)
        })
      }
      
      // Add code block
      parts.push({
        type: 'code',
        language: match[1] || 'text',
        content: match[2]
      })
      
      lastIndex = match.index + match[0].length
    }
    
    // Add remaining text
    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.slice(lastIndex)
      })
    }
    
    return parts.length > 0 ? parts : [{ type: 'text', content }]
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* Chat Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
              </div>
              <h3 className="font-semibold mb-2">AI Assistant Ready</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Ask me to create components, explain code, or help with your project.
              </p>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInputValue('Create a glowing button component')}
                  className="w-full justify-start"
                >
                  <Wand2 className="h-4 w-4 mr-2" />
                  Create a glowing button component
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInputValue('Add particle effects to my scene')}
                  className="w-full justify-start"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Add particle effects to my scene
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInputValue('How do I optimize performance?')}
                  className="w-full justify-start"
                >
                  <Lightbulb className="h-4 w-4 mr-2" />
                  How do I optimize performance?
                </Button>
              </div>
            </div>
          )}
          
          {messages.map((message) => {
            const isUser = message.role === 'user'
            const messageParts = formatMessage(message.content)
            
            return (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  isUser ? 'justify-end' : 'justify-start'
                )}
              >
                {!isUser && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="h-4 w-4 text-primary" />
                    </div>
                  </div>
                )}
                
                <div className={cn(
                  'max-w-[80%] space-y-2',
                  isUser && 'order-first'
                )}>
                  <div className={cn(
                    'rounded-lg px-3 py-2',
                    isUser 
                      ? 'bg-primary text-primary-foreground ml-auto' 
                      : 'bg-muted'
                  )}>
                    {messageParts.map((part, index) => (
                      <div key={index}>
                        {part.type === 'text' ? (
                          <p className="text-sm whitespace-pre-wrap">{part.content}</p>
                        ) : (
                          <div className="mt-2">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="secondary" className="text-xs">
                                {part.language}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCopyCode(part.content, message.id)}
                                className="h-6 w-6 p-0"
                              >
                                {copiedMessageId === message.id ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                            <pre className="text-xs bg-background/50 rounded p-2 overflow-x-auto">
                              <code>{part.content}</code>
                            </pre>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {message.metadata?.error && (
                    <div className="text-xs text-destructive">
                      Error: {message.metadata.error}
                    </div>
                  )}
                  
                  {message.metadata?.tokens && (
                    <div className="text-xs text-muted-foreground">
                      {message.metadata.tokens} tokens • {message.metadata.processingTime}ms
                    </div>
                  )}
                </div>
                
                {isUser && (
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          
          {/* Current Generation Display */}
          {currentGeneration && (
            <Card className="border-primary/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center space-x-2">
                  <Code className="h-4 w-4" />
                  <span>Generated Component</span>
                  {isGenerating && (
                    <div className="w-4 h-4 border border-primary border-t-transparent rounded-full animate-spin" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-xs text-muted-foreground">
                  {currentGeneration.prompt}
                </div>
                
                {currentGeneration.code && (
                  <div>
                    <pre className="text-xs bg-muted rounded p-2 overflow-x-auto max-h-32">
                      <code>{currentGeneration.code}</code>
                    </pre>
                  </div>
                )}
                
                {currentGeneration.status === 'success' && (
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => acceptGeneration(currentGeneration.id)}
                      className="flex-1"
                    >
                      <Check className="h-3 w-3 mr-1" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => rejectGeneration(currentGeneration.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateComponent(currentGeneration.prompt)}
                    >
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                
                {currentGeneration.error && (
                  <div className="text-xs text-destructive">
                    {currentGeneration.error}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          
          {/* AI Suggestions */}
          {suggestions.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">Suggestions</h4>
              {suggestions.slice(0, 3).map((suggestion) => (
                <Card key={suggestion.id} className="border-dashed">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{suggestion.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {suggestion.description}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setInputValue(suggestion.description)}
                      >
                        <Lightbulb className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>
      
      {/* Input Area */}
      <div className="p-4 border-t">
        <div className="flex space-x-2">
          <Textarea
            placeholder="Ask me to create components or help with your project..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isProcessing || isGenerating}
            className="min-h-[40px] max-h-32 resize-none"
            rows={1}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isProcessing || isGenerating}
            size="sm"
            className="px-3"
          >
            {isProcessing || isGenerating ? (
              <div className="w-4 h-4 border border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span>Press Enter to send, Shift+Enter for new line</span>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span>AI Ready</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIChatPanel
