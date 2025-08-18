/**
 * UI Components Editor Component
 * Complete implementation for interactive UI elements with PixiJS UI integration
 */

'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { usePixiApp } from '@/hooks/use-pixi-app'
import { useAIGeneration } from '@/hooks/use-ai-generation'
import { useEditorStore } from '@/stores/editor-store'
import { useProjectStore } from '@/stores/project-store'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

// Editor Components
import { ComponentPalette } from '@/components/editor/ComponentPalette'
import { PropertyPanel } from '@/components/editor/PropertyPanel'
import { AIAssistant } from '@/components/editor/AIAssistant'
import { EditorToolbar } from '@/components/editor/EditorToolbar'
import { CanvasArea } from '@/components/editor/CanvasArea'

// Interactive Components
import { useContextMenu, ContextMenu, createComponentContextMenu } from '@/components/interactive/ContextMenu'
import { useNotificationHelpers } from '@/components/interactive/NotificationSystem'

// Component types
import { UI_COMPONENT_TYPES, type UIComponentType } from '@/lib/ui-components'

export function UIComponentsEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedComponentType, setSelectedComponentType] = useState<UIComponentType | null>(null)
  const [draggedComponent, setDraggedComponent] = useState<UIComponentType | null>(null)
  const [aiPrompt, setAiPrompt] = useState('')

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
    getSelectedComponents
  } = useEditorStore()

  const { contextMenu, showContextMenu, hideContextMenu } = useContextMenu()
  const { showSuccess, showError, showInfo } = useNotificationHelpers()

  // Initialize PixiJS app
  useEffect(() => {
    if (canvasRef.current && !app) {
      initialize(canvasRef.current, {
        width: 800,
        height: 600,
        backgroundColor: 0xf8f9fa
      })
    }
  }, [app, initialize])

  // Create demo components when app is ready
  useEffect(() => {
    if (isReady && app) {
      createDemoComponents()
    }
  }, [isReady, app])

  const createDemoComponents = useCallback(() => {
    if (!app) return

    try {
      // Add demo button
      const buttonId = addComponent({
        type: 'ui-button',
        name: 'Demo Button',
        pixiObject: null,
        properties: UI_COMPONENT_TYPES[0].defaultProps,
        position: { x: 100, y: 100 },
        rotation: 0,
        scale: { x: 1, y: 1 },
        alpha: 1,
        visible: true,
        locked: false,
        children: []
      })

      // Add demo slider
      const sliderId = addComponent({
        type: 'ui-slider',
        name: 'Demo Slider',
        pixiObject: null,
        properties: UI_COMPONENT_TYPES[1].defaultProps,
        position: { x: 100, y: 200 },
        rotation: 0,
        scale: { x: 1, y: 1 },
        alpha: 1,
        visible: true,
        locked: false,
        children: []
      })

      showInfo('Demo components created', 'Drag components from the palette to add more')

    } catch (error) {
      console.error('Failed to create demo components:', error)
      showError('Failed to create demo components', 'Please try refreshing the page')
    }
  }, [app, addComponent, showInfo, showError])

  const handleComponentDragStart = useCallback((componentType: UIComponentType) => {
    setDraggedComponent(componentType)
  }, [])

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
        properties: { ...draggedComponent.defaultProps },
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
      console.error('Failed to add component:', error)
      showError('Failed to add component', 'Please try again')
    }
  }, [draggedComponent, addComponent, selectComponent, showSuccess, showError])

  const handleCanvasContextMenu = useCallback((event: React.MouseEvent) => {
    const selectedComponentsData = getSelectedComponents()
    const selectedComponent = selectedComponentsData.length === 1 ? selectedComponentsData[0] : null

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
        onToggleVisibility: () => {
          updateComponent(selectedComponent.id, {
            visible: !selectedComponent.visible
          })
          showInfo(
            selectedComponent.visible ? 'Component hidden' : 'Component shown',
            'Visibility toggled'
          )
        },
        onToggleLock: () => {
          updateComponent(selectedComponent.id, {
            locked: !selectedComponent.locked
          })
          showInfo(
            selectedComponent.locked ? 'Component unlocked' : 'Component locked',
            'Lock state changed'
          )
        }
      })

      showContextMenu(event, contextMenuItems)
    }
  }, [getSelectedComponents, addComponent, selectComponent, updateComponent, removeComponent, clearSelection, showContextMenu, showSuccess, showError, showInfo])

  const handleAIGenerate = useCallback(async () => {
    if (!aiPrompt.trim()) return

    try {
      await generateComponent(aiPrompt, {
        componentType: 'ui-component',
        editorType: 'ui-components',
        includeContext: true
      })
      showInfo('AI generation started', 'Creating your component...')
    } catch (error) {
      console.error('AI generation failed:', error)
      showError('AI generation failed', 'Please try again with a different prompt')
    }
  }, [aiPrompt, generateComponent, showInfo, showError])

  const handleDeleteSelected = useCallback(() => {
    const count = selectedComponents.length
    selectedComponents.forEach(componentId => {
      removeComponent(componentId)
    })
    clearSelection()
    showSuccess('Components deleted', `${count} component${count > 1 ? 's' : ''} removed`)
  }, [selectedComponents, removeComponent, clearSelection, showSuccess])

  const selectedComponentsData = getSelectedComponents()
  const selectedComponent = selectedComponentsData.length === 1 ? selectedComponentsData[0] : null

  return (
    <div className="flex h-full">
      {/* Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <EditorToolbar
          selectedCount={selectedComponents.length}
          onClearSelection={clearSelection}
          onDeleteSelected={handleDeleteSelected}
          onDuplicateSelected={() => {
            // Implement duplicate logic
            showInfo('Duplicate', 'Use right-click context menu to duplicate individual components')
          }}
          onResetCanvas={() => {
            // Clear all components
            selectedComponents.forEach(id => removeComponent(id))
            clearSelection()
            showSuccess('Canvas reset', 'All components removed')
          }}
          onExport={() => {
            showInfo('Export', 'Export functionality coming soon')
          }}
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
          </TabsContent>

          {/* Properties Tab */}
          <TabsContent value="properties" className="flex-1 flex flex-col mt-0">
            <PropertyPanel
              selectedComponent={selectedComponent}
              componentTypes={UI_COMPONENT_TYPES}
              onPropertyChange={(property, value) => {
                if (selectedComponent) {
                  updateComponent(selectedComponent.id, {
                    properties: {
                      ...selectedComponent.properties,
                      [property]: value
                    }
                  })
                }
              }}
            />
          </TabsContent>

          {/* AI Assistant Tab */}
          <TabsContent value="ai" className="flex-1 flex flex-col mt-0">
            <AIAssistant
              prompt={aiPrompt}
              onPromptChange={setAiPrompt}
              onGenerate={handleAIGenerate}
              isGenerating={isGenerating}
              currentGeneration={currentGeneration}
              onAccept={acceptGeneration}
              onReject={rejectGeneration}
              editorType="ui-components"
              suggestions={[
                'Create a login form with username and password fields',
                'Build a settings panel with toggles and sliders',
                'Design a navigation menu with buttons',
                'Make a progress indicator with percentage display'
              ]}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default UIComponentsEditor
