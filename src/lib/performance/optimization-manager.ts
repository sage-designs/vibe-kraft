/**
 * Performance Optimization Manager
 * Handles object pooling, texture atlasing, LOD systems, and memory management
 */

export interface PoolableObject {
  reset(): void
  isActive(): boolean
  setActive(active: boolean): void
}

export interface LODLevel {
  distance: number
  quality: number
  enabled: boolean
}

export interface TextureAtlasConfig {
  id: string
  width: number
  height: number
  padding: number
  format: string
}

export interface PerformanceMetrics {
  fps: number
  frameTime: number
  memoryUsage: number
  drawCalls: number
  triangles: number
  activeObjects: number
  pooledObjects: number
}

export class ObjectPool<T extends PoolableObject> {
  private pool: T[] = []
  private active: T[] = []
  private factory: () => T
  private maxSize: number

  constructor(factory: () => T, initialSize: number = 10, maxSize: number = 100) {
    this.factory = factory
    this.maxSize = maxSize

    // Pre-populate pool
    for (let i = 0; i < initialSize; i++) {
      const obj = this.factory()
      obj.setActive(false)
      this.pool.push(obj)
    }
  }

  acquire(): T | null {
    let obj: T

    if (this.pool.length > 0) {
      obj = this.pool.pop()!
    } else if (this.active.length < this.maxSize) {
      obj = this.factory()
    } else {
      return null // Pool exhausted
    }

    obj.reset()
    obj.setActive(true)
    this.active.push(obj)
    return obj
  }

  release(obj: T): void {
    const index = this.active.indexOf(obj)
    if (index > -1) {
      this.active.splice(index, 1)
      obj.setActive(false)
      this.pool.push(obj)
    }
  }

  releaseAll(): void {
    this.active.forEach(obj => {
      obj.setActive(false)
      this.pool.push(obj)
    })
    this.active.length = 0
  }

  getActiveCount(): number {
    return this.active.length
  }

  getPooledCount(): number {
    return this.pool.length
  }

  getTotalCount(): number {
    return this.active.length + this.pool.length
  }

  cleanup(): void {
    // Remove inactive objects from pool if it's too large
    const targetSize = Math.floor(this.maxSize * 0.5)
    while (this.pool.length > targetSize) {
      this.pool.pop()
    }
  }
}

export class LODManager {
  private lodLevels: LODLevel[] = []
  private currentLOD: number = 0
  private cameraPosition: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 }

  constructor() {
    // Default LOD levels
    this.lodLevels = [
      { distance: 0, quality: 1.0, enabled: true },     // High quality
      { distance: 100, quality: 0.7, enabled: true },   // Medium quality
      { distance: 300, quality: 0.4, enabled: true },   // Low quality
      { distance: 500, quality: 0.1, enabled: true }    // Very low quality
    ]
  }

  addLODLevel(level: LODLevel): void {
    this.lodLevels.push(level)
    this.lodLevels.sort((a, b) => a.distance - b.distance)
  }

  updateCameraPosition(x: number, y: number, z: number): void {
    this.cameraPosition = { x, y, z }
  }

  getLODForDistance(distance: number): LODLevel {
    for (let i = this.lodLevels.length - 1; i >= 0; i--) {
      const level = this.lodLevels[i]
      if (level.enabled && distance >= level.distance) {
        return level
      }
    }
    return this.lodLevels[0] // Fallback to highest quality
  }

  getLODForObject(objectPosition: { x: number; y: number; z: number }): LODLevel {
    const distance = this.calculateDistance(this.cameraPosition, objectPosition)
    return this.getLODForDistance(distance)
  }

  private calculateDistance(pos1: { x: number; y: number; z: number }, pos2: { x: number; y: number; z: number }): number {
    const dx = pos2.x - pos1.x
    const dy = pos2.y - pos1.y
    const dz = pos2.z - pos1.z
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }

  setLODEnabled(index: number, enabled: boolean): void {
    if (index >= 0 && index < this.lodLevels.length) {
      this.lodLevels[index].enabled = enabled
    }
  }

  getCurrentLOD(): number {
    return this.currentLOD
  }

  getLODLevels(): LODLevel[] {
    return [...this.lodLevels]
  }
}

export class TextureAtlasManager {
  private atlases: Map<string, HTMLCanvasElement> = new Map()
  private atlasContexts: Map<string, CanvasRenderingContext2D> = new Map()
  private texturePositions: Map<string, { x: number; y: number; width: number; height: number; atlas: string }> = new Map()
  private freeSpaces: Map<string, { x: number; y: number; width: number; height: number }[]> = new Map()

  createAtlas(config: TextureAtlasConfig): HTMLCanvasElement {
    const canvas = document.createElement('canvas')
    canvas.width = config.width
    canvas.height = config.height

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Failed to create 2D context for texture atlas')
    }

    this.atlases.set(config.id, canvas)
    this.atlasContexts.set(config.id, ctx)
    this.freeSpaces.set(config.id, [{ x: 0, y: 0, width: config.width, height: config.height }])

    return canvas
  }

  addTexture(atlasId: string, textureId: string, image: HTMLImageElement | HTMLCanvasElement, padding: number = 2): boolean {
    const ctx = this.atlasContexts.get(atlasId)
    const freeSpaces = this.freeSpaces.get(atlasId)

    if (!ctx || !freeSpaces) return false

    const requiredWidth = image.width + padding * 2
    const requiredHeight = image.height + padding * 2

    // Find suitable free space
    for (let i = 0; i < freeSpaces.length; i++) {
      const space = freeSpaces[i]
      
      if (space.width >= requiredWidth && space.height >= requiredHeight) {
        // Draw texture to atlas
        ctx.drawImage(image, space.x + padding, space.y + padding)

        // Store texture position
        this.texturePositions.set(textureId, {
          x: space.x + padding,
          y: space.y + padding,
          width: image.width,
          height: image.height,
          atlas: atlasId
        })

        // Update free spaces
        this.updateFreeSpaces(freeSpaces, i, space, requiredWidth, requiredHeight)
        return true
      }
    }

    return false // No space available
  }

  private updateFreeSpaces(
    freeSpaces: { x: number; y: number; width: number; height: number }[],
    usedIndex: number,
    usedSpace: { x: number; y: number; width: number; height: number },
    usedWidth: number,
    usedHeight: number
  ): void {
    // Remove used space
    freeSpaces.splice(usedIndex, 1)

    // Add remaining spaces
    const rightSpace = {
      x: usedSpace.x + usedWidth,
      y: usedSpace.y,
      width: usedSpace.width - usedWidth,
      height: usedHeight
    }

    const bottomSpace = {
      x: usedSpace.x,
      y: usedSpace.y + usedHeight,
      width: usedSpace.width,
      height: usedSpace.height - usedHeight
    }

    if (rightSpace.width > 0 && rightSpace.height > 0) {
      freeSpaces.push(rightSpace)
    }

    if (bottomSpace.width > 0 && bottomSpace.height > 0) {
      freeSpaces.push(bottomSpace)
    }
  }

  getTexturePosition(textureId: string): { x: number; y: number; width: number; height: number; atlas: string } | undefined {
    return this.texturePositions.get(textureId)
  }

  getAtlas(atlasId: string): HTMLCanvasElement | undefined {
    return this.atlases.get(atlasId)
  }

  getTextureUVs(textureId: string): { u1: number; v1: number; u2: number; v2: number } | undefined {
    const position = this.texturePositions.get(textureId)
    if (!position) return undefined

    const atlas = this.atlases.get(position.atlas)
    if (!atlas) return undefined

    return {
      u1: position.x / atlas.width,
      v1: position.y / atlas.height,
      u2: (position.x + position.width) / atlas.width,
      v2: (position.y + position.height) / atlas.height
    }
  }

  removeTexture(textureId: string): void {
    this.texturePositions.delete(textureId)
    // Note: This doesn't reclaim space in the atlas - would need defragmentation
  }

  clear(atlasId: string): void {
    const ctx = this.atlasContexts.get(atlasId)
    const atlas = this.atlases.get(atlasId)
    
    if (ctx && atlas) {
      ctx.clearRect(0, 0, atlas.width, atlas.height)
      this.freeSpaces.set(atlasId, [{ x: 0, y: 0, width: atlas.width, height: atlas.height }])
    }

    // Remove all texture positions for this atlas
    this.texturePositions.forEach((position, textureId) => {
      if (position.atlas === atlasId) {
        this.texturePositions.delete(textureId)
      }
    })
  }
}

export class MemoryManager {
  private memoryUsage: number = 0
  private maxMemoryUsage: number = 100 * 1024 * 1024 // 100MB default
  private allocatedObjects: Map<string, { size: number; timestamp: number }> = new Map()
  private gcThreshold: number = 0.8 // Trigger cleanup at 80% usage

  constructor(maxMemoryMB: number = 100) {
    this.maxMemoryUsage = maxMemoryMB * 1024 * 1024
  }

  allocate(id: string, size: number): boolean {
    if (this.memoryUsage + size > this.maxMemoryUsage) {
      this.triggerGarbageCollection()
      
      if (this.memoryUsage + size > this.maxMemoryUsage) {
        return false // Still not enough memory
      }
    }

    this.allocatedObjects.set(id, { size, timestamp: Date.now() })
    this.memoryUsage += size
    return true
  }

  deallocate(id: string): void {
    const obj = this.allocatedObjects.get(id)
    if (obj) {
      this.memoryUsage -= obj.size
      this.allocatedObjects.delete(id)
    }
  }

  getMemoryUsage(): number {
    return this.memoryUsage
  }

  getMemoryUsagePercent(): number {
    return (this.memoryUsage / this.maxMemoryUsage) * 100
  }

  triggerGarbageCollection(): void {
    const now = Date.now()
    const maxAge = 60000 // 1 minute

    // Remove old objects
    this.allocatedObjects.forEach((obj, id) => {
      if (now - obj.timestamp > maxAge) {
        this.deallocate(id)
      }
    })
  }

  shouldTriggerGC(): boolean {
    return this.getMemoryUsagePercent() > this.gcThreshold * 100
  }

  setMaxMemory(maxMemoryMB: number): void {
    this.maxMemoryUsage = maxMemoryMB * 1024 * 1024
  }

  getStats(): { used: number; max: number; percent: number; objects: number } {
    return {
      used: this.memoryUsage,
      max: this.maxMemoryUsage,
      percent: this.getMemoryUsagePercent(),
      objects: this.allocatedObjects.size
    }
  }
}

export class PerformanceMonitor {
  private frameCount: number = 0
  private lastTime: number = 0
  private fps: number = 0
  private frameTime: number = 0
  private drawCalls: number = 0
  private triangles: number = 0
  private updateInterval: number = 1000 // Update every second

  constructor() {
    this.lastTime = performance.now()
  }

  startFrame(): void {
    this.frameCount++
    this.drawCalls = 0
    this.triangles = 0
  }

  endFrame(): void {
    const currentTime = performance.now()
    this.frameTime = currentTime - this.lastTime

    if (currentTime - this.lastTime >= this.updateInterval) {
      this.fps = (this.frameCount * 1000) / (currentTime - this.lastTime)
      this.frameCount = 0
      this.lastTime = currentTime
    }
  }

  addDrawCall(triangleCount: number = 0): void {
    this.drawCalls++
    this.triangles += triangleCount
  }

  getMetrics(): PerformanceMetrics {
    return {
      fps: Math.round(this.fps),
      frameTime: Math.round(this.frameTime * 100) / 100,
      memoryUsage: this.getMemoryUsage(),
      drawCalls: this.drawCalls,
      triangles: this.triangles,
      activeObjects: 0, // To be set by external systems
      pooledObjects: 0  // To be set by external systems
    }
  }

  private getMemoryUsage(): number {
    if ('memory' in performance) {
      return (performance as any).memory.usedJSHeapSize / 1024 / 1024 // MB
    }
    return 0
  }

  reset(): void {
    this.frameCount = 0
    this.lastTime = performance.now()
    this.fps = 0
    this.frameTime = 0
  }
}

export class OptimizationManager {
  public objectPools: Map<string, ObjectPool<any>> = new Map()
  public lodManager: LODManager
  public textureAtlas: TextureAtlasManager
  public memoryManager: MemoryManager
  public performanceMonitor: PerformanceMonitor

  constructor(maxMemoryMB: number = 100) {
    this.lodManager = new LODManager()
    this.textureAtlas = new TextureAtlasManager()
    this.memoryManager = new MemoryManager(maxMemoryMB)
    this.performanceMonitor = new PerformanceMonitor()
  }

  createObjectPool<T extends PoolableObject>(name: string, factory: () => T, initialSize: number = 10, maxSize: number = 100): ObjectPool<T> {
    const pool = new ObjectPool(factory, initialSize, maxSize)
    this.objectPools.set(name, pool)
    return pool
  }

  getObjectPool<T extends PoolableObject>(name: string): ObjectPool<T> | undefined {
    return this.objectPools.get(name)
  }

  update(): void {
    this.performanceMonitor.startFrame()
    
    // Trigger garbage collection if needed
    if (this.memoryManager.shouldTriggerGC()) {
      this.memoryManager.triggerGarbageCollection()
    }

    // Cleanup object pools
    this.objectPools.forEach(pool => pool.cleanup())
  }

  getPerformanceMetrics(): PerformanceMetrics {
    const metrics = this.performanceMonitor.getMetrics()
    
    // Add pool statistics
    let totalActive = 0
    let totalPooled = 0
    this.objectPools.forEach(pool => {
      totalActive += pool.getActiveCount()
      totalPooled += pool.getPooledCount()
    })

    metrics.activeObjects = totalActive
    metrics.pooledObjects = totalPooled

    return metrics
  }

  destroy(): void {
    this.objectPools.clear()
  }
}
