/**
 * Advanced Media Integration System
 * Handles video textures, audio-reactive visualizations, image masking, and SVG animations
 */

export interface VideoTextureConfig {
  id: string
  videoElement: HTMLVideoElement
  autoPlay: boolean
  loop: boolean
  muted: boolean
  crossOrigin?: string
}

export interface AudioVisualizationConfig {
  id: string
  audioElement: HTMLAudioElement | MediaStream
  fftSize: number
  smoothingTimeConstant: number
  minDecibels: number
  maxDecibels: number
}

export interface ImageMaskConfig {
  id: string
  sourceImage: HTMLImageElement | HTMLCanvasElement
  maskImage: HTMLImageElement | HTMLCanvasElement
  blendMode: 'multiply' | 'screen' | 'overlay' | 'soft-light' | 'hard-light'
  opacity: number
}

export interface SVGAnimationConfig {
  id: string
  svgElement: SVGElement
  animationType: 'morph' | 'path' | 'transform' | 'color'
  duration: number
  easing: string
  loop: boolean
}

export class VideoTextureManager {
  private videoTextures: Map<string, WebGLTexture> = new Map()
  private videoElements: Map<string, HTMLVideoElement> = new Map()
  private gl: WebGLRenderingContext
  private updateCallbacks: Map<string, Function[]> = new Map()

  constructor(gl: WebGLRenderingContext) {
    this.gl = gl
  }

  createVideoTexture(config: VideoTextureConfig): WebGLTexture {
    const gl = this.gl
    const texture = gl.createTexture()
    
    if (!texture) {
      throw new Error('Failed to create video texture')
    }

    // Configure video element
    const video = config.videoElement
    video.autoplay = config.autoPlay
    video.loop = config.loop
    video.muted = config.muted
    if (config.crossOrigin) {
      video.crossOrigin = config.crossOrigin
    }

    // Setup texture
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    // Initial texture data
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]))

    this.videoTextures.set(config.id, texture)
    this.videoElements.set(config.id, video)

    // Setup video event listeners
    video.addEventListener('loadeddata', () => {
      this.updateVideoTexture(config.id)
    })

    video.addEventListener('timeupdate', () => {
      this.updateVideoTexture(config.id)
      this.emit(config.id, 'timeupdate', video.currentTime)
    })

    return texture
  }

  updateVideoTexture(id: string): void {
    const gl = this.gl
    const texture = this.videoTextures.get(id)
    const video = this.videoElements.get(id)

    if (!texture || !video || video.readyState < 2) return

    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
  }

  updateAllVideoTextures(): void {
    this.videoTextures.forEach((_, id) => {
      this.updateVideoTexture(id)
    })
  }

  playVideo(id: string): Promise<void> {
    const video = this.videoElements.get(id)
    if (video) {
      return video.play()
    }
    return Promise.reject('Video not found')
  }

  pauseVideo(id: string): void {
    const video = this.videoElements.get(id)
    if (video) {
      video.pause()
    }
  }

  seekVideo(id: string, time: number): void {
    const video = this.videoElements.get(id)
    if (video) {
      video.currentTime = time
    }
  }

  setVideoVolume(id: string, volume: number): void {
    const video = this.videoElements.get(id)
    if (video) {
      video.volume = Math.max(0, Math.min(1, volume))
    }
  }

  getVideoTexture(id: string): WebGLTexture | undefined {
    return this.videoTextures.get(id)
  }

  on(id: string, event: string, callback: Function): void {
    const key = `${id}-${event}`
    if (!this.updateCallbacks.has(key)) {
      this.updateCallbacks.set(key, [])
    }
    this.updateCallbacks.get(key)!.push(callback)
  }

  private emit(id: string, event: string, ...args: any[]): void {
    const key = `${id}-${event}`
    const callbacks = this.updateCallbacks.get(key)
    if (callbacks) {
      callbacks.forEach(callback => callback(...args))
    }
  }

  destroy(): void {
    const gl = this.gl
    this.videoTextures.forEach(texture => gl.deleteTexture(texture))
    this.videoTextures.clear()
    this.videoElements.clear()
    this.updateCallbacks.clear()
  }
}

export class AudioVisualizationManager {
  private audioContext: AudioContext
  private analyzers: Map<string, AnalyserNode> = new Map()
  private audioSources: Map<string, MediaElementAudioSourceNode | MediaStreamAudioSourceNode> = new Map()
  private frequencyData: Map<string, Uint8Array> = new Map()
  private timeData: Map<string, Uint8Array> = new Map()

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
  }

  createAudioVisualization(config: AudioVisualizationConfig): AnalyserNode {
    const analyzer = this.audioContext.createAnalyser()
    analyzer.fftSize = config.fftSize
    analyzer.smoothingTimeConstant = config.smoothingTimeConstant
    analyzer.minDecibels = config.minDecibels
    analyzer.maxDecibels = config.maxDecibels

    let source: MediaElementAudioSourceNode | MediaStreamAudioSourceNode

    if (config.audioElement instanceof HTMLAudioElement) {
      source = this.audioContext.createMediaElementSource(config.audioElement)
    } else {
      source = this.audioContext.createMediaStreamSource(config.audioElement)
    }

    source.connect(analyzer)
    analyzer.connect(this.audioContext.destination)

    this.analyzers.set(config.id, analyzer)
    this.audioSources.set(config.id, source)

    // Initialize data arrays
    const frequencyData = new Uint8Array(analyzer.frequencyBinCount)
    const timeData = new Uint8Array(analyzer.fftSize)
    this.frequencyData.set(config.id, frequencyData)
    this.timeData.set(config.id, timeData)

    return analyzer
  }

  getFrequencyData(id: string): Uint8Array | undefined {
    const analyzer = this.analyzers.get(id)
    const data = this.frequencyData.get(id)
    
    if (analyzer && data) {
      analyzer.getByteFrequencyData(data)
      return data
    }
    return undefined
  }

  getTimeData(id: string): Uint8Array | undefined {
    const analyzer = this.analyzers.get(id)
    const data = this.timeData.get(id)
    
    if (analyzer && data) {
      analyzer.getByteTimeDomainData(data)
      return data
    }
    return undefined
  }

  getAverageFrequency(id: string): number {
    const data = this.getFrequencyData(id)
    if (!data) return 0

    let sum = 0
    for (let i = 0; i < data.length; i++) {
      sum += data[i]
    }
    return sum / data.length / 255
  }

  getFrequencyRange(id: string, startFreq: number, endFreq: number): number {
    const analyzer = this.analyzers.get(id)
    const data = this.getFrequencyData(id)
    
    if (!analyzer || !data) return 0

    const nyquist = this.audioContext.sampleRate / 2
    const startBin = Math.floor(startFreq / nyquist * analyzer.frequencyBinCount)
    const endBin = Math.floor(endFreq / nyquist * analyzer.frequencyBinCount)

    let sum = 0
    let count = 0
    for (let i = startBin; i <= endBin && i < data.length; i++) {
      sum += data[i]
      count++
    }

    return count > 0 ? sum / count / 255 : 0
  }

  getBassLevel(id: string): number {
    return this.getFrequencyRange(id, 20, 250)
  }

  getMidLevel(id: string): number {
    return this.getFrequencyRange(id, 250, 4000)
  }

  getTrebleLevel(id: string): number {
    return this.getFrequencyRange(id, 4000, 20000)
  }

  destroy(): void {
    this.audioSources.forEach(source => source.disconnect())
    this.analyzers.forEach(analyzer => analyzer.disconnect())
    this.audioContext.close()
    
    this.analyzers.clear()
    this.audioSources.clear()
    this.frequencyData.clear()
    this.timeData.clear()
  }
}

export class ImageMaskingManager {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private masks: Map<string, ImageMaskConfig> = new Map()

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('2D context not supported')
    }
    this.ctx = ctx
  }

  createMask(config: ImageMaskConfig): void {
    this.masks.set(config.id, config)
  }

  applyMask(id: string): HTMLCanvasElement | null {
    const config = this.masks.get(id)
    if (!config) return null

    const { sourceImage, maskImage, blendMode, opacity } = config

    // Create temporary canvas for masking operation
    const tempCanvas = document.createElement('canvas')
    const tempCtx = tempCanvas.getContext('2d')
    if (!tempCtx) return null

    tempCanvas.width = sourceImage.width || (sourceImage as HTMLCanvasElement).width
    tempCanvas.height = sourceImage.height || (sourceImage as HTMLCanvasElement).height

    // Draw source image
    tempCtx.globalAlpha = opacity
    tempCtx.drawImage(sourceImage, 0, 0)

    // Apply mask with blend mode
    tempCtx.globalCompositeOperation = blendMode
    tempCtx.drawImage(maskImage, 0, 0, tempCanvas.width, tempCanvas.height)

    return tempCanvas
  }

  updateMask(id: string, updates: Partial<ImageMaskConfig>): void {
    const config = this.masks.get(id)
    if (config) {
      Object.assign(config, updates)
    }
  }

  removeMask(id: string): void {
    this.masks.delete(id)
  }

  getAllMasks(): ImageMaskConfig[] {
    return Array.from(this.masks.values())
  }
}

export class SVGAnimationManager {
  private animations: Map<string, SVGAnimationConfig> = new Map()
  private activeAnimations: Map<string, Animation> = new Map()

  createSVGAnimation(config: SVGAnimationConfig): void {
    this.animations.set(config.id, config)
  }

  playAnimation(id: string): void {
    const config = this.animations.get(id)
    if (!config) return

    const { svgElement, animationType, duration, easing, loop } = config

    let keyframes: Keyframe[] = []
    let options: KeyframeAnimationOptions = {
      duration: duration * 1000,
      easing,
      iterations: loop ? Infinity : 1
    }

    switch (animationType) {
      case 'morph':
        // SVG path morphing
        const paths = svgElement.querySelectorAll('path')
        if (paths.length >= 2) {
          keyframes = [
            { d: paths[0].getAttribute('d') || '' },
            { d: paths[1].getAttribute('d') || '' }
          ]
        }
        break

      case 'path':
        // Path drawing animation
        const pathElement = svgElement.querySelector('path')
        if (pathElement) {
          const pathLength = pathElement.getTotalLength()
          pathElement.style.strokeDasharray = pathLength.toString()
          keyframes = [
            { strokeDashoffset: pathLength },
            { strokeDashoffset: 0 }
          ]
        }
        break

      case 'transform':
        // Transform animations
        keyframes = [
          { transform: 'scale(1) rotate(0deg)' },
          { transform: 'scale(1.2) rotate(360deg)' }
        ]
        break

      case 'color':
        // Color animations
        keyframes = [
          { fill: '#ff0000' },
          { fill: '#00ff00' },
          { fill: '#0000ff' }
        ]
        break
    }

    if (keyframes.length > 0) {
      const animation = svgElement.animate(keyframes, options)
      this.activeAnimations.set(id, animation)
    }
  }

  pauseAnimation(id: string): void {
    const animation = this.activeAnimations.get(id)
    if (animation) {
      animation.pause()
    }
  }

  stopAnimation(id: string): void {
    const animation = this.activeAnimations.get(id)
    if (animation) {
      animation.cancel()
      this.activeAnimations.delete(id)
    }
  }

  updateAnimation(id: string, updates: Partial<SVGAnimationConfig>): void {
    const config = this.animations.get(id)
    if (config) {
      Object.assign(config, updates)
    }
  }

  removeAnimation(id: string): void {
    this.stopAnimation(id)
    this.animations.delete(id)
  }

  destroy(): void {
    this.activeAnimations.forEach(animation => animation.cancel())
    this.activeAnimations.clear()
    this.animations.clear()
  }
}

export class MediaIntegrationSystem {
  public videoManager: VideoTextureManager
  public audioManager: AudioVisualizationManager
  public maskingManager: ImageMaskingManager
  public svgManager: SVGAnimationManager

  constructor(gl: WebGLRenderingContext, canvas: HTMLCanvasElement) {
    this.videoManager = new VideoTextureManager(gl)
    this.audioManager = new AudioVisualizationManager()
    this.maskingManager = new ImageMaskingManager(canvas)
    this.svgManager = new SVGAnimationManager()
  }

  update(): void {
    this.videoManager.updateAllVideoTextures()
  }

  destroy(): void {
    this.videoManager.destroy()
    this.audioManager.destroy()
    this.svgManager.destroy()
  }
}
