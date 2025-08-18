/**
 * Visual Effects Editor Component
 * Proof of concept editor with AI assistance for PixiJS filters and effects
 */

'use client'

import { useState, useRef, useEffect } from 'react'
import { usePixiApp } from '@/hooks/use-pixi-app'
import { useAIGeneration } from '@/hooks/use-ai-generation'
import { useEditorStore } from '@/stores/editor-store'

// UI Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// Icons
import { 
  Sparkles, 
  Filter, 
  Palette, 
  Zap, 
  Eye, 
  EyeOff, 
  RotateCcw, 
  Download,
  Wand2,
  Plus,
  Trash2
} from 'lucide-react'

// Mock filter presets
const filterPresets = [
  {
    id: 'glow',
    name: 'Glow Effect',
    description: 'Soft outer glow',
    category: 'lighting',
    properties: {
      distance: 10,
      outerStrength: 2,
      innerStrength: 0,
      color: '#ffffff',
      quality: 0.1
    }
  },
  {
    id: 'blur',
    name: 'Gaussian Blur',
    description: 'Smooth blur effect',
    category: 'blur',
    properties: {
      blur: 5,
      quality: 4
    }
  },
  {
    id: 'colorMatrix',
    name: 'Color Matrix',
    description: 'Color transformation',
    category: 'color',
    properties: {
      brightness: 1,
      contrast: 1,
      saturation: 1,
      hue: 0
    }
  },
  {
    id: 'displacement',
    name: 'Displacement',
    description: 'Distortion effect',
    category: 'distortion',
    properties: {
      scaleX: 20,
      scaleY: 20
    }
  }
]

interface AppliedFilter {
  id: string
  type: string
  name: string
  properties: Record<string, any>
  enabled: boolean
}

export function VisualEffectsEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilter[]>([])
  const [selectedFilter, setSelectedFilter] = useState<AppliedFilter | null>(null)
  const [aiPrompt, setAiPrompt] = useState('')
  
  // Hooks
  const { 
    app, 
    isReady, 
    error, 
    initialize, 
    addToStage, 
    clearStage 
  } = usePixiApp()
  
  const { 
    generateComponent, 
    isGenerating, 
    currentGeneration 
  } = useAIGeneration()
  
  const addComponent = useEditorStore(state => state.addComponent)
  
  // Initialize PixiJS app
  useEffect(() => {
    if (canvasRef.current && !app) {
      initialize(canvasRef.current, {
        width: 800,
        height: 600,
        backgroundColor: 0x1a1a2e
      })
    }
  }, [app, initialize])
  
  // Create demo content when app is ready
  useEffect(() => {
    if (isReady && app) {
      createDemoContent()
    }
  }, [isReady, app])
  
  const createDemoContent = async () => {
    if (!app) return
    
    try {
      // This would use actual PixiJS in a real implementation
      // For now, we'll simulate the creation
      console.log('Creating demo content with PixiJS')
      
      // Add a demo component to the editor store
      addComponent({
        type: 'demo-sprite',
        name: 'Demo Sprite',
        pixiObject: null, // Would be actual PIXI.Sprite
        properties: {
          texture: 'demo-texture',
          tint: 0xffffff
        },
        position: { x: 400, y: 300 },
        rotation: 0,
        scale: { x: 1, y: 1 },
        alpha: 1,
        visible: true,
        locked: false,
        children: []
      })
    } catch (error) {
      console.error('Failed to create demo content:', error)
    }
  }
  
  const handleApplyFilter = (preset: typeof filterPresets[0]) => {
    const newFilter: AppliedFilter = {
      id: `${preset.id}_${Date.now()}`,
      type: preset.id,
      name: preset.name,
      properties: { ...preset.properties },
      enabled: true
    }
    
    setAppliedFilters(prev => [...prev, newFilter])
    setSelectedFilter(newFilter)
    
    // In a real implementation, this would apply the filter to the PixiJS object
    console.log('Applied filter:', newFilter)
  }
  
  const handleRemoveFilter = (filterId: string) => {
    setAppliedFilters(prev => prev.filter(f => f.id !== filterId))
    if (selectedFilter?.id === filterId) {
      setSelectedFilter(null)
    }
  }
  
  const handleToggleFilter = (filterId: string) => {
    setAppliedFilters(prev => 
      prev.map(f => 
        f.id === filterId ? { ...f, enabled: !f.enabled } : f
      )
    )
  }
  
  const handlePropertyChange = (property: string, value: any) => {
    if (!selectedFilter) return
    
    const updatedFilter = {
      ...selectedFilter,
      properties: {
        ...selectedFilter.properties,
        [property]: value
      }
    }
    
    setSelectedFilter(updatedFilter)
    setAppliedFilters(prev => 
      prev.map(f => f.id === selectedFilter.id ? updatedFilter : f)
    )
    
    // In a real implementation, this would update the PixiJS filter
    console.log('Updated filter property:', property, value)
  }
  
  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return
    
    try {
      await generateComponent(aiPrompt, {
        componentType: 'visual-effect',
        editorType: 'visual-effects'
      })
    } catch (error) {
      console.error('AI generation failed:', error)
    }
  }
  
  const renderPropertyControl = (property: string, value: any) => {
    switch (typeof value) {
      case 'number':
        return (
          <div key={property} className="space-y-2">
            <Label className="text-sm capitalize">{property}</Label>
            <div className="flex items-center space-x-2">
              <Slider
                value={[value]}
                onValueChange={([newValue]) => handlePropertyChange(property, newValue)}
                min={0}
                max={property === 'hue' ? 360 : property.includes('scale') ? 100 : 10}
                step={0.1}
                className="flex-1"
              />
              <Input
                type="number"
                value={value}
                onChange={(e) => handlePropertyChange(property, parseFloat(e.target.value))}
                className="w-20 h-8"
                step={0.1}
              />
            </div>
          </div>
        )
      
      case 'string':
        if (property === 'color') {
          return (
            <div key={property} className="space-y-2">
              <Label className="text-sm capitalize">{property}</Label>
              <div className="flex items-center space-x-2">
                <Input
                  type="color"
                  value={value}
                  onChange={(e) => handlePropertyChange(property, e.target.value)}
                  className="w-12 h-8 p-1"
                />
                <Input
                  type="text"
                  value={value}
                  onChange={(e) => handlePropertyChange(property, e.target.value)}
                  className="flex-1 h-8"
                />
              </div>
            </div>
          )
        }
        return (
          <div key={property} className="space-y-2">
            <Label className="text-sm capitalize">{property}</Label>
            <Input
              type="text"
              value={value}
              onChange={(e) => handlePropertyChange(property, e.target.value)}
              className="h-8"
            />
          </div>
        )
      
      default:
        return null
    }
  }
  
  return (
    <div className="flex h-full">
      {/* Canvas Area */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center bg-muted/20 p-4">
          <div className="relative">
            <canvas
              ref={canvasRef}
              className="border rounded-lg shadow-lg"
              style={{ maxWidth: '100%', maxHeight: '100%' }}
            />
            
            {error && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
                <Card className="w-80">
                  <CardHeader>
                    <CardTitle className="text-destructive">Error</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{error}</p>
                  </CardContent>
                </Card>
              </div>
            )}
            
            {!isReady && !error && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
                <div className="text-center space-y-2">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-sm text-muted-foreground">Initializing PixiJS...</p>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Canvas Controls */}
        <div className="p-4 border-t bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Button size="sm" variant="outline">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button size="sm" variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
            
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>800 × 600</span>
              <span>•</span>
              <span>{appliedFilters.length} filters</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Right Panel */}
      <div className="w-80 border-l bg-muted/30 flex flex-col">
        <Tabs defaultValue="filters" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2 m-3">
            <TabsTrigger value="filters">Filters</TabsTrigger>
            <TabsTrigger value="ai">AI Assistant</TabsTrigger>
          </TabsList>
          
          {/* Filters Tab */}
          <TabsContent value="filters" className="flex-1 flex flex-col mt-0">
            <div className="flex-1 flex flex-col">
              {/* Filter Presets */}
              <div className="p-3 border-b">
                <h3 className="font-semibold text-sm mb-3">Filter Presets</h3>
                <ScrollArea className="h-48">
                  <div className="space-y-2">
                    {filterPresets.map((preset) => (
                      <Card 
                        key={preset.id} 
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => handleApplyFilter(preset)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium text-sm">{preset.name}</h4>
                              <p className="text-xs text-muted-foreground">
                                {preset.description}
                              </p>
                            </div>
                            <Plus className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>
              
              {/* Applied Filters */}
              <div className="p-3 border-b">
                <h3 className="font-semibold text-sm mb-3">Applied Filters</h3>
                <ScrollArea className="h-32">
                  <div className="space-y-2">
                    {appliedFilters.map((filter) => (
                      <div
                        key={filter.id}
                        className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-colors ${
                          selectedFilter?.id === filter.id 
                            ? 'bg-primary/10 border-primary' 
                            : 'hover:bg-muted/50'
                        }`}
                        onClick={() => setSelectedFilter(filter)}
                      >
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleToggleFilter(filter.id)
                            }}
                            className="h-6 w-6 p-0"
                          >
                            {filter.enabled ? (
                              <Eye className="h-3 w-3" />
                            ) : (
                              <EyeOff className="h-3 w-3" />
                            )}
                          </Button>
                          <span className="text-sm font-medium">{filter.name}</span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveFilter(filter.id)
                          }}
                          className="h-6 w-6 p-0 text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    
                    {appliedFilters.length === 0 && (
                      <div className="text-center py-4 text-muted-foreground">
                        <Filter className="h-6 w-6 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No filters applied</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
              
              {/* Filter Properties */}
              <div className="flex-1 p-3">
                <h3 className="font-semibold text-sm mb-3">Properties</h3>
                {selectedFilter ? (
                  <ScrollArea className="h-full">
                    <div className="space-y-4">
                      {Object.entries(selectedFilter.properties).map(([property, value]) =>
                        renderPropertyControl(property, value)
                      )}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Palette className="h-6 w-6 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Select a filter to edit properties</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
          
          {/* AI Assistant Tab */}
          <TabsContent value="ai" className="flex-1 flex flex-col mt-0">
            <div className="p-3 space-y-4">
              <div>
                <h3 className="font-semibold text-sm mb-2">AI Filter Generation</h3>
                <p className="text-xs text-muted-foreground mb-3">
                  Describe the visual effect you want to create
                </p>
                
                <div className="space-y-2">
                  <Input
                    placeholder="e.g., Create a glowing neon effect with blue color"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAIGenerate()}
                  />
                  <Button 
                    onClick={handleAIGenerate}
                    disabled={!aiPrompt.trim() || isGenerating}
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
                        Generate Effect
                      </>
                    )}
                  </Button>
                </div>
              </div>
              
              {currentGeneration && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center space-x-2">
                      <Sparkles className="h-4 w-4" />
                      <span>Generated Effect</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-xs text-muted-foreground">
                      {currentGeneration.prompt}
                    </p>
                    {currentGeneration.code && (
                      <pre className="text-xs bg-muted rounded p-2 overflow-x-auto max-h-32">
                        <code>{currentGeneration.code}</code>
                      </pre>
                    )}
                  </CardContent>
                </Card>
              )}
              
              <div>
                <h4 className="font-medium text-sm mb-2">Quick Suggestions</h4>
                <div className="space-y-1">
                  {[
                    'Add a rainbow color shift effect',
                    'Create a vintage film grain filter',
                    'Apply a cyberpunk glow effect',
                    'Generate a water ripple distortion'
                  ].map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      onClick={() => setAiPrompt(suggestion)}
                      className="w-full justify-start text-xs h-8"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default VisualEffectsEditor
