'use client'

// Core PixiJS imports
import { Application, Assets, Container, Graphics, Sprite, Text, Texture } from 'pixi.js'

// React PixiJS imports
import { extend } from '@pixi/react'

// PixiJS Sound imports
import { sound, Sound, filters as soundFilters } from '@pixi/sound'

// PixiJS Layout imports
import '@pixi/layout'

// PixiJS UI imports
import * as UI from '@pixi/ui'

// PixiJS Filters imports
import * as filters from 'pixi-filters'

// Spine PixiJS imports
import { Spine } from '@esotericsoftware/spine-pixi-v8'

// Extend React PixiJS with all necessary components
extend({
  // Core PixiJS components
  Application,
  Container,
  Graphics,
  Sprite,
  Text,
  Texture,
  
  // PixiJS UI components
  Button: UI.Button,
  FancyButton: UI.FancyButton,
  Input: UI.Input,
  Slider: UI.Slider,
  CheckBox: UI.CheckBox,
  RadioGroup: UI.RadioGroup,
  ProgressBar: UI.ProgressBar,
  ScrollBox: UI.ScrollBox,
  List: UI.List,
  Select: UI.Select,
  Switcher: UI.Switcher,
  MaskedFrame: UI.MaskedFrame,
  
  // Spine components
  Spine,
})

// PixiJS Application configuration
export const defaultPixiConfig = {
  width: 800,
  height: 600,
  backgroundColor: 0x1099bb,
  antialias: true,
  autoDensity: true,
  resolution: window.devicePixelRatio || 1,
  powerPreference: 'high-performance' as WebGLPowerPreference,
  hello: false, // Disable PixiJS hello message
}

// Asset loading configuration
export const assetConfig = {
  basePath: '/assets/',
  defaultSearchParams: {
    'cache-bust': Date.now().toString()
  }
}

// Initialize PixiJS Sound
export function initializeSound() {
  // Configure sound settings
  sound.volumeAll = 0.7
  
  // Add global sound filters if needed
  const globalFilters = [
    new soundFilters.EqualizerFilter(),
    new soundFilters.ReverbFilter()
  ]
  
  // Apply global filters
  sound.filtersAll = globalFilters
  
  return sound
}

// Asset management utilities
export class AssetManager {
  private static instance: AssetManager
  private loadedBundles = new Set<string>()
  private loadingPromises = new Map<string, Promise<any>>()

  static getInstance(): AssetManager {
    if (!AssetManager.instance) {
      AssetManager.instance = new AssetManager()
    }
    return AssetManager.instance
  }

  async loadBundle(bundleName: string, assets: Record<string, string>): Promise<void> {
    if (this.loadedBundles.has(bundleName)) {
      return
    }

    if (this.loadingPromises.has(bundleName)) {
      return this.loadingPromises.get(bundleName)
    }

    const loadPromise = this.performBundleLoad(bundleName, assets)
    this.loadingPromises.set(bundleName, loadPromise)

    try {
      await loadPromise
      this.loadedBundles.add(bundleName)
    } finally {
      this.loadingPromises.delete(bundleName)
    }
  }

  private async performBundleLoad(bundleName: string, assets: Record<string, string>): Promise<void> {
    // Add assets to the bundle
    Assets.addBundle(bundleName, assets)
    
    // Load the bundle
    await Assets.loadBundle(bundleName)
  }

  async loadTexture(alias: string, url: string): Promise<Texture> {
    Assets.add({ alias, src: url })
    return await Assets.load(alias)
  }

  async loadSound(alias: string, url: string): Promise<Sound> {
    const soundAsset = Sound.from({
      url,
      preload: true
    })
    
    sound.add(alias, soundAsset)
    return soundAsset
  }

  async loadSpineAssets(alias: string, skeletonUrl: string, atlasUrl: string): Promise<void> {
    Assets.add({ alias: `${alias}-skeleton`, src: skeletonUrl })
    Assets.add({ alias: `${alias}-atlas`, src: atlasUrl })
    
    await Assets.load([`${alias}-skeleton`, `${alias}-atlas`])
  }

  getTexture(alias: string): Texture {
    return Assets.get(alias)
  }

  getSound(alias: string): Sound {
    return sound.find(alias)
  }

  createSpine(skeletonAlias: string, atlasAlias: string): Spine {
    return Spine.from({
      skeleton: skeletonAlias,
      atlas: atlasAlias
    })
  }
}

// Filter management utilities
export class FilterManager {
  private static instance: FilterManager
  private filterCache = new Map<string, any>()

  static getInstance(): FilterManager {
    if (!FilterManager.instance) {
      FilterManager.instance = new FilterManager()
    }
    return FilterManager.instance
  }

  createFilter(type: string, options: any = {}): any {
    const cacheKey = `${type}-${JSON.stringify(options)}`
    
    if (this.filterCache.has(cacheKey)) {
      return this.filterCache.get(cacheKey)
    }

    let filter: any

    switch (type) {
      case 'bloom':
        filter = new filters.BloomFilter(options)
        break
      case 'glow':
        filter = new filters.GlowFilter(options)
        break
      case 'outline':
        filter = new filters.OutlineFilter(options.thickness || 2, options.color || 0xff0000)
        break
      case 'dropShadow':
        filter = new filters.DropShadowFilter(options)
        break
      case 'blur':
        filter = new filters.KawaseBlurFilter(options.blur || 4, options.quality || 3)
        break
      case 'colorReplace':
        filter = new filters.ColorReplaceFilter(options)
        break
      case 'adjustment':
        filter = new filters.AdjustmentFilter(options)
        break
      case 'pixelate':
        filter = new filters.PixelateFilter(options.size || 10)
        break
      case 'glitch':
        filter = new filters.GlitchFilter(options)
        break
      case 'crt':
        filter = new filters.CRTFilter(options)
        break
      default:
        throw new Error(`Unknown filter type: ${type}`)
    }

    this.filterCache.set(cacheKey, filter)
    return filter
  }

  clearCache(): void {
    this.filterCache.clear()
  }
}

// Animation utilities
export class AnimationManager {
  private animations = new Map<string, any>()
  private ticker: any

  constructor(app: Application) {
    this.ticker = app.ticker
  }

  animate(
    target: any,
    properties: Record<string, number>,
    duration: number,
    easing: (t: number) => number = (t) => t,
    onComplete?: () => void
  ): string {
    const animationId = Math.random().toString(36).substr(2, 9)
    const startValues: Record<string, number> = {}
    const deltaValues: Record<string, number> = {}

    // Store initial values and calculate deltas
    for (const prop in properties) {
      startValues[prop] = target[prop]
      deltaValues[prop] = properties[prop] - startValues[prop]
    }

    let elapsed = 0
    const animation = {
      update: (delta: number) => {
        elapsed += delta
        const progress = Math.min(elapsed / (duration * 60), 1) // Convert to frames
        const easedProgress = easing(progress)

        for (const prop in properties) {
          target[prop] = startValues[prop] + deltaValues[prop] * easedProgress
        }

        if (progress >= 1) {
          this.stop(animationId)
          onComplete?.()
        }
      }
    }

    this.animations.set(animationId, animation)
    this.ticker.add(animation.update)

    return animationId
  }

  stop(animationId: string): void {
    const animation = this.animations.get(animationId)
    if (animation) {
      this.ticker.remove(animation.update)
      this.animations.delete(animationId)
    }
  }

  stopAll(): void {
    for (const [id, animation] of this.animations) {
      this.ticker.remove(animation.update)
    }
    this.animations.clear()
  }
}

// Component factory utilities
export class ComponentFactory {
  static createButton(
    text: string,
    style: any = {},
    onClick?: () => void
  ): UI.FancyButton {
    const button = new UI.FancyButton({
      defaultView: ComponentFactory.createButtonBackground(style.width || 120, style.height || 40, style.color || 0x3498db),
      hoverView: ComponentFactory.createButtonBackground(style.width || 120, style.height || 40, style.hoverColor || 0x2980b9),
      pressedView: ComponentFactory.createButtonBackground(style.width || 120, style.height || 40, style.pressedColor || 0x1f618d),
      text: text,
      textStyle: {
        fontFamily: 'Arial',
        fontSize: style.fontSize || 16,
        fill: style.textColor || 0xffffff,
        ...style.textStyle
      }
    })

    if (onClick) {
      button.onPress.connect(onClick)
    }

    return button
  }

  static createButtonBackground(width: number, height: number, color: number): Graphics {
    const bg = new Graphics()
    bg.beginFill(color)
    bg.drawRoundedRect(0, 0, width, height, 8)
    bg.endFill()
    return bg
  }

  static createPanel(width: number, height: number, color: number = 0xffffff, alpha: number = 1): Graphics {
    const panel = new Graphics()
    panel.beginFill(color, alpha)
    panel.drawRoundedRect(0, 0, width, height, 8)
    panel.endFill()
    panel.lineStyle(2, 0xcccccc, 1)
    panel.drawRoundedRect(0, 0, width, height, 8)
    return panel
  }

  static createSlider(
    min: number,
    max: number,
    value: number,
    width: number = 200,
    height: number = 20,
    onChange?: (value: number) => void
  ): UI.Slider {
    const slider = new UI.Slider({
      bg: ComponentFactory.createSliderBackground(width, height),
      fill: ComponentFactory.createSliderFill(width, height),
      slider: ComponentFactory.createSliderHandle(height),
      min,
      max,
      value
    })

    if (onChange) {
      slider.onChange.connect(onChange)
    }

    return slider
  }

  static createSliderBackground(width: number, height: number): Graphics {
    const bg = new Graphics()
    bg.beginFill(0x333333)
    bg.drawRoundedRect(0, 0, width, height, height / 2)
    bg.endFill()
    return bg
  }

  static createSliderFill(width: number, height: number): Graphics {
    const fill = new Graphics()
    fill.beginFill(0x3498db)
    fill.drawRoundedRect(0, 0, width, height, height / 2)
    fill.endFill()
    return fill
  }

  static createSliderHandle(size: number): Graphics {
    const handle = new Graphics()
    handle.beginFill(0xffffff)
    handle.drawCircle(0, 0, size / 2)
    handle.endFill()
    handle.lineStyle(2, 0x333333)
    handle.drawCircle(0, 0, size / 2)
    return handle
  }
}

// Export all utilities
export {
  // Core exports
  Application,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
  Texture,
  
  // Sound exports
  sound,
  Sound,
  soundFilters,
  
  // UI exports
  UI,
  
  // Filter exports
  filters,
  
  // Spine exports
  Spine,
}

// Initialize sound on module load
if (typeof window !== 'undefined') {
  initializeSound()
}
