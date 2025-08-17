# React PixiJS API Reference

Complete API documentation for @pixi/react components, hooks, and utilities.

## Core Exports

```typescript
export { Application } from './components/Application'
export { createRoot } from './core/createRoot'
export { extend } from './helpers/extend'
export { useApplication } from './hooks/useApplication'
export { useExtend } from './hooks/useExtend'
export { useTick } from './hooks/useTick'
export { type ApplicationRef } from './typedefs/ApplicationRef'
export { type PixiElements } from './typedefs/PixiElements'
export { type PixiReactElementProps } from './typedefs/PixiReactNode'
export { type UnprefixedPixiElements } from './typedefs/UnprefixedPixiElements'
```

## Components

### Application

The root component that creates and manages a PixiJS Application instance.

```typescript
interface ApplicationProps extends Partial<ApplicationOptions> {
  children?: ReactNode
  className?: string
  defaultTextStyle?: Partial<TextStyleOptions>
  extensions?: ExtensionFormat[]
  onInit?: (app: Application) => void
  resizeTo?: HTMLElement | RefObject<HTMLElement>
}
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `children` | `ReactNode` | Child components to render |
| `className` | `string` | CSS class for canvas element |
| `defaultTextStyle` | `Partial<TextStyleOptions>` | Global text style defaults |
| `extensions` | `ExtensionFormat[]` | PixiJS extensions to load |
| `onInit` | `(app: Application) => void` | Callback when app initializes |
| `resizeTo` | `HTMLElement \| RefObject<HTMLElement>` | Element to resize canvas to |

All [PIXI.ApplicationOptions](https://pixijs.download/release/docs/app.ApplicationOptions.html) are also supported.

#### Example

```jsx
<Application
  width={800}
  height={600}
  backgroundColor={0x1099bb}
  onInit={(app) => console.log('App initialized:', app)}
>
  <pixiContainer>
    {/* Your content */}
  </pixiContainer>
</Application>
```

### PixiJS Components

All PixiJS display objects are available as JSX components with the `pixi` prefix after being registered with `extend`.

#### Common Component Props

All PixiJS components inherit from DisplayObject and support these common props:

```typescript
interface DisplayObjectProps {
  // Transform
  x?: number
  y?: number
  rotation?: number
  angle?: number
  scale?: number | Point
  scaleX?: number
  scaleY?: number
  skew?: Point
  skewX?: number
  skewY?: number
  pivot?: Point
  pivotX?: number
  pivotY?: number
  anchor?: number | Point
  anchorX?: number
  anchorY?: number
  
  // Display
  alpha?: number
  visible?: boolean
  renderable?: boolean
  zIndex?: number
  
  // Interaction
  eventMode?: EventMode
  cursor?: string
  hitArea?: IHitArea
  
  // Events
  onclick?: (event: FederatedPointerEvent) => void
  onpointerdown?: (event: FederatedPointerEvent) => void
  onpointerup?: (event: FederatedPointerEvent) => void
  onpointermove?: (event: FederatedPointerEvent) => void
  onpointerover?: (event: FederatedPointerEvent) => void
  onpointerout?: (event: FederatedPointerEvent) => void
  
  // Filters and masks
  filters?: Filter[]
  mask?: Container | MaskData
  
  // Other
  name?: string
  label?: string
}
```

#### Container

```typescript
interface ContainerProps extends DisplayObjectProps {
  children?: ReactNode
  sortableChildren?: boolean
  interactiveChildren?: boolean
}
```

#### Graphics

```typescript
interface GraphicsProps extends DisplayObjectProps {
  draw?: (graphics: Graphics) => void
  geometry?: GraphicsGeometry
  shader?: Shader
  state?: State
  tint?: ColorSource
}
```

The `draw` prop is special - it receives the Graphics instance and is called every frame.

#### Sprite

```typescript
interface SpriteProps extends DisplayObjectProps {
  texture?: Texture
  tint?: ColorSource
  blendMode?: BLEND_MODES
  pluginName?: string
  roundPixels?: boolean
}
```

#### Text

```typescript
interface TextProps extends DisplayObjectProps {
  text?: string
  style?: Partial<TextStyleOptions>
  canvas?: HTMLCanvasElement
  context?: CanvasRenderingContext2D
  resolution?: number
  updateText?: boolean
}
```

#### AnimatedSprite

```typescript
interface AnimatedSpriteProps extends SpriteProps {
  textures?: Texture[]
  autoUpdate?: boolean
  animationSpeed?: number
  loop?: boolean
  updateAnchor?: boolean
  onComplete?: () => void
  onFrameChange?: (currentFrame: number) => void
  onLoop?: () => void
  playing?: boolean
  currentFrame?: number
}
```

## Hooks

### useApplication

Returns the current PixiJS Application context.

```typescript
function useApplication(): {
  app: Application
  isInitialised: boolean
}
```

#### Returns

| Property | Type | Description |
|----------|------|-------------|
| `app` | `Application` | The PixiJS Application instance |
| `isInitialised` | `boolean` | Whether the app is fully initialized |

#### Example

```jsx
const MyComponent = () => {
  const { app, isInitialised } = useApplication()
  
  useEffect(() => {
    if (isInitialised) {
      console.log('Renderer:', app.renderer)
      console.log('Stage:', app.stage)
    }
  }, [app, isInitialised])

  return <pixiContainer />
}
```

### useTick

Attaches a callback to the application's ticker.

```typescript
function useTick<T>(
  callback: TickerCallback<T>
): void

function useTick<T>(
  options: UseTickOptions<T>
): void

interface UseTickOptions<T> {
  callback: TickerCallback<T>
  context?: T
  isEnabled?: boolean
  priority?: number
}
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `callback` | `TickerCallback<T>` | Function called each tick |
| `context` | `T` | Context for the callback |
| `isEnabled` | `boolean` | Whether the callback is enabled |
| `priority` | `number` | Ticker priority |

#### Example

```jsx
const AnimatedComponent = () => {
  const [rotation, setRotation] = useState(0)

  // Simple callback
  useTick((delta) => {
    setRotation(prev => prev + 0.01 * delta)
  })

  // With options
  useTick({
    callback: (delta) => {
      setRotation(prev => prev + 0.01 * delta)
    },
    isEnabled: true,
    priority: 1
  })

  return <pixiSprite rotation={rotation} />
}
```

### useExtend

Hook version of the extend API for registering PixiJS components.

```typescript
function useExtend(components: Record<string, any>): void
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `components` | `Record<string, any>` | Object mapping names to PixiJS classes |

#### Example

```jsx
const MyComponent = () => {
  useExtend({ 
    Container,
    Graphics,
    Sprite 
  })

  return (
    <pixiContainer>
      <pixiSprite />
      <pixiGraphics />
    </pixiContainer>
  )
}
```

## Utilities

### extend

Registers PixiJS components for use in JSX.

```typescript
function extend(components: Record<string, any>): void
```

#### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `components` | `Record<string, any>` | Object mapping names to PixiJS classes |

#### Example

```jsx
import { Container, Graphics, Sprite } from 'pixi.js'
import { extend } from '@pixi/react'

extend({
  Container,
  Graphics,
  Sprite,
})

// Now these are available as JSX components
const App = () => (
  <pixiContainer>
    <pixiSprite />
    <pixiGraphics />
  </pixiContainer>
)
```

### createRoot

Creates a React root for rendering PixiJS content.

```typescript
function createRoot(
  canvas: HTMLCanvasElement,
  options?: CreateRootOptions
): ReactPixiRoot

interface CreateRootOptions {
  onInit?: (app: Application) => void
}

interface ReactPixiRoot {
  render(children: ReactNode, applicationProps?: Partial<ApplicationOptions>): void
  unmount(): void
}
```

This is typically used internally by the `<Application>` component.

## Type Definitions

### ApplicationRef

Reference type for the Application component.

```typescript
interface ApplicationRef {
  getApplication(): Application | null
  getCanvas(): HTMLCanvasElement | null
}
```

### PixiElements

Interface for registering custom component types.

```typescript
interface PixiElements {
  // Built-in components
  pixiContainer: PixiReactElementProps<typeof Container>
  pixiGraphics: PixiReactElementProps<typeof Graphics>
  pixiSprite: PixiReactElementProps<typeof Sprite>
  pixiText: PixiReactElementProps<typeof Text>
  pixiAnimatedSprite: PixiReactElementProps<typeof AnimatedSprite>
  // ... other built-in components
  
  // Custom components can be added via module augmentation
}
```

### PixiReactElementProps

Utility type for creating component prop types.

```typescript
type PixiReactElementProps<T> = {
  [K in keyof T]?: T[K]
} & {
  children?: ReactNode
  ref?: Ref<T>
}
```

### UnprefixedPixiElements

Interface for unprefixed component names.

```typescript
interface UnprefixedPixiElements {
  container: PixiElements['pixiContainer']
  graphics: PixiElements['pixiGraphics']
  sprite: PixiElements['pixiSprite']
  text: PixiElements['pixiText']
  // ... other unprefixed components
}
```

## Event System

React PixiJS supports all PixiJS interaction events as props:

### Pointer Events

```typescript
onclick?: (event: FederatedPointerEvent) => void
onpointerdown?: (event: FederatedPointerEvent) => void
onpointerup?: (event: FederatedPointerEvent) => void
onpointermove?: (event: FederatedPointerEvent) => void
onpointerover?: (event: FederatedPointerEvent) => void
onpointerout?: (event: FederatedPointerEvent) => void
onpointercancel?: (event: FederatedPointerEvent) => void
onpointerenter?: (event: FederatedPointerEvent) => void
onpointerleave?: (event: FederatedPointerEvent) => void
```

### Mouse Events

```typescript
onmousedown?: (event: FederatedMouseEvent) => void
onmouseup?: (event: FederatedMouseEvent) => void
onmousemove?: (event: FederatedMouseEvent) => void
onmouseover?: (event: FederatedMouseEvent) => void
onmouseout?: (event: FederatedMouseEvent) => void
onmouseenter?: (event: FederatedMouseEvent) => void
onmouseleave?: (event: FederatedMouseEvent) => void
```

### Touch Events

```typescript
ontouchstart?: (event: FederatedPointerEvent) => void
ontouchend?: (event: FederatedPointerEvent) => void
ontouchmove?: (event: FederatedPointerEvent) => void
ontouchcancel?: (event: FederatedPointerEvent) => void
```

### Wheel Events

```typescript
onwheel?: (event: FederatedWheelEvent) => void
```

## Error Handling

Common errors and solutions:

### Component Not Registered

```
Error: Unknown component type: pixiSprite
```

**Solution**: Register the component with `extend`:

```jsx
import { Sprite } from 'pixi.js'
import { extend } from '@pixi/react'

extend({ Sprite })
```

### No Application Context

```
Error: No Context found with Application
```

**Solution**: Ensure component is inside `<Application>`:

```jsx
<Application>
  <MyComponent /> {/* This will work */}
</Application>
```

### Ticker Callback Issues

```
Warning: Ticker callback being added/removed frequently
```

**Solution**: Memoize the callback:

```jsx
const callback = useCallback((delta) => {
  // Animation logic
}, [])

useTick(callback)
```
