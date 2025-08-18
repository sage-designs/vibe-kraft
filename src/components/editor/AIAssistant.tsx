/**
 * AI Assistant Component
 * Modular AI assistance for component generation and editing
 */

'use client'

import { useState, useCallback } from 'react'
import { cn } from '@/lib/utils'
import type { GeneratedCode } from '@/stores/ai-store'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

// Icons
import { 
  Wand2, 
  Sparkles, 
  Check, 
  X, 
  RefreshCw, 
  Copy, 
  Lightbulb,
  Code
} from 'lucide-react'

interface AIAssistantProps {
  prompt: string
  onPromptChange: (prompt: string) => void
  onGenerate: () => Promise<void>
  isGenerating: boolean
  currentGeneration: GeneratedCode | null
  onAccept: (id: string) => void
  onReject: (id: string) => void
  editorType: string
  suggestions: string[]
}

export function AIAssistant({
  prompt,
  onPromptChange,
  onGenerate,
  isGenerating,
  currentGeneration,
  onAccept,
  onReject,
  editorType,
  suggestions
}: AIAssistantProps) {
  const [copiedCode, setCopiedCode] = useState(false)
  
  const handleCopyCode = useCallback(async () => {
    if (!currentGeneration?.code) return
    
    try {
      await navigator.clipboard.writeText(currentGeneration.code)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    } catch (error) {
      console.error('Failed to copy code:', error)
    }
  }, [currentGeneration?.code])
  
  const handleSuggestionClick = useCallback((suggestion: string) => {
    onPromptChange(suggestion)
  }, [onPromptChange])
  
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      onGenerate()
    }
  }, [onGenerate])
  
  return (
    <div className="flex flex-col h-full">
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <div className="p-3 rounded-full bg-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
            </div>
            <h3 className="font-semibold">AI Component Generator</h3>
            <p className="text-xs text-muted-foreground">
              Describe the {editorType.replace('-', ' ')} component you want to create
            </p>
          </div>
          
          {/* Input Area */}
          <div className="space-y-3">
            <Textarea
              placeholder={`e.g., "Create a blue button with rounded corners and hover effect"`}
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              onKeyPress={handleKeyPress}
              className="min-h-[80px] resize-none"
              disabled={isGenerating}
            />
            
            <Button 
              onClick={onGenerate}
              disabled={!prompt.trim() || isGenerating}
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generate Component
                </>
              )}
            </Button>
            
            <p className="text-xs text-muted-foreground text-center">
              Press Ctrl+Enter to generate
            </p>
          </div>
          
          {/* Current Generation */}
          {currentGeneration && (
            <Card className="border-primary/20">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <Code className="h-4 w-4" />
                    <span>Generated Component</span>
                  </CardTitle>
                  <Badge 
                    variant={
                      currentGeneration.status === 'success' ? 'default' :
                      currentGeneration.status === 'error' ? 'destructive' :
                      'secondary'
                    }
                  >
                    {currentGeneration.status}
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  {currentGeneration.prompt}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-3">
                {currentGeneration.code && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium">Generated Code</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyCode}
                        className="h-6 w-6 p-0"
                      >
                        {copiedCode ? (
                          <Check className="h-3 w-3 text-green-500" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                    <pre className="text-xs bg-muted rounded p-2 overflow-x-auto max-h-32">
                      <code>{currentGeneration.code}</code>
                    </pre>
                  </div>
                )}
                
                {currentGeneration.validation && (
                  <div className="space-y-2">
                    <span className="text-xs font-medium">Validation</span>
                    <div className="space-y-1">
                      {currentGeneration.validation.errors.length > 0 && (
                        <div className="text-xs text-destructive">
                          Errors: {currentGeneration.validation.errors.join(', ')}
                        </div>
                      )}
                      {currentGeneration.validation.warnings.length > 0 && (
                        <div className="text-xs text-yellow-600">
                          Warnings: {currentGeneration.validation.warnings.join(', ')}
                        </div>
                      )}
                      {currentGeneration.validation.isValid && (
                        <div className="text-xs text-green-600">
                          ✓ Code validation passed
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {currentGeneration.error && (
                  <div className="text-xs text-destructive bg-destructive/10 rounded p-2">
                    Error: {currentGeneration.error}
                  </div>
                )}
                
                {currentGeneration.status === 'success' && (
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => onAccept(currentGeneration.id)}
                      className="flex-1"
                    >
                      <Check className="h-3 w-3 mr-1" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onReject(currentGeneration.id)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={onGenerate}
                      disabled={isGenerating}
                    >
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                
                {currentGeneration.metadata && (
                  <div className="text-xs text-muted-foreground">
                    {currentGeneration.metadata.tokens} tokens • {currentGeneration.metadata.processingTime}ms
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          
          {/* Quick Suggestions */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Quick Suggestions</span>
            </div>
            
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full justify-start text-xs h-auto py-2 px-3 whitespace-normal text-left"
                  disabled={isGenerating}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Tips */}
          <Card className="bg-muted/30">
            <CardContent className="p-3">
              <div className="space-y-2">
                <h4 className="text-xs font-medium">💡 Tips for better results:</h4>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• Be specific about colors, sizes, and styling</li>
                  <li>• Mention interaction behaviors (hover, click)</li>
                  <li>• Specify any animations or transitions</li>
                  <li>• Include accessibility requirements</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  )
}

export default AIAssistant
