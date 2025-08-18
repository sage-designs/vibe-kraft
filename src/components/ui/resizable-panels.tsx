/**
 * Resizable Panels Component
 * Provides resizable panel layout functionality
 */

'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface ResizablePanelGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  direction: 'horizontal' | 'vertical'
  children: React.ReactNode
}

interface ResizablePanelProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultSize?: number
  minSize?: number
  maxSize?: number
  collapsible?: boolean
  collapsed?: boolean
  onCollapse?: () => void
  onExpand?: () => void
  children: React.ReactNode
}

interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  disabled?: boolean
}

const ResizablePanelGroupContext = React.createContext<{
  direction: 'horizontal' | 'vertical'
  panels: Map<string, { size: number; minSize: number; maxSize: number }>
  updatePanel: (id: string, size: number) => void
} | null>(null)

export function ResizablePanelGroup({ 
  direction, 
  children, 
  className, 
  ...props 
}: ResizablePanelGroupProps) {
  const [panels, setPanels] = React.useState(new Map())
  
  const updatePanel = React.useCallback((id: string, size: number) => {
    setPanels(prev => {
      const newPanels = new Map(prev)
      const panel = newPanels.get(id)
      if (panel) {
        newPanels.set(id, { ...panel, size })
      }
      return newPanels
    })
  }, [])
  
  const contextValue = React.useMemo(() => ({
    direction,
    panels,
    updatePanel
  }), [direction, panels, updatePanel])
  
  return (
    <ResizablePanelGroupContext.Provider value={contextValue}>
      <div
        className={cn(
          'flex h-full w-full',
          direction === 'horizontal' ? 'flex-row' : 'flex-col',
          className
        )}
        {...props}
      >
        {children}
      </div>
    </ResizablePanelGroupContext.Provider>
  )
}

export function ResizablePanel({
  defaultSize = 50,
  minSize = 10,
  maxSize = 90,
  collapsible = false,
  collapsed = false,
  onCollapse,
  onExpand,
  children,
  className,
  ...props
}: ResizablePanelProps) {
  const context = React.useContext(ResizablePanelGroupContext)
  const [size, setSize] = React.useState(defaultSize)
  const [isCollapsed, setIsCollapsed] = React.useState(collapsed)
  const panelId = React.useId()
  
  React.useEffect(() => {
    if (context) {
      context.updatePanel(panelId, size)
    }
  }, [context, panelId, size])
  
  React.useEffect(() => {
    setIsCollapsed(collapsed)
    if (collapsed && onCollapse) {
      onCollapse()
    } else if (!collapsed && onExpand) {
      onExpand()
    }
  }, [collapsed, onCollapse, onExpand])
  
  const handleCollapse = React.useCallback(() => {
    setIsCollapsed(true)
    onCollapse?.()
  }, [onCollapse])
  
  const handleExpand = React.useCallback(() => {
    setIsCollapsed(false)
    onExpand?.()
  }, [onExpand])
  
  if (!context) {
    throw new Error('ResizablePanel must be used within ResizablePanelGroup')
  }
  
  const { direction } = context
  
  return (
    <div
      className={cn(
        'relative transition-all duration-200 ease-in-out',
        isCollapsed && 'min-w-0 min-h-0',
        direction === 'horizontal' ? 'h-full' : 'w-full',
        className
      )}
      style={{
        [direction === 'horizontal' ? 'width' : 'height']: isCollapsed ? '0px' : `${size}%`,
        [direction === 'horizontal' ? 'minWidth' : 'minHeight']: isCollapsed ? '0px' : `${minSize}%`,
        [direction === 'horizontal' ? 'maxWidth' : 'maxHeight']: `${maxSize}%`
      }}
      {...props}
    >
      {!isCollapsed && children}
      
      {/* Collapse/Expand controls */}
      {collapsible && (
        <div className="absolute top-2 right-2 z-10">
          <button
            onClick={isCollapsed ? handleExpand : handleCollapse}
            className="p-1 rounded hover:bg-muted/50 transition-colors"
            aria-label={isCollapsed ? 'Expand panel' : 'Collapse panel'}
          >
            <div className={cn(
              'w-3 h-3 border-2 border-current transition-transform',
              isCollapsed && 'rotate-180'
            )} />
          </button>
        </div>
      )}
    </div>
  )
}

export function ResizableHandle({ 
  disabled = false, 
  className, 
  ...props 
}: ResizableHandleProps) {
  const context = React.useContext(ResizablePanelGroupContext)
  const [isDragging, setIsDragging] = React.useState(false)
  
  if (!context) {
    throw new Error('ResizableHandle must be used within ResizablePanelGroup')
  }
  
  const { direction } = context
  
  const handleMouseDown = React.useCallback((event: React.MouseEvent) => {
    if (disabled) return
    
    event.preventDefault()
    setIsDragging(true)
    
    const startPos = direction === 'horizontal' ? event.clientX : event.clientY
    
    const handleMouseMove = (e: MouseEvent) => {
      const currentPos = direction === 'horizontal' ? e.clientX : e.clientY
      const delta = currentPos - startPos
      
      // This is a simplified implementation
      // In a real implementation, you would calculate the new sizes
      // for adjacent panels based on the mouse movement
      console.log('Resizing:', delta)
    }
    
    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
    
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }, [direction, disabled])
  
  return (
    <div
      className={cn(
        'relative flex-shrink-0 bg-border transition-colors',
        direction === 'horizontal' 
          ? 'w-px h-full cursor-col-resize hover:bg-border-hover' 
          : 'h-px w-full cursor-row-resize hover:bg-border-hover',
        isDragging && 'bg-primary',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
      onMouseDown={handleMouseDown}
      {...props}
    >
      {/* Visual indicator */}
      <div className={cn(
        'absolute bg-muted-foreground/20 transition-opacity opacity-0 hover:opacity-100',
        direction === 'horizontal' 
          ? 'left-0 top-1/2 -translate-y-1/2 w-1 h-8' 
          : 'top-0 left-1/2 -translate-x-1/2 h-1 w-8'
      )} />
    </div>
  )
}

ResizablePanelGroup.displayName = 'ResizablePanelGroup'
ResizablePanel.displayName = 'ResizablePanel'
ResizableHandle.displayName = 'ResizableHandle'
