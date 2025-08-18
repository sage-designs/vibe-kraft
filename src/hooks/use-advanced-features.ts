/**
 * Advanced Features Integration Hook
 * Manages timeline animations, particle systems, effects, and interactions
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { useEditorStore } from '@/stores/editor-store'
import { timelineEngine } from '@/lib/animation/timeline-engine'
import { ParticleSystem } from '@/lib/animation/particle-system'
import { InteractionManager } from '@/lib/interaction/interaction-manager'
import { OptimizationManager } from '@/lib/performance/optimization-manager'
import { MediaIntegrationSystem } from '@/lib/media/media-integration'
import type { Container } from 'pixi.js'

export interface AdvancedFeaturesConfig {
  enableTimeline: boolean
  enableParticles: boolean
  enableEffects: boolean
  enableInteractions: boolean
  enablePerformanceMonitoring: boolean
}

export function useAdvancedFeatures(
  canvas: HTMLCanvasElement | null,
  pixiContainer: Container | null,
  config: AdvancedFeaturesConfig = {
    enableTimeline: true,
    enableParticles: true,
    enableEffects: true,
    enableInteractions: true,
    enablePerformanceMonitoring: true
  }
) {
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // System references
  const particleSystemRef = useRef<ParticleSystem | null>(null)
  const interactionManagerRef = useRef<InteractionManager | null>(null)
  const optimizationManagerRef = useRef<OptimizationManager | null>(null)
  const mediaSystemRef = useRef<MediaIntegrationSystem | null>(null)
  
  // Performance metrics
  const [performanceMetrics, setPerformanceMetrics] = useState({
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    drawCalls: 0,
    triangles: 0,
    activeObjects: 0,
    pooledObjects: 0
  })

  const { advancedFeatures, toggleAdvancedFeature } = useEditorStore()

  // Initialize systems
  const initializeSystems = useCallback(async () => {
    if (!canvas || !pixiContainer) return

    try {
      setError(null)

      // Initialize Timeline Engine
      if (config.enableTimeline) {
        // Timeline engine is a singleton, already initialized
        console.log('Timeline engine ready')
      }

      // Initialize Particle System
      if (config.enableParticles && !particleSystemRef.current) {
        particleSystemRef.current = new ParticleSystem(pixiContainer)
        console.log('Particle system initialized')
      }

      // Initialize Interaction Manager
      if (config.enableInteractions && !interactionManagerRef.current) {
        interactionManagerRef.current = new InteractionManager(canvas, {
          enableMouse: true,
          enableTouch: true,
          enableGestures: true,
          enableHotspots: true
        })

        // Setup interaction event listeners
        interactionManagerRef.current.on('tap', (event) => {
          console.log('Advanced tap detected:', event.position)
        })

        interactionManagerRef.current.on('swipe', (event) => {
          console.log('Advanced swipe detected:', event.direction, event.distance)
        })

        interactionManagerRef.current.on('pinch', (event) => {
          console.log('Advanced pinch detected:', event.scale)
        })

        console.log('Interaction manager initialized')
      }

      // Initialize Performance Optimization
      if (config.enablePerformanceMonitoring && !optimizationManagerRef.current) {
        optimizationManagerRef.current = new OptimizationManager(200) // 200MB limit
        console.log('Optimization manager initialized')
      }

      // Initialize Media Integration System
      if (config.enableEffects && !mediaSystemRef.current && canvas.getContext('webgl')) {
        const gl = canvas.getContext('webgl') as WebGLRenderingContext
        mediaSystemRef.current = new MediaIntegrationSystem(gl, canvas)
        console.log('Media integration system initialized')
      }

      setIsInitialized(true)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize advanced features'
      setError(errorMessage)
      console.error('Advanced features initialization error:', err)
    }
  }, [canvas, pixiContainer, config])

  // Performance monitoring loop
  useEffect(() => {
    if (!config.enablePerformanceMonitoring || !optimizationManagerRef.current) return

    const interval = setInterval(() => {
      if (optimizationManagerRef.current) {
        optimizationManagerRef.current.update()
        const metrics = optimizationManagerRef.current.getPerformanceMetrics()
        setPerformanceMetrics(metrics)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [config.enablePerformanceMonitoring])

  // Initialize when dependencies are ready
  useEffect(() => {
    if (canvas && pixiContainer && !isInitialized) {
      initializeSystems()
    }
  }, [canvas, pixiContainer, isInitialized, initializeSystems])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (particleSystemRef.current) {
        particleSystemRef.current.destroy()
        particleSystemRef.current = null
      }

      if (interactionManagerRef.current) {
        interactionManagerRef.current.destroy()
        interactionManagerRef.current = null
      }

      if (optimizationManagerRef.current) {
        optimizationManagerRef.current.destroy()
        optimizationManagerRef.current = null
      }

      if (mediaSystemRef.current) {
        mediaSystemRef.current.destroy()
        mediaSystemRef.current = null
      }

      timelineEngine.destroy()
    }
  }, [])

  // Timeline functions
  const createTimeline = useCallback((config: any) => {
    if (!advancedFeatures.timelineEnabled) {
      toggleAdvancedFeature('timelineEnabled', true)
    }
    return timelineEngine.createTimeline(config)
  }, [advancedFeatures.timelineEnabled, toggleAdvancedFeature])

  const playTimeline = useCallback((id: string) => {
    timelineEngine.play(id)
  }, [])

  const pauseTimeline = useCallback((id: string) => {
    timelineEngine.pause(id)
  }, [])

  const stopTimeline = useCallback((id: string) => {
    timelineEngine.stop(id)
  }, [])

  // Particle functions
  const addParticleEmitter = useCallback((id: string, config: any) => {
    if (!particleSystemRef.current) return null
    if (!advancedFeatures.particlesEnabled) {
      toggleAdvancedFeature('particlesEnabled', true)
    }
    return particleSystemRef.current.addEmitter(id, config)
  }, [advancedFeatures.particlesEnabled, toggleAdvancedFeature])

  const removeParticleEmitter = useCallback((id: string) => {
    if (!particleSystemRef.current) return
    particleSystemRef.current.removeEmitter(id)
  }, [])

  const updateParticleSystem = useCallback((deltaTime: number) => {
    if (!particleSystemRef.current) return
    particleSystemRef.current.update(deltaTime)
  }, [])

  // Interaction functions
  const addHotspot = useCallback((config: any) => {
    if (!interactionManagerRef.current) return
    if (!advancedFeatures.interactionsEnabled) {
      toggleAdvancedFeature('interactionsEnabled', true)
    }
    interactionManagerRef.current.addHotspot(config)
  }, [advancedFeatures.interactionsEnabled, toggleAdvancedFeature])

  const removeHotspot = useCallback((id: string) => {
    if (!interactionManagerRef.current) return
    interactionManagerRef.current.removeHotspot(id)
  }, [])

  // Effect functions
  const addVideoTexture = useCallback((config: any) => {
    if (!mediaSystemRef.current) return null
    if (!advancedFeatures.effectsEnabled) {
      toggleAdvancedFeature('effectsEnabled', true)
    }
    return mediaSystemRef.current.videoManager.createVideoTexture(config)
  }, [advancedFeatures.effectsEnabled, toggleAdvancedFeature])

  const createAudioVisualization = useCallback((config: any) => {
    if (!mediaSystemRef.current) return null
    return mediaSystemRef.current.audioManager.createAudioVisualization(config)
  }, [])

  // Performance functions
  const getPerformanceMetrics = useCallback(() => {
    return performanceMetrics
  }, [performanceMetrics])

  const createObjectPool = useCallback((name: string, factory: () => any, initialSize = 10, maxSize = 100) => {
    if (!optimizationManagerRef.current) return null
    return optimizationManagerRef.current.createObjectPool(name, factory, initialSize, maxSize)
  }, [])

  return {
    // State
    isInitialized,
    error,
    performanceMetrics,
    
    // System references
    particleSystem: particleSystemRef.current,
    interactionManager: interactionManagerRef.current,
    optimizationManager: optimizationManagerRef.current,
    mediaSystem: mediaSystemRef.current,
    
    // Timeline functions
    createTimeline,
    playTimeline,
    pauseTimeline,
    stopTimeline,
    
    // Particle functions
    addParticleEmitter,
    removeParticleEmitter,
    updateParticleSystem,
    
    // Interaction functions
    addHotspot,
    removeHotspot,
    
    // Effect functions
    addVideoTexture,
    createAudioVisualization,
    
    // Performance functions
    getPerformanceMetrics,
    createObjectPool,
    
    // Utility
    reinitialize: initializeSystems
  }
}
