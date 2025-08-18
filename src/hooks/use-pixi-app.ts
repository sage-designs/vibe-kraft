/**
 * Custom hook for managing PixiJS Application lifecycle and integration
 * Provides a clean interface for PixiJS app management with React
 */

import { useRef, useEffect, useState, useCallback } from 'react'
import { Application, Container } from 'pixi.js'
import { useEditorStore } from '@/stores/editor-store'

export interface PixiAppConfig {
  width?: number
  height?: number
  backgroundColor?: number
  antialias?: boolean
  resolution?: number
  autoDensity?: boolean
  powerPreference?: 'default' | 'high-performance' | 'low-power'
  preserveDrawingBuffer?: boolean
}

export interface PixiAppHookReturn {
  app: Application | null
  canvas: HTMLCanvasElement | null
  stage: Container | null
  isReady: boolean
  error: string | null
  
  // Lifecycle methods
  initialize: (canvas: HTMLCanvasElement, config?: PixiAppConfig) => Promise<void>
  destroy: () => void
  resize: (width: number, height: number) => void
  
  // Performance monitoring
  fps: number
  renderTime: number
  
  // Utility methods
  addToStage: (child: Container) => void
  removeFromStage: (child: Container) => void
  clearStage: () => void
  screenshot: () => Promise<string>
}

const defaultConfig: PixiAppConfig = {
  width: 1024,
  height: 768,
  backgroundColor: 0x1a1a2e,
  antialias: true,
  resolution: window.devicePixelRatio || 1,
  autoDensity: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: false
}

export function usePixiApp(): PixiAppHookReturn {
  const appRef = useRef<Application | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fps, setFps] = useState(60)
  const [renderTime, setRenderTime] = useState(0)
  
  // Get editor store actions for performance monitoring
  const updatePerformanceMetrics = useEditorStore(state => state.updatePerformanceMetrics)
  const setCanvasSize = useEditorStore(state => state.setCanvasSize)
  
  const initialize = useCallback(async (canvas: HTMLCanvasElement, config: PixiAppConfig = {}) => {
    try {
      setError(null)
      setIsReady(false)
      
      // Destroy existing app if any
      if (appRef.current) {
        appRef.current.destroy(true, { children: true, texture: true })
      }
      
      const finalConfig = { ...defaultConfig, ...config }
      const app = new Application()
      
      await app.init({
        canvas,
        ...finalConfig
      })
      
      appRef.current = app
      canvasRef.current = canvas
      
      // Update editor store with canvas size
      setCanvasSize({ width: finalConfig.width!, height: finalConfig.height! })
      
      // Set up performance monitoring
      setupPerformanceMonitoring(app)
      
      setIsReady(true)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize PixiJS application'
      setError(errorMessage)
      console.error('PixiJS initialization error:', err)
    }
  }, [setCanvasSize])
  
  const destroy = useCallback(() => {
    if (appRef.current) {
      appRef.current.destroy(true, { children: true, texture: true })
      appRef.current = null
      canvasRef.current = null
      setIsReady(false)
      setError(null)
    }
  }, [])
  
  const resize = useCallback((width: number, height: number) => {
    if (appRef.current) {
      appRef.current.renderer.resize(width, height)
      setCanvasSize({ width, height })
    }
  }, [setCanvasSize])
  
  const addToStage = useCallback((child: Container) => {
    if (appRef.current) {
      appRef.current.stage.addChild(child)
    }
  }, [])
  
  const removeFromStage = useCallback((child: Container) => {
    if (appRef.current) {
      appRef.current.stage.removeChild(child)
    }
  }, [])
  
  const clearStage = useCallback(() => {
    if (appRef.current) {
      appRef.current.stage.removeChildren()
    }
  }, [])
  
  const screenshot = useCallback(async (): Promise<string> => {
    if (!appRef.current) {
      throw new Error('PixiJS application not initialized')
    }
    
    try {
      const canvas = appRef.current.canvas as HTMLCanvasElement
      return canvas.toDataURL('image/png')
    } catch (err) {
      throw new Error('Failed to capture screenshot')
    }
  }, [])
  
  const setupPerformanceMonitoring = useCallback((app: Application) => {
    let frameCount = 0
    let lastTime = performance.now()
    let renderStartTime = 0
    
    // FPS monitoring
    app.ticker.add(() => {
      frameCount++
      const currentTime = performance.now()
      
      if (currentTime - lastTime >= 1000) {
        const currentFps = Math.round(frameCount * 1000 / (currentTime - lastTime))
        setFps(currentFps)
        frameCount = 0
        lastTime = currentTime
      }
    })
    
    // Render time monitoring
    const originalRender = app.renderer.render.bind(app.renderer)
    app.renderer.render = function(displayObject, options) {
      renderStartTime = performance.now()
      const result = originalRender(displayObject, options)
      const currentRenderTime = performance.now() - renderStartTime
      setRenderTime(currentRenderTime)
      return result
    }
    
    // Update editor store with metrics
    const updateMetrics = () => {
      const memoryUsage = (performance as any).memory?.usedJSHeapSize || 0
      updatePerformanceMetrics({
        fps,
        renderTime,
        memoryUsage: memoryUsage / 1024 / 1024 // Convert to MB
      })
    }
    
    // Update metrics every second
    const metricsInterval = setInterval(updateMetrics, 1000)
    
    // Clean up interval when app is destroyed
    app.onDestroy.add(() => {
      clearInterval(metricsInterval)
    })
  }, [fps, renderTime, updatePerformanceMetrics])
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      destroy()
    }
  }, [destroy])
  
  return {
    app: appRef.current,
    canvas: canvasRef.current,
    stage: appRef.current?.stage || null,
    isReady,
    error,
    
    initialize,
    destroy,
    resize,
    
    fps,
    renderTime,
    
    addToStage,
    removeFromStage,
    clearStage,
    screenshot
  }
}

// Hook for accessing the current PixiJS app context
export function usePixiAppContext() {
  const app = useEditorStore(state => state.components)
  
  if (!app) {
    throw new Error('usePixiAppContext must be used within a PixiJS application context')
  }
  
  return app
}

// Hook for managing PixiJS filters
export function usePixiFilters() {
  const [filters, setFilters] = useState<any[]>([])
  
  const addFilter = useCallback((filter: any) => {
    setFilters(prev => [...prev, filter])
  }, [])
  
  const removeFilter = useCallback((filter: any) => {
    setFilters(prev => prev.filter(f => f !== filter))
  }, [])
  
  const clearFilters = useCallback(() => {
    setFilters([])
  }, [])
  
  const updateFilter = useCallback((index: number, properties: Record<string, any>) => {
    setFilters(prev => {
      const newFilters = [...prev]
      if (newFilters[index]) {
        Object.assign(newFilters[index], properties)
      }
      return newFilters
    })
  }, [])
  
  return {
    filters,
    addFilter,
    removeFilter,
    clearFilters,
    updateFilter
  }
}

// Hook for managing PixiJS animations
export function usePixiAnimation() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  
  const play = useCallback(() => {
    setIsPlaying(true)
  }, [])
  
  const pause = useCallback(() => {
    setIsPlaying(false)
  }, [])
  
  const stop = useCallback(() => {
    setIsPlaying(false)
    setCurrentTime(0)
  }, [])
  
  const seek = useCallback((time: number) => {
    setCurrentTime(Math.max(0, Math.min(time, duration)))
  }, [duration])
  
  return {
    isPlaying,
    currentTime,
    duration,
    play,
    pause,
    stop,
    seek,
    setDuration
  }
}

// Hook for managing PixiJS assets
export function usePixiAssets() {
  const [loadedAssets, setLoadedAssets] = useState<Map<string, any>>(new Map())
  const [loadingAssets, setLoadingAssets] = useState<Set<string>>(new Set())
  const [errors, setErrors] = useState<Map<string, string>>(new Map())
  
  const loadAsset = useCallback(async (url: string, alias?: string) => {
    const key = alias || url
    
    if (loadedAssets.has(key)) {
      return loadedAssets.get(key)
    }
    
    setLoadingAssets(prev => new Set(prev).add(key))
    setErrors(prev => {
      const newErrors = new Map(prev)
      newErrors.delete(key)
      return newErrors
    })
    
    try {
      // This would use PIXI.Assets.load in a real implementation
      const asset = await new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = url
      })
      
      setLoadedAssets(prev => new Map(prev).set(key, asset))
      setLoadingAssets(prev => {
        const newSet = new Set(prev)
        newSet.delete(key)
        return newSet
      })
      
      return asset
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load asset'
      setErrors(prev => new Map(prev).set(key, errorMessage))
      setLoadingAssets(prev => {
        const newSet = new Set(prev)
        newSet.delete(key)
        return newSet
      })
      throw error
    }
  }, [loadedAssets])
  
  const unloadAsset = useCallback((key: string) => {
    setLoadedAssets(prev => {
      const newMap = new Map(prev)
      newMap.delete(key)
      return newMap
    })
    setErrors(prev => {
      const newMap = new Map(prev)
      newMap.delete(key)
      return newMap
    })
  }, [])
  
  const getAsset = useCallback((key: string) => {
    return loadedAssets.get(key)
  }, [loadedAssets])
  
  const isLoading = useCallback((key: string) => {
    return loadingAssets.has(key)
  }, [loadingAssets])
  
  const getError = useCallback((key: string) => {
    return errors.get(key)
  }, [errors])
  
  return {
    loadedAssets: Array.from(loadedAssets.entries()),
    loadAsset,
    unloadAsset,
    getAsset,
    isLoading,
    getError
  }
}
