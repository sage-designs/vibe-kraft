/**
 * Status Bar Component
 * Displays application status, performance metrics, and quick actions
 */

'use client'

import { useEditorStore } from '@/stores/editor-store'
import { useAIStore } from '@/stores/ai-store'
import { useProjectStore } from '@/stores/project-store'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Icons
import { 
  Zap, 
  Cpu, 
  HardDrive, 
  Wifi, 
  WifiOff, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Users,
  GitBranch,
  Save,
  Upload
} from 'lucide-react'

export function StatusBar() {
  // Store hooks
  const { 
    fps, 
    renderTime, 
    memoryUsage, 
    isPlaying,
    selectedComponents,
    components
  } = useEditorStore(state => ({
    fps: state.fps,
    renderTime: state.renderTime,
    memoryUsage: state.memoryUsage,
    isPlaying: state.isPlaying,
    selectedComponents: state.selectedComponents,
    components: state.components
  }))
  
  const { 
    status: aiStatus, 
    tokenUsage 
  } = useAIStore(state => ({
    status: state.status,
    tokenUsage: state.status.tokenUsage
  }))
  
  const { 
    currentProject, 
    isDirty, 
    isSaving,
    getProjectSize,
    getAssetCount,
    getTemplateCount
  } = useProjectStore(state => ({
    currentProject: state.currentProject,
    isDirty: state.isDirty,
    isSaving: state.isSaving,
    getProjectSize: state.getProjectSize,
    getAssetCount: state.getAssetCount,
    getTemplateCount: state.getTemplateCount
  }))
  
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }
  
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }
  
  const getPerformanceColor = (fps: number) => {
    if (fps >= 55) return 'text-green-500'
    if (fps >= 30) return 'text-yellow-500'
    return 'text-red-500'
  }
  
  const getMemoryColor = (mb: number) => {
    if (mb < 100) return 'text-green-500'
    if (mb < 200) return 'text-yellow-500'
    return 'text-red-500'
  }
  
  return (
    <div className="flex items-center justify-between px-4 py-1 bg-muted/30 border-t text-xs">
      {/* Left Section - Project Info */}
      <div className="flex items-center space-x-4">
        {/* Project Status */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            {isDirty ? (
              <AlertCircle className="h-3 w-3 text-yellow-500" />
            ) : (
              <CheckCircle className="h-3 w-3 text-green-500" />
            )}
            <span className="font-medium">
              {currentProject?.name || 'Untitled'}
            </span>
          </div>
          
          {isSaving && (
            <div className="flex items-center space-x-1 text-muted-foreground">
              <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
              <span>Saving...</span>
            </div>
          )}
        </div>
        
        <Separator orientation="vertical" className="h-4" />
        
        {/* Component Count */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1">
              <span className="text-muted-foreground">Components:</span>
              <span className="font-medium">{components.size}</span>
              {selectedComponents.length > 0 && (
                <Badge variant="secondary" className="text-xs px-1 py-0">
                  {selectedComponents.length} selected
                </Badge>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1">
              <p>Total Components: {components.size}</p>
              <p>Selected: {selectedComponents.length}</p>
              <p>Assets: {getAssetCount()}</p>
              <p>Templates: {getTemplateCount()}</p>
            </div>
          </TooltipContent>
        </Tooltip>
        
        <Separator orientation="vertical" className="h-4" />
        
        {/* Project Size */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1">
              <HardDrive className="h-3 w-3 text-muted-foreground" />
              <span>{formatBytes(getProjectSize())}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Project Size: {formatBytes(getProjectSize())}</p>
          </TooltipContent>
        </Tooltip>
      </div>
      
      {/* Center Section - Performance Metrics */}
      <div className="flex items-center space-x-4">
        {/* FPS */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1">
              <Zap className={cn("h-3 w-3", getPerformanceColor(fps))} />
              <span className={getPerformanceColor(fps)}>{fps}</span>
              <span className="text-muted-foreground">FPS</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1">
              <p>Frame Rate: {fps} FPS</p>
              <p>Render Time: {renderTime.toFixed(1)}ms</p>
              <p>Status: {isPlaying ? 'Playing' : 'Paused'}</p>
            </div>
          </TooltipContent>
        </Tooltip>
        
        {/* Memory Usage */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1">
              <Cpu className={cn("h-3 w-3", getMemoryColor(memoryUsage))} />
              <span className={getMemoryColor(memoryUsage)}>
                {memoryUsage.toFixed(0)}
              </span>
              <span className="text-muted-foreground">MB</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Memory Usage: {memoryUsage.toFixed(1)} MB</p>
          </TooltipContent>
        </Tooltip>
        
        {/* AI Status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1">
              {aiStatus.isConnected ? (
                <Wifi className="h-3 w-3 text-green-500" />
              ) : (
                <WifiOff className="h-3 w-3 text-red-500" />
              )}
              <span className="text-muted-foreground">AI</span>
              {aiStatus.isGenerating && (
                <div className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin" />
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="space-y-1">
              <p>Status: {aiStatus.isConnected ? 'Connected' : 'Disconnected'}</p>
              <p>Provider: {aiStatus.currentProvider}</p>
              <p>Tokens Used: {formatNumber(tokenUsage.total)}</p>
              {aiStatus.isGenerating && <p>Generating...</p>}
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
      
      {/* Right Section - Quick Actions */}
      <div className="flex items-center space-x-2">
        {/* Auto-save indicator */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1 text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>Auto-save</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Auto-save enabled</p>
          </TooltipContent>
        </Tooltip>
        
        <Separator orientation="vertical" className="h-4" />
        
        {/* Collaboration status (placeholder) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1 text-muted-foreground">
              <Users className="h-3 w-3" />
              <span>1</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>1 user online</p>
          </TooltipContent>
        </Tooltip>
        
        {/* Version control (placeholder) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center space-x-1 text-muted-foreground">
              <GitBranch className="h-3 w-3" />
              <span>main</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>Branch: main</p>
          </TooltipContent>
        </Tooltip>
        
        <Separator orientation="vertical" className="h-4" />
        
        {/* Quick Actions */}
        <div className="flex items-center space-x-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Save className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Save Project (Ctrl+S)</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Upload className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export Project</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  )
}

export default StatusBar
