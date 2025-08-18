/**
 * Project Store - Global state management for project data and assets
 * Manages project metadata, assets, component library, and export functionality
 */

import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

// Project metadata
export interface ProjectMetadata {
  id: string
  name: string
  description: string
  version: string
  author: string
  createdAt: Date
  updatedAt: Date
  tags: string[]
  thumbnail?: string
  settings: {
    canvasSize: { width: number; height: number }
    backgroundColor: string
    fps: number
    pixelRatio: number
  }
}

// Asset types
export type AssetType = 'image' | 'audio' | 'video' | 'spine' | 'font' | 'json' | 'other'

export interface Asset {
  id: string
  name: string
  type: AssetType
  url: string
  localPath?: string
  size: number
  dimensions?: { width: number; height: number }
  duration?: number // for audio/video
  metadata: {
    uploadedAt: Date
    lastUsed?: Date
    usageCount: number
    tags: string[]
    description?: string
  }
  status: 'uploading' | 'ready' | 'error' | 'processing'
  error?: string
}

// Component template for reusable components
export interface ComponentTemplate {
  id: string
  name: string
  description: string
  category: string
  code: string
  language: 'tsx' | 'jsx' | 'ts' | 'js'
  props: Record<string, any>
  preview?: string // base64 image or URL
  metadata: {
    createdAt: Date
    updatedAt: Date
    createdBy: 'user' | 'ai'
    aiPrompt?: string
    usageCount: number
    rating: number
    tags: string[]
  }
  dependencies: string[]
  examples: Array<{
    name: string
    code: string
    description: string
  }>
}

// Export configuration
export interface ExportConfig {
  format: 'react' | 'html' | 'json' | 'zip'
  includeAssets: boolean
  minify: boolean
  target: 'web' | 'mobile' | 'desktop'
  optimization: {
    bundleSize: boolean
    imageCompression: boolean
    codeMinification: boolean
  }
}

// Project store state interface
export interface ProjectState {
  // Current project
  currentProject: ProjectMetadata | null
  recentProjects: ProjectMetadata[]
  
  // Assets management
  assets: Map<string, Asset>
  assetCategories: Map<string, string[]> // category -> asset IDs
  uploadQueue: string[]
  
  // Component library
  componentTemplates: Map<string, ComponentTemplate>
  templateCategories: Map<string, string[]>
  favoriteTemplates: Set<string>
  
  // Project state
  isDirty: boolean // has unsaved changes
  isLoading: boolean
  isSaving: boolean
  isExporting: boolean
  
  // Export settings
  exportConfig: ExportConfig
  
  // UI state
  showAssetLibrary: boolean
  showComponentLibrary: boolean
  selectedAssets: string[]
  selectedTemplates: string[]
  
  // Search and filters
  assetSearchQuery: string
  templateSearchQuery: string
  assetFilters: {
    type: AssetType[]
    tags: string[]
    dateRange?: { start: Date; end: Date }
  }
  templateFilters: {
    category: string[]
    tags: string[]
    createdBy: ('user' | 'ai')[]
  }
}

// Project store actions interface
export interface ProjectActions {
  // Project management
  createProject: (metadata: Omit<ProjectMetadata, 'id' | 'createdAt' | 'updatedAt'>) => string
  loadProject: (id: string) => Promise<boolean>
  saveProject: () => Promise<boolean>
  exportProject: (config?: Partial<ExportConfig>) => Promise<string>
  duplicateProject: (id: string) => Promise<string>
  deleteProject: (id: string) => Promise<boolean>
  updateProjectMetadata: (updates: Partial<ProjectMetadata>) => void
  
  // Asset management
  uploadAsset: (file: File, metadata?: Partial<Asset['metadata']>) => Promise<string>
  updateAsset: (id: string, updates: Partial<Asset>) => void
  deleteAsset: (id: string) => void
  categorizeAsset: (assetId: string, category: string) => void
  searchAssets: (query: string, filters?: Partial<ProjectState['assetFilters']>) => Asset[]
  getAssetsByType: (type: AssetType) => Asset[]
  getAssetUsage: (assetId: string) => number
  
  // Component template management
  createTemplate: (template: Omit<ComponentTemplate, 'id' | 'metadata'>) => string
  updateTemplate: (id: string, updates: Partial<ComponentTemplate>) => void
  deleteTemplate: (id: string) => void
  duplicateTemplate: (id: string) => string
  categorizeTemplate: (templateId: string, category: string) => void
  favoriteTemplate: (id: string) => void
  unfavoriteTemplate: (id: string) => void
  searchTemplates: (query: string, filters?: Partial<ProjectState['templateFilters']>) => ComponentTemplate[]
  getTemplatesByCategory: (category: string) => ComponentTemplate[]
  
  // UI state management
  toggleAssetLibrary: () => void
  toggleComponentLibrary: () => void
  selectAsset: (id: string, addToSelection?: boolean) => void
  selectTemplate: (id: string, addToSelection?: boolean) => void
  clearAssetSelection: () => void
  clearTemplateSelection: () => void
  
  // Search and filtering
  setAssetSearchQuery: (query: string) => void
  setTemplateSearchQuery: (query: string) => void
  updateAssetFilters: (filters: Partial<ProjectState['assetFilters']>) => void
  updateTemplateFilters: (filters: Partial<ProjectState['templateFilters']>) => void
  clearFilters: () => void
  
  // Export configuration
  updateExportConfig: (config: Partial<ExportConfig>) => void
  
  // Utility functions
  getAsset: (id: string) => Asset | undefined
  getTemplate: (id: string) => ComponentTemplate | undefined
  getProjectSize: () => number
  getAssetCount: () => number
  getTemplateCount: () => number
  markDirty: () => void
  markClean: () => void
}

// Combined store type
export type ProjectStore = ProjectState & ProjectActions

// Default export configuration
const defaultExportConfig: ExportConfig = {
  format: 'react',
  includeAssets: true,
  minify: true,
  target: 'web',
  optimization: {
    bundleSize: true,
    imageCompression: true,
    codeMinification: true
  }
}

// Default state values
const defaultState: ProjectState = {
  currentProject: null,
  recentProjects: [],
  
  assets: new Map(),
  assetCategories: new Map(),
  uploadQueue: [],
  
  componentTemplates: new Map(),
  templateCategories: new Map(),
  favoriteTemplates: new Set(),
  
  isDirty: false,
  isLoading: false,
  isSaving: false,
  isExporting: false,
  
  exportConfig: defaultExportConfig,
  
  showAssetLibrary: false,
  showComponentLibrary: false,
  selectedAssets: [],
  selectedTemplates: [],
  
  assetSearchQuery: '',
  templateSearchQuery: '',
  assetFilters: {
    type: [],
    tags: []
  },
  templateFilters: {
    category: [],
    tags: [],
    createdBy: []
  }
}

// Create the project store
export const useProjectStore = create<ProjectStore>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        ...defaultState,
        
        // Project management
        createProject: (metadata) => {
          const id = `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          const project: ProjectMetadata = {
            ...metadata,
            id,
            createdAt: new Date(),
            updatedAt: new Date()
          }
          
          set((state) => {
            state.currentProject = project
            state.recentProjects.unshift(project)
            state.isDirty = false
          })
          
          return id
        },
        
        loadProject: async (id) => {
          set((state) => {
            state.isLoading = true
          })
          
          try {
            // This would load from storage/API
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            // Mock project data
            const project: ProjectMetadata = {
              id,
              name: 'Loaded Project',
              description: 'A loaded project',
              version: '1.0.0',
              author: 'User',
              createdAt: new Date(),
              updatedAt: new Date(),
              tags: [],
              settings: {
                canvasSize: { width: 1024, height: 768 },
                backgroundColor: '#1a1a2e',
                fps: 60,
                pixelRatio: 1
              }
            }
            
            set((state) => {
              state.currentProject = project
              state.isDirty = false
              state.isLoading = false
            })
            
            return true
          } catch (error) {
            set((state) => {
              state.isLoading = false
            })
            return false
          }
        },
        
        saveProject: async () => {
          if (!get().currentProject) return false
          
          set((state) => {
            state.isSaving = true
          })
          
          try {
            // This would save to storage/API
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            set((state) => {
              if (state.currentProject) {
                state.currentProject.updatedAt = new Date()
              }
              state.isDirty = false
              state.isSaving = false
            })
            
            return true
          } catch (error) {
            set((state) => {
              state.isSaving = false
            })
            return false
          }
        },
        
        exportProject: async (config) => {
          const finalConfig = { ...get().exportConfig, ...config }
          
          set((state) => {
            state.isExporting = true
            state.exportConfig = finalConfig
          })
          
          try {
            // This would generate the export
            await new Promise(resolve => setTimeout(resolve, 2000))
            
            set((state) => {
              state.isExporting = false
            })
            
            return 'export-url-or-path'
          } catch (error) {
            set((state) => {
              state.isExporting = false
            })
            throw error
          }
        },
        
        duplicateProject: async (id) => {
          const project = get().recentProjects.find(p => p.id === id)
          if (!project) return ''
          
          const newId = get().createProject({
            ...project,
            name: `${project.name} Copy`
          })
          
          return newId
        },
        
        deleteProject: async (id) => {
          try {
            set((state) => {
              state.recentProjects = state.recentProjects.filter(p => p.id !== id)
              if (state.currentProject?.id === id) {
                state.currentProject = null
              }
            })
            return true
          } catch (error) {
            return false
          }
        },
        
        updateProjectMetadata: (updates) => set((state) => {
          if (state.currentProject) {
            Object.assign(state.currentProject, updates, { updatedAt: new Date() })
            state.isDirty = true
          }
        }),
        
        // Asset management
        uploadAsset: async (file, metadata = {}) => {
          const id = `asset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          
          const asset: Asset = {
            id,
            name: file.name,
            type: getAssetType(file.type),
            url: URL.createObjectURL(file),
            size: file.size,
            metadata: {
              uploadedAt: new Date(),
              usageCount: 0,
              tags: [],
              ...metadata
            },
            status: 'uploading'
          }
          
          set((state) => {
            state.assets.set(id, asset)
            state.uploadQueue.push(id)
          })
          
          try {
            // Simulate upload
            await new Promise(resolve => setTimeout(resolve, 1000))
            
            set((state) => {
              const assetObj = state.assets.get(id)
              if (assetObj) {
                assetObj.status = 'ready'
              }
              state.uploadQueue = state.uploadQueue.filter(aid => aid !== id)
            })
            
            return id
          } catch (error) {
            set((state) => {
              const assetObj = state.assets.get(id)
              if (assetObj) {
                assetObj.status = 'error'
                assetObj.error = 'Upload failed'
              }
              state.uploadQueue = state.uploadQueue.filter(aid => aid !== id)
            })
            throw error
          }
        },
        
        updateAsset: (id, updates) => set((state) => {
          const asset = state.assets.get(id)
          if (asset) {
            Object.assign(asset, updates)
            state.markDirty()
          }
        }),
        
        deleteAsset: (id) => set((state) => {
          state.assets.delete(id)
          state.selectedAssets = state.selectedAssets.filter(aid => aid !== id)
          
          // Remove from categories
          for (const [category, assetIds] of state.assetCategories) {
            const index = assetIds.indexOf(id)
            if (index !== -1) {
              assetIds.splice(index, 1)
            }
          }
          
          state.markDirty()
        }),
        
        categorizeAsset: (assetId, category) => set((state) => {
          if (!state.assetCategories.has(category)) {
            state.assetCategories.set(category, [])
          }
          const categoryAssets = state.assetCategories.get(category)!
          if (!categoryAssets.includes(assetId)) {
            categoryAssets.push(assetId)
          }
        }),
        
        searchAssets: (query, filters) => {
          const state = get()
          let assets = Array.from(state.assets.values())
          
          // Apply text search
          if (query) {
            assets = assets.filter(asset => 
              asset.name.toLowerCase().includes(query.toLowerCase()) ||
              asset.metadata.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
            )
          }
          
          // Apply filters
          if (filters?.type && filters.type.length > 0) {
            assets = assets.filter(asset => filters.type!.includes(asset.type))
          }
          
          if (filters?.tags && filters.tags.length > 0) {
            assets = assets.filter(asset => 
              filters.tags!.some(tag => asset.metadata.tags.includes(tag))
            )
          }
          
          return assets
        },
        
        getAssetsByType: (type) => {
          return Array.from(get().assets.values()).filter(asset => asset.type === type)
        },
        
        getAssetUsage: (assetId) => {
          const asset = get().assets.get(assetId)
          return asset?.metadata.usageCount || 0
        },
        
        // Component template management
        createTemplate: (template) => {
          const id = `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          const newTemplate: ComponentTemplate = {
            ...template,
            id,
            metadata: {
              createdAt: new Date(),
              updatedAt: new Date(),
              createdBy: 'user',
              usageCount: 0,
              rating: 0,
              tags: []
            }
          }
          
          set((state) => {
            state.componentTemplates.set(id, newTemplate)
            state.markDirty()
          })
          
          return id
        },
        
        updateTemplate: (id, updates) => set((state) => {
          const template = state.componentTemplates.get(id)
          if (template) {
            Object.assign(template, updates)
            template.metadata.updatedAt = new Date()
            state.markDirty()
          }
        }),
        
        deleteTemplate: (id) => set((state) => {
          state.componentTemplates.delete(id)
          state.selectedTemplates = state.selectedTemplates.filter(tid => tid !== id)
          state.favoriteTemplates.delete(id)
          
          // Remove from categories
          for (const [category, templateIds] of state.templateCategories) {
            const index = templateIds.indexOf(id)
            if (index !== -1) {
              templateIds.splice(index, 1)
            }
          }
          
          state.markDirty()
        }),
        
        duplicateTemplate: (id) => {
          const template = get().componentTemplates.get(id)
          if (!template) return ''
          
          return get().createTemplate({
            ...template,
            name: `${template.name} Copy`
          })
        },
        
        categorizeTemplate: (templateId, category) => set((state) => {
          if (!state.templateCategories.has(category)) {
            state.templateCategories.set(category, [])
          }
          const categoryTemplates = state.templateCategories.get(category)!
          if (!categoryTemplates.includes(templateId)) {
            categoryTemplates.push(templateId)
          }
        }),
        
        favoriteTemplate: (id) => set((state) => {
          state.favoriteTemplates.add(id)
        }),
        
        unfavoriteTemplate: (id) => set((state) => {
          state.favoriteTemplates.delete(id)
        }),
        
        searchTemplates: (query, filters) => {
          const state = get()
          let templates = Array.from(state.componentTemplates.values())
          
          // Apply text search
          if (query) {
            templates = templates.filter(template => 
              template.name.toLowerCase().includes(query.toLowerCase()) ||
              template.description.toLowerCase().includes(query.toLowerCase()) ||
              template.metadata.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
            )
          }
          
          // Apply filters
          if (filters?.category && filters.category.length > 0) {
            templates = templates.filter(template => filters.category!.includes(template.category))
          }
          
          if (filters?.createdBy && filters.createdBy.length > 0) {
            templates = templates.filter(template => filters.createdBy!.includes(template.metadata.createdBy))
          }
          
          return templates
        },
        
        getTemplatesByCategory: (category) => {
          const templateIds = get().templateCategories.get(category) || []
          return templateIds
            .map(id => get().componentTemplates.get(id))
            .filter(Boolean) as ComponentTemplate[]
        },
        
        // UI state management
        toggleAssetLibrary: () => set((state) => {
          state.showAssetLibrary = !state.showAssetLibrary
        }),
        
        toggleComponentLibrary: () => set((state) => {
          state.showComponentLibrary = !state.showComponentLibrary
        }),
        
        selectAsset: (id, addToSelection = false) => set((state) => {
          if (addToSelection) {
            if (!state.selectedAssets.includes(id)) {
              state.selectedAssets.push(id)
            }
          } else {
            state.selectedAssets = [id]
          }
        }),
        
        selectTemplate: (id, addToSelection = false) => set((state) => {
          if (addToSelection) {
            if (!state.selectedTemplates.includes(id)) {
              state.selectedTemplates.push(id)
            }
          } else {
            state.selectedTemplates = [id]
          }
        }),
        
        clearAssetSelection: () => set((state) => {
          state.selectedAssets = []
        }),
        
        clearTemplateSelection: () => set((state) => {
          state.selectedTemplates = []
        }),
        
        // Search and filtering
        setAssetSearchQuery: (query) => set((state) => {
          state.assetSearchQuery = query
        }),
        
        setTemplateSearchQuery: (query) => set((state) => {
          state.templateSearchQuery = query
        }),
        
        updateAssetFilters: (filters) => set((state) => {
          Object.assign(state.assetFilters, filters)
        }),
        
        updateTemplateFilters: (filters) => set((state) => {
          Object.assign(state.templateFilters, filters)
        }),
        
        clearFilters: () => set((state) => {
          state.assetFilters = { type: [], tags: [] }
          state.templateFilters = { category: [], tags: [], createdBy: [] }
        }),
        
        // Export configuration
        updateExportConfig: (config) => set((state) => {
          Object.assign(state.exportConfig, config)
        }),
        
        // Utility functions
        getAsset: (id) => {
          return get().assets.get(id)
        },
        
        getTemplate: (id) => {
          return get().componentTemplates.get(id)
        },
        
        getProjectSize: () => {
          const assets = Array.from(get().assets.values())
          return assets.reduce((total, asset) => total + asset.size, 0)
        },
        
        getAssetCount: () => {
          return get().assets.size
        },
        
        getTemplateCount: () => {
          return get().componentTemplates.size
        },
        
        markDirty: () => set((state) => {
          state.isDirty = true
        }),
        
        markClean: () => set((state) => {
          state.isDirty = false
        })
      })),
      {
        name: 'project-store',
        version: 1
      }
    )
  )
)

// Helper function to determine asset type from MIME type
function getAssetType(mimeType: string): AssetType {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('audio/')) return 'audio'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType === 'application/json') return 'json'
  if (mimeType.startsWith('font/')) return 'font'
  return 'other'
}

// Selectors for common use cases
export const useCurrentProject = () => useProjectStore(state => state.currentProject)
export const useProjectAssets = () => useProjectStore(state => Array.from(state.assets.values()))
export const useComponentTemplates = () => useProjectStore(state => Array.from(state.componentTemplates.values()))
export const useProjectStatus = () => useProjectStore(state => ({
  isDirty: state.isDirty,
  isLoading: state.isLoading,
  isSaving: state.isSaving,
  isExporting: state.isExporting
}))
export const useAssetLibrary = () => useProjectStore(state => ({
  isOpen: state.showAssetLibrary,
  toggle: state.toggleAssetLibrary
}))
export const useComponentLibrary = () => useProjectStore(state => ({
  isOpen: state.showComponentLibrary,
  toggle: state.toggleComponentLibrary
}))
