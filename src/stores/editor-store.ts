/**
 * Editor Store - Global state management for the vibe-kraft editor system
 * Manages current editor state, selected components, and editor history
 */

import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { Container } from 'pixi.js'

// Editor types available in the system
export type EditorType =
  | 'visual-effects'
  | 'sound'
  | 'layout'
  | 'ui-components'
  | 'animation'
  | 'game'

// Tool types for different editors
export type ToolType =
  | 'select'
  | 'move'
  | 'rotate'
  | 'scale'
  | 'draw'
  | 'text'
  | 'image'
  | 'sound'
  | 'filter'
  | 'animation'
  | 'timeline'
  | 'particles'
  | 'effects'
  | 'interaction'

// Advanced features state
export interface AdvancedFeaturesState {
  timelineEnabled: boolean
  particlesEnabled: boolean
  effectsEnabled: boolean
  interactionsEnabled: boolean
  performanceMode: 'high' | 'medium' | 'low'
  activeTemplate: string | null
}

// Component representation in the editor
export interface EditorComponent {
  id: string
  type: string
  name: string
  pixiObject: Container | null
  properties: Record<string, any>
  position: { x: number; y: number }
  rotation: number
  scale: { x: number; y: number }
  alpha: number
  visible: boolean
  locked: boolean
  parent?: string
  children: string[]
  metadata: {
    createdAt: Date
    updatedAt: Date
    createdBy: 'user' | 'ai'
    aiPrompt?: string
  }
}

// History entry for undo/redo functionality
export interface HistoryEntry {
  id: string
  timestamp: Date
  action: string
  description: string
  state: any
  canUndo: boolean
  canRedo: boolean
}

// Grid configuration
export interface GridConfig {
  enabled: boolean
  size: number
  snap: boolean
  color: string
  opacity: number
}

// Camera/viewport configuration
export interface CameraConfig {
  x: number
  y: number
  zoom: number
  minZoom: number
  maxZoom: number
}

// Editor store state interface
export interface EditorState {
  // Current editor configuration
  currentEditor: EditorType
  currentTool: ToolType

  // Component management
  components: Map<string, EditorComponent>
  selectedComponents: string[]
  hoveredComponent: string | null

  // Canvas configuration
  canvasSize: { width: number; height: number }
  grid: GridConfig
  camera: CameraConfig

  // History management
  history: HistoryEntry[]
  historyIndex: number
  maxHistorySize: number

  // UI state
  isPlaying: boolean
  showGrid: boolean
  showRulers: boolean
  showBounds: boolean

  // Performance metrics
  fps: number
  renderTime: number
  memoryUsage: number

  // Advanced features
  advancedFeatures: AdvancedFeaturesState

  // Panel states
  showAdvancedPanel: boolean
  advancedPanelTab: 'timeline' | 'particles' | 'effects' | 'templates' | 'performance'
}

// Editor store actions interface
export interface EditorActions {
  // Editor management
  setCurrentEditor: (editor: EditorType) => void
  setCurrentTool: (tool: ToolType) => void
  
  // Component management
  addComponent: (component: Omit<EditorComponent, 'id' | 'metadata'>) => string
  updateComponent: (id: string, updates: Partial<EditorComponent>) => void
  removeComponent: (id: string) => void
  duplicateComponent: (id: string) => string
  
  // Selection management
  selectComponent: (id: string, addToSelection?: boolean) => void
  selectMultipleComponents: (ids: string[]) => void
  clearSelection: () => void
  setHoveredComponent: (id: string | null) => void
  
  // Transform operations
  moveComponent: (id: string, delta: { x: number; y: number }) => void
  rotateComponent: (id: string, angle: number) => void
  scaleComponent: (id: string, scale: { x: number; y: number }) => void
  
  // Canvas operations
  setCanvasSize: (size: { width: number; height: number }) => void
  updateCamera: (updates: Partial<CameraConfig>) => void
  resetCamera: () => void
  
  // Grid operations
  updateGrid: (updates: Partial<GridConfig>) => void
  toggleGrid: () => void
  
  // History operations
  addHistoryEntry: (action: string, description: string, state: any) => void
  undo: () => boolean
  redo: () => boolean
  clearHistory: () => void
  
  // Playback controls
  play: () => void
  pause: () => void
  stop: () => void
  
  // UI toggles
  toggleRulers: () => void
  toggleBounds: () => void
  
  // Performance monitoring
  updatePerformanceMetrics: (metrics: { fps: number; renderTime: number; memoryUsage: number }) => void

  // Advanced features actions
  toggleAdvancedFeature: (feature: keyof AdvancedFeaturesState, value?: boolean) => void
  setPerformanceMode: (mode: 'high' | 'medium' | 'low') => void
  setActiveTemplate: (templateId: string | null) => void

  // Panel management
  toggleAdvancedPanel: () => void
  setAdvancedPanelTab: (tab: 'timeline' | 'particles' | 'effects' | 'templates' | 'performance') => void

  // Utility functions
  getComponent: (id: string) => EditorComponent | undefined
  getSelectedComponents: () => EditorComponent[]
  getComponentsByType: (type: string) => EditorComponent[]
  findComponentByPixiObject: (pixiObject: Container) => EditorComponent | undefined
}

// Combined store type
export type EditorStore = EditorState & EditorActions

// Default state values
const defaultState: EditorState = {
  currentEditor: 'visual-effects',
  currentTool: 'select',

  components: new Map(),
  selectedComponents: [],
  hoveredComponent: null,

  canvasSize: { width: 1024, height: 768 },
  grid: {
    enabled: true,
    size: 20,
    snap: true,
    color: '#333333',
    opacity: 0.3
  },
  camera: {
    x: 0,
    y: 0,
    zoom: 1,
    minZoom: 0.1,
    maxZoom: 5
  },

  history: [],
  historyIndex: -1,
  maxHistorySize: 50,

  isPlaying: false,
  showGrid: true,
  showRulers: false,
  showBounds: false,

  fps: 60,
  renderTime: 0,
  memoryUsage: 0,

  // Advanced features
  advancedFeatures: {
    timelineEnabled: false,
    particlesEnabled: false,
    effectsEnabled: false,
    interactionsEnabled: false,
    performanceMode: 'high',
    activeTemplate: null
  },

  // Panel states
  showAdvancedPanel: false,
  advancedPanelTab: 'timeline'
}

// Create the editor store
export const useEditorStore = create<EditorStore>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        ...defaultState,
        
        // Editor management
        setCurrentEditor: (editor) => set((state) => {
          state.currentEditor = editor
          state.currentTool = 'select' // Reset tool when switching editors
        }),
        
        setCurrentTool: (tool) => set((state) => {
          state.currentTool = tool
        }),
        
        // Component management
        addComponent: (component) => {
          const id = `component_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          const newComponent: EditorComponent = {
            ...component,
            id,
            metadata: {
              createdAt: new Date(),
              updatedAt: new Date(),
              createdBy: 'user'
            }
          }
          
          set((state) => {
            state.components.set(id, newComponent)
          })
          
          return id
        },
        
        updateComponent: (id, updates) => set((state) => {
          const component = state.components.get(id)
          if (component) {
            const updatedComponent = {
              ...component,
              ...updates,
              metadata: {
                ...component.metadata,
                updatedAt: new Date()
              }
            }
            state.components.set(id, updatedComponent)
          }
        }),
        
        removeComponent: (id) => set((state) => {
          state.components.delete(id)
            state.selectedComponents = state.selectedComponents.filter((cid: string) => cid !== id)
          if (state.hoveredComponent === id) {
            state.hoveredComponent = null
          }
        }),
        
        duplicateComponent: (id) => {
          const component = get().components.get(id)
          if (!component) return ''
          
          const duplicatedComponent = {
            ...component,
            name: `${component.name} Copy`,
            position: {
              x: component.position.x + 20,
              y: component.position.y + 20
            },
            pixiObject: null // Will be recreated
          }
          
          return get().addComponent(duplicatedComponent)
        },
        
        // Selection management
        selectComponent: (id, addToSelection = false) => set((state) => {
          if (addToSelection) {
            if (!state.selectedComponents.includes(id)) {
              state.selectedComponents.push(id)
            }
          } else {
            state.selectedComponents = [id]
          }
        }),
        
        selectMultipleComponents: (ids) => set((state) => {
          state.selectedComponents = ids
        }),
        
        clearSelection: () => set((state) => {
          state.selectedComponents = []
        }),
        
        setHoveredComponent: (id) => set((state) => {
          state.hoveredComponent = id
        }),
        
        // Transform operations
        moveComponent: (id, delta) => set((state) => {
          const component = state.components.get(id)
          if (component) {
            component.position.x += delta.x
            component.position.y += delta.y
            component.metadata.updatedAt = new Date()
          }
        }),
        
        rotateComponent: (id, angle) => set((state) => {
          const component = state.components.get(id)
          if (component) {
            component.rotation = angle
            component.metadata.updatedAt = new Date()
          }
        }),
        
        scaleComponent: (id, scale) => set((state) => {
          const component = state.components.get(id)
          if (component) {
            component.scale = scale
            component.metadata.updatedAt = new Date()
          }
        }),
        
        // Canvas operations
        setCanvasSize: (size) => set((state) => {
          state.canvasSize = size
        }),
        
        updateCamera: (updates) => set((state) => {
          Object.assign(state.camera, updates)
        }),
        
        resetCamera: () => set((state) => {
          state.camera = { ...defaultState.camera }
        }),
        
        // Grid operations
        updateGrid: (updates) => set((state) => {
          Object.assign(state.grid, updates)
        }),
        
        toggleGrid: () => set((state) => {
          state.grid.enabled = !state.grid.enabled
          state.showGrid = state.grid.enabled
        }),
        
        // History operations
        addHistoryEntry: (action, description, state) => set((draft) => {
          const entry: HistoryEntry = {
            id: `history_${Date.now()}`,
            timestamp: new Date(),
            action,
            description,
            state,
            canUndo: true,
            canRedo: false
          }
          
          // Remove any entries after current index (when adding new entry after undo)
          draft.history = draft.history.slice(0, draft.historyIndex + 1)
          
          // Add new entry
          draft.history.push(entry)
          draft.historyIndex = draft.history.length - 1
          
          // Limit history size
          if (draft.history.length > draft.maxHistorySize) {
            draft.history = draft.history.slice(-draft.maxHistorySize)
            draft.historyIndex = draft.history.length - 1
          }
        }),
        
        undo: () => {
          const state = get()
          if (state.historyIndex > 0) {
            set((draft) => {
              draft.historyIndex--
              // Apply previous state
              const entry = draft.history[draft.historyIndex]
              if (entry && entry.state) {
                // Restore state from history entry
                Object.assign(draft, entry.state)
              }
            })
            return true
          }
          return false
        },
        
        redo: () => {
          const state = get()
          if (state.historyIndex < state.history.length - 1) {
            set((draft) => {
              draft.historyIndex++
              // Apply next state
              const entry = draft.history[draft.historyIndex]
              if (entry && entry.state) {
                // Restore state from history entry
                Object.assign(draft, entry.state)
              }
            })
            return true
          }
          return false
        },
        
        clearHistory: () => set((state) => {
          state.history = []
          state.historyIndex = -1
        }),
        
        // Playback controls
        play: () => set((state) => {
          state.isPlaying = true
        }),
        
        pause: () => set((state) => {
          state.isPlaying = false
        }),
        
        stop: () => set((state) => {
          state.isPlaying = false
          // Reset to beginning or initial state
        }),
        
        // UI toggles
        toggleRulers: () => set((state) => {
          state.showRulers = !state.showRulers
        }),
        
        toggleBounds: () => set((state) => {
          state.showBounds = !state.showBounds
        }),
        
        // Performance monitoring
        updatePerformanceMetrics: (metrics) => set((state) => {
          Object.assign(state, metrics)
        }),
        
        // Utility functions
        getComponent: (id) => {
          return get().components.get(id)
        },
        
        getSelectedComponents: () => {
          const state = get()
          return state.selectedComponents
            .map(id => state.components.get(id))
            .filter(Boolean) as EditorComponent[]
        },
        
        getComponentsByType: (type) => {
          const components = Array.from(get().components.values())
          return components.filter(component => component.type === type)
        },
        
        findComponentByPixiObject: (pixiObject) => {
          const components = Array.from(get().components.values())
          return components.find(component => component.pixiObject === pixiObject)
        },

        // Advanced features actions
        toggleAdvancedFeature: (feature, value) => set((state) => {
          if (typeof value === 'boolean') {
            state.advancedFeatures[feature] = value as any
          } else {
            state.advancedFeatures[feature] = !state.advancedFeatures[feature] as any
          }
        }),

        setPerformanceMode: (mode) => set((state) => {
          state.advancedFeatures.performanceMode = mode
        }),

        setActiveTemplate: (templateId) => set((state) => {
          state.advancedFeatures.activeTemplate = templateId
        }),

        // Panel management
        toggleAdvancedPanel: () => set((state) => {
          state.showAdvancedPanel = !state.showAdvancedPanel
        }),

        setAdvancedPanelTab: (tab) => set((state) => {
          state.advancedPanelTab = tab
        })
      }))
    )
  )
)

// Selectors for common use cases
export const useCurrentEditor = () => useEditorStore(state => state.currentEditor)
export const useCurrentTool = () => useEditorStore(state => state.currentTool)
export const useSelectedComponents = () => useEditorStore(state => state.getSelectedComponents())
export const useCanvasSize = () => useEditorStore(state => state.canvasSize)
export const useCamera = () => useEditorStore(state => state.camera)
export const useGrid = () => useEditorStore(state => state.grid)
export const useIsPlaying = () => useEditorStore(state => state.isPlaying)
export const usePerformanceMetrics = () => useEditorStore(state => ({ 
  fps: state.fps, 
  renderTime: state.renderTime, 
  memoryUsage: state.memoryUsage 
}))

// History selectors
export const useCanUndo = () => useEditorStore(state => state.historyIndex > 0)
export const useCanRedo = () => useEditorStore(state => state.historyIndex < state.history.length - 1)
