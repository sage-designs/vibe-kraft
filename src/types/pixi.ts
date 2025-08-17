import type { Application, Container, Graphics, Sprite, Text, Texture } from 'pixi.js'
import type { Sound } from '@pixi/sound'
import type * as UI from '@pixi/ui'
import type { Spine } from '@esotericsoftware/spine-pixi-v8'

// Core PixiJS types
export interface PixiApplicationConfig {
  width?: number
  height?: number
  backgroundColor?: number
  antialias?: boolean
  autoDensity?: boolean
  resolution?: number
  powerPreference?: WebGLPowerPreference
  hello?: boolean
}

export interface PixiPoint {
  x: number
  y: number
}

export interface PixiSize {
  width: number
  height: number
}

export interface PixiRect extends PixiPoint, PixiSize {}

export interface PixiTransform {
  x?: number
  y?: number
  scaleX?: number
  scaleY?: number
  rotation?: number
  skewX?: number
  skewY?: number
  pivotX?: number
  pivotY?: number
  alpha?: number
  visible?: boolean
}

// Layout types
export interface LayoutConfig {
  width?: number | string
  height?: number | string
  minWidth?: number
  minHeight?: number
  maxWidth?: number
  maxHeight?: number
  margin?: number | string
  marginTop?: number | string
  marginRight?: number | string
  marginBottom?: number | string
  marginLeft?: number | string
  padding?: number | string
  paddingTop?: number | string
  paddingRight?: number | string
  paddingBottom?: number | string
  paddingLeft?: number | string
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  flexWrap?: 'nowrap' | 'wrap' | 'wrap-reverse'
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
  alignSelf?: 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
  flexGrow?: number
  flexShrink?: number
  flexBasis?: number | string
  gap?: number
  backgroundColor?: number
  borderRadius?: number
  borderWidth?: number
  borderColor?: number
  overflow?: 'visible' | 'hidden' | 'scroll'
  position?: 'relative' | 'absolute'
  top?: number | string
  right?: number | string
  bottom?: number | string
  left?: number | string
  zIndex?: number
}

// Component types
export interface ComponentProps {
  id?: string
  name?: string
  x?: number
  y?: number
  width?: number
  height?: number
  rotation?: number
  scale?: number | PixiPoint
  alpha?: number
  visible?: boolean
  interactive?: boolean
  layout?: LayoutConfig
  filters?: any[]
  mask?: Container
  children?: React.ReactNode
}

export interface ButtonProps extends ComponentProps {
  text?: string
  textStyle?: any
  defaultView?: Graphics | Sprite
  hoverView?: Graphics | Sprite
  pressedView?: Graphics | Sprite
  disabledView?: Graphics | Sprite
  enabled?: boolean
  onPress?: () => void
  onDown?: () => void
  onUp?: () => void
  onHover?: () => void
  onOut?: () => void
}

export interface SliderProps extends ComponentProps {
  min?: number
  max?: number
  value?: number
  step?: number
  bg?: Graphics | Sprite
  fill?: Graphics | Sprite
  slider?: Graphics | Sprite
  onChange?: (value: number) => void
  onUpdate?: (value: number) => void
}

export interface InputProps extends ComponentProps {
  placeholder?: string
  value?: string
  maxLength?: number
  textStyle?: any
  bg?: Graphics | Sprite
  onChange?: (value: string) => void
  onEnter?: (value: string) => void
  onFocus?: () => void
  onBlur?: () => void
}

// Sound types
export interface SoundConfig {
  url: string | string[]
  volume?: number
  loop?: boolean
  autoPlay?: boolean
  preload?: boolean
  filters?: any[]
  loaded?: (error: Error | null, sound?: Sound) => void
}

export interface SoundFilterConfig {
  type: 'reverb' | 'distortion' | 'equalizer' | 'stereo' | 'telephone' | 'stream' | 'mono'
  options?: any
}

// Animation types
export interface AnimationConfig {
  target: any
  properties: Record<string, number>
  duration: number
  easing?: (t: number) => number
  onComplete?: () => void
  onUpdate?: (progress: number) => void
}

export interface TweenConfig extends AnimationConfig {
  delay?: number
  repeat?: number
  yoyo?: boolean
}

// Filter types
export interface FilterConfig {
  type: string
  options?: any
  enabled?: boolean
}

export interface BloomFilterConfig {
  blur?: number
  strength?: number
  threshold?: number
  quality?: number
}

export interface GlowFilterConfig {
  distance?: number
  outerStrength?: number
  innerStrength?: number
  color?: number
  quality?: number
  knockout?: boolean
}

export interface OutlineFilterConfig {
  thickness?: number
  color?: number
  quality?: number
  alpha?: number
  knockout?: boolean
}

// Spine types
export interface SpineConfig {
  skeleton: string
  atlas: string
  scale?: number
  autoUpdate?: boolean
  darkTint?: boolean
  boundsProvider?: any
}

export interface SpineAnimationConfig {
  name: string
  loop?: boolean
  track?: number
  delay?: number
  mixDuration?: number
}

export interface SpineSkinConfig {
  name: string
  skins?: string[]
}

// Asset types
export interface AssetBundle {
  name: string
  assets: Record<string, string>
}

export interface TextureAsset {
  alias: string
  url: string
  resolution?: number
  format?: string
}

export interface SoundAsset {
  alias: string
  url: string | string[]
  config?: SoundConfig
}

export interface SpineAsset {
  alias: string
  skeleton: string
  atlas: string
}

// Event types
export interface PixiEvent {
  type: string
  target: any
  currentTarget: any
  data?: any
}

export interface PointerEvent extends PixiEvent {
  global: PixiPoint
  local: PixiPoint
  button: number
  buttons: number
  detail: number
  pointerId: number
  pointerType: string
  pressure: number
  tangentialPressure: number
  tiltX: number
  tiltY: number
  twist: number
  width: number
  height: number
  isPrimary: boolean
}

export interface KeyboardEvent extends PixiEvent {
  key: string
  code: string
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  repeat: boolean
}

// Store types for state management
export interface PixiStore {
  app: Application | null
  stage: Container | null
  selectedComponent: any | null
  components: Map<string, any>
  assets: Map<string, any>
  sounds: Map<string, Sound>
  animations: Map<string, any>
  filters: Map<string, any>
}

export interface DesignerStore {
  mode: 'design' | 'preview' | 'code'
  tool: 'select' | 'move' | 'rotate' | 'scale' | 'draw' | 'text' | 'image' | 'sound'
  grid: {
    enabled: boolean
    size: number
    snap: boolean
  }
  zoom: number
  camera: PixiPoint
  history: any[]
  historyIndex: number
}

export interface AIStore {
  isGenerating: boolean
  prompt: string
  generatedCode: string
  suggestions: string[]
  conversation: Array<{
    role: 'user' | 'assistant'
    content: string
    timestamp: number
  }>
}

// Utility types
export type PixiComponent = Container | Graphics | Sprite | Text | UI.Button | UI.Slider | UI.Input | Spine
export type PixiFilter = any // Will be more specific once we know exact filter types
export type EasingFunction = (t: number) => number
export type EventHandler<T = any> = (event: T) => void
export type ComponentFactory<T = any> = (props: any) => T

// React component prop types
export interface PixiComponentProps extends ComponentProps {
  draw?: (graphics: Graphics) => void
  texture?: Texture | string
  text?: string
  style?: any
}

// Export all types
export type {
  Application,
  Container,
  Graphics,
  Sprite,
  Text,
  Texture,
  Sound,
  Spine,
}
