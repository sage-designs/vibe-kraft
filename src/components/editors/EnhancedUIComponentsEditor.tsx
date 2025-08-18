/**
 * Enhanced UI Components Editor with Advanced Interactive Features
 * Integrates timeline animations, particle systems, effects, and interactions
 */

'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { usePixiApp } from '@/hooks/use-pixi-app'
import { useAIGeneration } from '@/hooks/use-ai-generation'
import { useEditorStore } from '@/stores/editor-store'
import { useProjectStore } from '@/stores/project-store'
import { cn } from '@/lib/utils'

// UI Components
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

// Editor Components
import { ComponentPalette } from '@/components/editor/ComponentPalette'
import { PropertyPanel } from '@/components/editor/PropertyPanel'
import { AIAssistant } from '@/components/editor/AIAssistant'
import { EditorToolbar } from '@/components/editor/EditorToolbar'
import { CanvasArea } from '@/components/editor/CanvasArea'

// Advanced Components
import { TimelineEditor } from '@/components/advanced-animation/timeline-editor'
import { ParticleSystemEditor } from '@/components/advanced-animation/particle-system-editor'
import { ThreeEffectsStudio } from '@/components/effects/three-effects-studio'
import { InteractiveTemplateGallery } from '@/components/templates/interactive-template-gallery'

// Interactive Components
import { useContextMenu, ContextMenu, createComponentContextMenu } from '@/components/interactive/ContextMenu'
import { useNotificationHelpers } from '@/components/interactive/NotificationSystem'

// Component types
import { UI_COMPONENT_TYPES, type UIComponentType } from '@/lib/ui-components'

// Advanced systems
import { OptimizationManager } from '@/lib/performance/optimization-manager'
import { InteractionManager } from '@/lib/interaction/interaction-manager'

export function EnhancedUIComponentsEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedComponentType, setSelectedComponentType] = useState<UIComponentType | null>(null)
  const [draggedComponent, setDraggedComponent] = useState<UIComponentType | null>(null)
  const [aiPrompt, setAiPrompt] = useState('')
  const [optimizationManager] = useState(() => new OptimizationManager(200))
  const [interactionManager, setInteractionManager] = useState<InteractionManager | null>(null)
  const [performanceMetrics, setPerformanceMetrics] = useState({
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    drawCalls: 0,
    triangles: 0,
    activeObjects: 0,
    pooledObjects: 0
  })

  // Hooks
  const {
    app,
    isReady,
    error,
    initialize
  } = usePixiApp()

  const {
    generateComponent,
    isGenerating,
    currentGeneration,
    acceptGeneration,
    rejectGeneration
  } = useAIGeneration()

  const {
    selectedComponents,
    addComponent,
    updateComponent,
    removeComponent,
    selectComponent,
    clearSelection,
    getSelectedComponents,
    showAdvancedPanel,
    advancedPanelTab,
    toggleAdvancedPanel,
    setAdvancedPanelTab,
    advancedFeatures,
    toggleAdvancedFeature,
    setActiveTemplate
  } = useEditorStore()

  const { showSuccess, showError, showInfo } = useNotificationHelpers()
  const { contextMenu, showContextMenu, hideContextMenu } = useContextMenu()

  // Initialize PixiJS app
  useEffect(() => {
    if (canvasRef.current && !app) {
      initialize(canvasRef.current, {
        width: 1024,
        height: 768,
        backgroundColor: 0x1a1a1a,
        antialias: true
      })
    }
  }, [app, initialize])

  // Initialize interaction manager
  useEffect(() => {
    if (canvasRef.current && !interactionManager) {
      const manager = new InteractionManager(canvasRef.current, {
        enableMouse: true,
        enableTouch: true,
        enableGestures: true,
        enableHotspots: true
      })

      manager.on('tap', (event) => {
        console.log('Canvas tap:', event.position)
      })

      manager.on('swipe', (event) => {
        console.log('Canvas swipe:', event.direction)
      })

      setInteractionManager(manager)
    }

    return () => {
      if (interactionManager) {
        interactionManager.destroy()
      }
    }
  }, [canvasRef.current])

  // Performance monitoring
  useEffect(() => {
    const interval = setInterval(() => {
      optimizationManager.update()
      const metrics = optimizationManager.getPerformanceMetrics()
      setPerformanceMetrics(metrics)
    }, 1000)

    return () => clearInterval(interval)
  }, [optimizationManager])

  const createDemoComponents = useCallback(() => {
    if (!app) return

    try {
      // Add demo button with advanced features
      const buttonId = addComponent({
        type: 'ui-button',
        name: 'Interactive Button',
        pixiObject: null,
        properties: { 
          ...UI_COMPONENT_TYPES[0].defaultProps,
          hasAnimation: true,
          hasParticles: false,
          hasEffects: false
        },
        position: { x: 100, y: 100 },
        rotation: 0,
        scale: { x: 1, y: 1 },
        alpha: 1,
        visible: true,
        locked: false,
        children: []
      })

      showInfo('Enhanced components created', 'Components now support advanced features')
    } catch (error) {
      showError('Failed to create components', 'Please try again')
    }
  }, [app, addComponent, showInfo, showError])

  const handleCanvasDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault()

    if (!draggedComponent || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    try {
      const componentId = addComponent({
        type: `ui-${draggedComponent.id}`,
        name: draggedComponent.name,
        pixiObject: null,
        properties: { 
          ...draggedComponent.defaultProps,
          hasAnimation: false,
          hasParticles: false,
          hasEffects: false
        },
        position: { x, y },
        rotation: 0,
        scale: { x: 1, y: 1 },
        alpha: 1,
        visible: true,
        locked: false,
        children: []
      })

      selectComponent(componentId)
      setDraggedComponent(null)

      showSuccess('Component added', `${draggedComponent.name} added to canvas`)
    } catch (error) {
      showError('Failed to add component', 'Please try again')
    }
  }, [draggedComponent, addComponent, selectComponent, showSuccess, showError])

  const handleComponentDragStart = useCallback((componentType: UIComponentType) => {
    setDraggedComponent(componentType)
  }, [])

  const handleDeleteSelected = useCallback(() => {
    selectedComponents.forEach(id => removeComponent(id))
    clearSelection()
    showSuccess('Components deleted', 'Selected components removed')
  }, [selectedComponents, removeComponent, clearSelection, showSuccess])

  const handleCanvasContextMenu = useCallback((event: React.MouseEvent) => {
    event.preventDefault()
    
    const selectedComponent = selectedComponents.length === 1 
      ? getSelectedComponents()[0] 
      : null

    if (selectedComponent) {
      const contextMenuItems = createComponentContextMenu(selectedComponent, {
        onEdit: () => {
          showInfo('Edit mode', 'Double-click component to edit properties')
        },
        onDuplicate: () => {
          try {
            const newId = addComponent({
              ...selectedComponent,
              id: '', // Will be auto-generated
              name: `${selectedComponent.name} Copy`,
              position: {
                x: selectedComponent.position.x + 20,
                y: selectedComponent.position.y + 20
              }
            })
            selectComponent(newId)
            showSuccess('Component duplicated', 'Component copied successfully')
          } catch (error) {
            showError('Failed to duplicate', 'Please try again')
          }
        },
        onDelete: () => {
          removeComponent(selectedComponent.id)
          clearSelection()
          showSuccess('Component deleted', 'Component removed from canvas')
        },
        onAddAnimation: () => {
          updateComponent(selectedComponent.id, {
            properties: { ...selectedComponent.properties, hasAnimation: true }
          })
          setAdvancedPanelTab('timeline')
          if (!showAdvancedPanel) toggleAdvancedPanel()
          showInfo('Animation enabled', 'Use the Timeline editor to create animations')
        },
        onAddParticles: () => {
          updateComponent(selectedComponent.id, {
            properties: { ...selectedComponent.properties, hasParticles: true }
          })
          setAdvancedPanelTab('particles')
          if (!showAdvancedPanel) toggleAdvancedPanel()
          showInfo('Particles enabled', 'Use the Particle editor to configure effects')
        },
        onAddEffects: () => {
          updateComponent(selectedComponent.id, {
            properties: { ...selectedComponent.properties, hasEffects: true }
          })
          setAdvancedPanelTab('effects')
          if (!showAdvancedPanel) toggleAdvancedPanel()
          showInfo('Effects enabled', 'Use the Effects studio to add visual effects')
        }
      })

      showContextMenu(contextMenuItems, { x: event.clientX, y: event.clientY })
    }
  }, [selectedComponents, getSelectedComponents, showContextMenu, showInfo, showSuccess, showError, addComponent, selectComponent, removeComponent, clearSelection, updateComponent, setAdvancedPanelTab, showAdvancedPanel, toggleAdvancedPanel])

  const handleOpenAdvancedFeature = useCallback((feature: 'timeline' | 'particles' | 'effects' | 'templates' | 'performance') => {
    setAdvancedPanelTab(feature)
    if (!showAdvancedPanel) {
      toggleAdvancedPanel()
    }
  }, [setAdvancedPanelTab, showAdvancedPanel, toggleAdvancedPanel])

  const handleTemplateSelect = useCallback((template: any) => {
    setActiveTemplate(template.id)
    showSuccess('Template loaded', `${template.name} template applied`)
    
    // Enable relevant advanced features based on template
    if (template.config.animations?.length > 0) {
      toggleAdvancedFeature('timelineEnabled', true)
    }
    if (template.config.effects?.length > 0) {
      toggleAdvancedFeature('effectsEnabled', true)
    }
    if (template.config.interactions?.length > 0) {
      toggleAdvancedFeature('interactionsEnabled', true)
    }
  }, [setActiveTemplate, showSuccess, toggleAdvancedFeature])

  return (
    <div className="flex h-full">
      {/* Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Enhanced Toolbar */}
        <EditorToolbar
          selectedCount={selectedComponents.length}
          onClearSelection={clearSelection}
          onDeleteSelected={handleDeleteSelected}
          onDuplicateSelected={() => {
            showInfo('Duplicate', 'Use right-click context menu to duplicate individual components')
          }}
          onResetCanvas={() => {
            selectedComponents.forEach(id => removeComponent(id))
            clearSelection()
            showSuccess('Canvas reset', 'All components removed')
          }}
          onExport={() => {
            showInfo('Export', 'Export functionality with advanced features coming soon')
          }}
          showAdvancedPanel={showAdvancedPanel}
          onToggleAdvancedPanel={toggleAdvancedPanel}
          onOpenAdvancedFeature={handleOpenAdvancedFeature}
        />

        {/* Canvas */}
        <CanvasArea
          canvasRef={canvasRef}
          isReady={isReady}
          error={error}
          draggedComponent={draggedComponent}
          onDrop={handleCanvasDrop}
          onDragOver={(e) => e.preventDefault()}
          className="relative"
        />

        {/* Context Menu */}
        <div onContextMenu={handleCanvasContextMenu}>
          {contextMenu && (
            <ContextMenu
              items={contextMenu.items}
              position={contextMenu.position}
              onClose={hideContextMenu}
            />
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-80 border-l bg-muted/30 flex flex-col">
        <Tabs defaultValue="components" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3 m-3">
            <TabsTrigger value="components">Components</TabsTrigger>
            <TabsTrigger value="properties">Properties</TabsTrigger>
            <TabsTrigger value="ai">AI Assistant</TabsTrigger>
          </TabsList>

          {/* Components Tab */}
          <TabsContent value="components" className="flex-1 flex flex-col mt-0">
            <ComponentPalette
              componentTypes={UI_COMPONENT_TYPES}
              onComponentDragStart={handleComponentDragStart}
              selectedType={selectedComponentType}
              onTypeSelect={setSelectedComponentType}
            />
            
            {/* Advanced Features Status */}
            <div className="p-3 border-t">
              <h4 className="text-sm font-semibold mb-2">Advanced Features</h4>
              <div className="flex flex-wrap gap-1">
                {advancedFeatures.timelineEnabled && (
                  <Badge variant="secondary" className="text-xs">Timeline</Badge>
                )}
                {advancedFeatures.particlesEnabled && (
                  <Badge variant="secondary" className="text-xs">Particles</Badge>
                )}
                {advancedFeatures.effectsEnabled && (
                  <Badge variant="secondary" className="text-xs">Effects</Badge>
                )}
                {advancedFeatures.interactionsEnabled && (
                  <Badge variant="secondary" className="text-xs">Interactions</Badge>
                )}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={toggleAdvancedPanel}
                className="w-full mt-2"
              >
                {showAdvancedPanel ? 'Hide' : 'Show'} Advanced Panel
              </Button>
            </div>
          </TabsContent>

          {/* Properties Tab */}
          <TabsContent value="properties" className="flex-1 flex flex-col mt-0">
            <PropertyPanel />
          </TabsContent>

          {/* AI Assistant Tab */}
          <TabsContent value="ai" className="flex-1 flex flex-col mt-0">
            <AIAssistant
              prompt={aiPrompt}
              onPromptChange={setAiPrompt}
              onGenerate={() => generateComponent(aiPrompt)}
              isGenerating={isGenerating}
              currentGeneration={currentGeneration}
              onAccept={acceptGeneration}
              onReject={rejectGeneration}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Advanced Features Panel */}
      <Sheet open={showAdvancedPanel} onOpenChange={toggleAdvancedPanel}>
        <SheetContent side="right" className="w-[600px] sm:w-[800px]">
          <SheetHeader>
            <SheetTitle>Advanced Interactive Features</SheetTitle>
          </SheetHeader>
          
          <Tabs value={advancedPanelTab} onValueChange={setAdvancedPanelTab as any} className="mt-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="templates">Templates</TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="particles">Particles</TabsTrigger>
              <TabsTrigger value="effects">Effects</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
            </TabsList>

            <TabsContent value="templates" className="mt-6">
              <InteractiveTemplateGallery onTemplateSelect={handleTemplateSelect} />
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <TimelineEditor />
            </TabsContent>

            <TabsContent value="particles" className="mt-6">
              <ParticleSystemEditor />
            </TabsContent>

            <TabsContent value="effects" className="mt-6">
              <ThreeEffectsStudio />
            </TabsContent>

            <TabsContent value="performance" className="mt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border rounded">
                  <h4 className="font-semibold mb-2">Performance Metrics</h4>
                  <div className="space-y-2 text-sm">
                    <div>FPS: {performanceMetrics.fps}</div>
                    <div>Memory: {performanceMetrics.memoryUsage.toFixed(1)} MB</div>
                    <div>Objects: {performanceMetrics.activeObjects}</div>
                    <div>Pooled: {performanceMetrics.pooledObjects}</div>
                  </div>
                </div>
                
                <div className="p-4 border rounded">
                  <h4 className="font-semibold mb-2">Optimization</h4>
                  <div className="space-y-2">
                    <Badge variant="outline" className="text-green-600">Object Pooling</Badge>
                    <Badge variant="outline" className="text-green-600">LOD System</Badge>
                    <Badge variant="outline" className="text-green-600">Texture Atlas</Badge>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default EnhancedUIComponentsEditor
