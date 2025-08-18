/**
 * Canvas Area Component
 * Modular canvas component for PixiJS rendering and interaction
 */

'use client'

import { useCallback } from 'react'
import { cn } from '@/lib/utils'
import type { UIComponentType } from '@/lib/ui-components'

// UI Components
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface CanvasAreaProps {
  canvasRef: React.RefObject<HTMLCanvasElement>
  isReady: boolean
  error: string | null
  draggedComponent: UIComponentType | null
  onDrop: (event: React.DragEvent) => void
  onDragOver: (event: React.DragEvent) => void
  className?: string
}

export function CanvasArea({
  canvasRef,
  isReady,
  error,
  draggedComponent,
  onDrop,
  onDragOver,
  className
}: CanvasAreaProps) {
  const handleCanvasClick = useCallback((event: React.MouseEvent) => {
    // Handle canvas click for selection
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    
    console.log('Canvas clicked at:', { x, y })
    // TODO: Implement component selection logic
  }, [canvasRef])
  
  const handleCanvasDoubleClick = useCallback((event: React.MouseEvent) => {
    // Handle double-click for editing
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    
    console.log('Canvas double-clicked at:', { x, y })
    // TODO: Implement component editing logic
  }, [canvasRef])
  
  return (
    <div className={cn("flex-1 flex items-center justify-center bg-muted/20 p-4", className)}>
      <div className="relative">
        <canvas
          ref={canvasRef}
          className={cn(
            "border rounded-lg shadow-lg bg-white transition-all",
            draggedComponent && "ring-2 ring-primary ring-opacity-50"
          )}
          style={{ maxWidth: '100%', maxHeight: '100%' }}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onClick={handleCanvasClick}
          onDoubleClick={handleCanvasDoubleClick}
        />
        
        {/* Error State */}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
            <Card className="w-80">
              <CardHeader>
                <CardTitle className="text-destructive">Canvas Error</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{error}</p>
              </CardContent>
            </Card>
          </div>
        )}
        
        {/* Loading State */}
        {!isReady && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
            <div className="text-center space-y-2">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-muted-foreground">Initializing Canvas...</p>
            </div>
          </div>
        )}
        
        {/* Drop Zone Overlay */}
        {draggedComponent && (
          <div className="absolute inset-0 border-2 border-dashed border-primary rounded-lg bg-primary/5 flex items-center justify-center">
            <div className="text-center space-y-2">
              <draggedComponent.icon className="h-8 w-8 mx-auto text-primary" />
              <div>
                <p className="text-sm font-medium text-primary">Drop to create {draggedComponent.name}</p>
                <p className="text-xs text-muted-foreground">{draggedComponent.description}</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Canvas Overlay for Grid/Rulers */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Grid overlay would go here */}
          {/* Rulers would go here */}
          {/* Selection bounds would go here */}
        </div>
      </div>
    </div>
  )
}

export default CanvasArea
