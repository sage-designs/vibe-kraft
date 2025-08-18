/**
 * Editor Toolbar Component
 * Modular toolbar for editor actions and tool state management
 */

'use client'

import { useState, useCallback } from 'react'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'

// Icons
import {
  MousePointer,
  Move,
  Trash2,
  Copy,
  RotateCcw,
  Download,
  ChevronDown,
  Grid3X3,
  Ruler,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignVerticalDistributeStart,
  AlignVerticalDistributeCenter,
  AlignVerticalDistributeEnd,
  Sparkles,
  Zap,
  Layers,
  Video,
  Gauge,
  Settings
} from 'lucide-react'

export type ToolType = 'select' | 'move' | 'rotate' | 'scale' | 'timeline' | 'particles' | 'effects' | 'interaction'

interface EditorToolbarProps {
  selectedCount: number
  onClearSelection: () => void
  onDeleteSelected: () => void
  onDuplicateSelected: () => void
  onResetCanvas: () => void
  onExport: () => void
  currentTool?: ToolType
  onToolChange?: (tool: ToolType) => void
  showGrid?: boolean
  onToggleGrid?: () => void
  showRulers?: boolean
  onToggleRulers?: () => void
  showBounds?: boolean
  onToggleBounds?: () => void
  // Advanced features
  showAdvancedPanel?: boolean
  onToggleAdvancedPanel?: () => void
  onOpenAdvancedFeature?: (feature: 'timeline' | 'particles' | 'effects' | 'templates' | 'performance') => void
}

export function EditorToolbar({
  selectedCount,
  onClearSelection,
  onDeleteSelected,
  onDuplicateSelected,
  onResetCanvas,
  onExport,
  currentTool = 'select',
  onToolChange,
  showGrid = true,
  onToggleGrid,
  showRulers = false,
  onToggleRulers,
  showBounds = false,
  onToggleBounds,
  showAdvancedPanel = false,
  onToggleAdvancedPanel,
  onOpenAdvancedFeature
}: EditorToolbarProps) {
  const [isLocked, setIsLocked] = useState(false)
  
  const handleToolChange = useCallback((tool: ToolType) => {
    onToolChange?.(tool)
  }, [onToolChange])
  
  const handleToggleLock = useCallback(() => {
    setIsLocked(!isLocked)
    // TODO: Implement actual locking logic
  }, [isLocked])
  
  const tools = [
    { id: 'select' as ToolType, icon: MousePointer, label: 'Select', shortcut: 'V' },
    { id: 'move' as ToolType, icon: Move, label: 'Move', shortcut: 'M' },
  ]

  const advancedTools = [
    { id: 'timeline', icon: Sparkles, label: 'Timeline', shortcut: 'T' },
    { id: 'particles', icon: Zap, label: 'Particles', shortcut: 'P' },
    { id: 'effects', icon: Layers, label: 'Effects', shortcut: 'E' },
    { id: 'interaction', icon: Video, label: 'Interactions', shortcut: 'I' },
  ]
  
  return (
    <div className="flex items-center justify-between p-4 border-b bg-muted/30">
      {/* Left Section - Tools */}
      <div className="flex items-center space-x-2">
        {/* Tool Selection */}
        <div className="flex items-center space-x-1 bg-background rounded-md p-1">
          {tools.map((tool) => {
            const Icon = tool.icon
            const isActive = currentTool === tool.id
            
            return (
              <Tooltip key={tool.id}>
                <TooltipTrigger asChild>
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleToolChange(tool.id)}
                    className={cn(
                      "h-8 w-8 p-0",
                      isActive && "bg-primary text-primary-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{tool.label} ({tool.shortcut})</p>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
        
        <Separator orientation="vertical" className="h-6" />
        
        {/* Selection Actions */}
        <div className="flex items-center space-x-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={onClearSelection}
                disabled={selectedCount === 0}
                className="h-8"
              >
                <MousePointer className="h-4 w-4 mr-1" />
                Clear
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Clear Selection (Esc)</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={onDeleteSelected}
                disabled={selectedCount === 0}
                className="h-8"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete Selected (Del)</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={onDuplicateSelected}
                disabled={selectedCount === 0}
                className="h-8"
              >
                <Copy className="h-4 w-4 mr-1" />
                Duplicate
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Duplicate Selected (Ctrl+D)</p>
            </TooltipContent>
          </Tooltip>
        </div>
        
        <Separator orientation="vertical" className="h-6" />
        
        {/* Alignment Tools */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              disabled={selectedCount < 2}
              className="h-8"
            >
              <AlignLeft className="h-4 w-4 mr-1" />
              Align
              <ChevronDown className="h-3 w-3 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <AlignLeft className="h-4 w-4 mr-2" />
              Align Left
            </DropdownMenuItem>
            <DropdownMenuItem>
              <AlignCenter className="h-4 w-4 mr-2" />
              Align Center
            </DropdownMenuItem>
            <DropdownMenuItem>
              <AlignRight className="h-4 w-4 mr-2" />
              Align Right
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <AlignVerticalDistributeStart className="h-4 w-4 mr-2" />
              Align Top
            </DropdownMenuItem>
            <DropdownMenuItem>
              <AlignVerticalDistributeCenter className="h-4 w-4 mr-2" />
              Align Middle
            </DropdownMenuItem>
            <DropdownMenuItem>
              <AlignVerticalDistributeEnd className="h-4 w-4 mr-2" />
              Align Bottom
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      {/* Center Section - Selection Info */}
      <div className="flex items-center space-x-2">
        <Badge variant="outline" className="text-xs">
          {selectedCount} selected
        </Badge>
        
        {selectedCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggleLock}
            className="h-8 w-8 p-0"
          >
            {isLocked ? (
              <Lock className="h-4 w-4" />
            ) : (
              <Unlock className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>
      
      {/* Right Section - View and Export */}
      <div className="flex items-center space-x-2">
        {/* View Options */}
        <div className="flex items-center space-x-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={showGrid ? 'default' : 'outline'}
                size="sm"
                onClick={onToggleGrid}
                className="h-8 w-8 p-0"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Toggle Grid (Ctrl+G)</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={showRulers ? 'default' : 'outline'}
                size="sm"
                onClick={onToggleRulers}
                className="h-8 w-8 p-0"
              >
                <Ruler className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Toggle Rulers (Ctrl+R)</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={showBounds ? 'default' : 'outline'}
                size="sm"
                onClick={onToggleBounds}
                className="h-8 w-8 p-0"
              >
                {showBounds ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Toggle Bounds (Ctrl+B)</p>
            </TooltipContent>
          </Tooltip>
        </div>
        
        <Separator orientation="vertical" className="h-6" />

        {/* Advanced Features */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={showAdvancedPanel ? 'default' : 'outline'}
              size="sm"
              className="h-8"
            >
              <Sparkles className="h-4 w-4 mr-1" />
              Advanced
              <ChevronDown className="h-3 w-3 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {advancedTools.map((tool) => {
              const Icon = tool.icon
              return (
                <DropdownMenuItem
                  key={tool.id}
                  onClick={() => onOpenAdvancedFeature?.(tool.id as any)}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tool.label}
                  <span className="ml-auto text-xs text-muted-foreground">{tool.shortcut}</span>
                </DropdownMenuItem>
              )
            })}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onOpenAdvancedFeature?.('templates')}>
              <Settings className="h-4 w-4 mr-2" />
              Templates
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onOpenAdvancedFeature?.('performance')}>
              <Gauge className="h-4 w-4 mr-2" />
              Performance
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="h-6" />

        {/* Canvas Actions */}
        <div className="flex items-center space-x-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={onResetCanvas}
                className="h-8"
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Reset
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Reset Canvas</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                onClick={onExport}
                className="h-8"
              >
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export Project (Ctrl+E)</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  )
}

export default EditorToolbar
