# React PixiJS Documentation

**@pixi/react** - Write PixiJS applications using React declarative style

## Overview

React PixiJS is an open-source, production-ready library that enables declarative PixiJS development using React components and hooks. It provides a React-friendly API for creating high-performance interactive graphics applications.

### Key Features

- **React v19 Support** - Full compatibility with latest React features
- **PixiJS v8 Support** - Leverages latest PixiJS capabilities including WebGPU
- **Declarative Components** - JSX-based component system for PixiJS objects
- **React Hooks Integration** - Custom hooks for application context, ticker, and extensions
- **TypeScript Support** - Full type definitions and custom component typing
- **Tree-Shaking Friendly** - Import only the PixiJS components you need via `extend` API
- **Performance Optimized** - Efficient rendering and update cycles

### Version Compatibility

| React PixiJS | PixiJS | React | Status |
|--------------|--------|-------|--------|
| v8.x         | v8.x   | v19   | Current |
| v7.x         | v7.x   | v18   | Maintained |

## Installation

### NPM Installation
```bash
npm install pixi.js@^8.2.6 @pixi/react
```

### Yarn Installation
```bash
yarn add pixi.js@^8.2.6 @pixi/react
```

## Core Concepts

### The `extend` API

The `extend` API is fundamental to React PixiJS v8. Instead of importing all of PixiJS, you explicitly define which components you want to use, enabling tree-shaking and smaller bundle sizes.

```jsx
import { Container, Graphics, Sprite } from 'pixi.js'
import { extend } from '@pixi/react'

// Register PixiJS components for use in JSX
extend({
  Container,
  Graphics,
  Sprite,
})

// Now you can use these as JSX components
const MyComponent = () => (
  <pixiContainer>
    <pixiSprite texture={myTexture} />
    <pixiGraphics draw={drawCallback} />
  </pixiContainer>
)
```

**Important**: Components must be registered with `extend` before use, or errors will occur.

### Component Naming Convention

All PixiJS components use the `pixi` prefix in JSX:
- `Container` → `<pixiContainer>`
- `Graphics` → `<pixiGraphics>`
- `Sprite` → `<pixiSprite>`
- `Text` → `<pixiText>`
- `AnimatedSprite` → `<pixiAnimatedSprite>`

## Core Components

### Application Component

The `<Application>` component wraps your React PixiJS application and creates the PixiJS Application instance.

```jsx
import { Application } from '@pixi/react'

const App = () => {
  return (
    <Application
      width={800}
      height={600}
      backgroundColor={0x1099bb}
      autoStart={true}
      sharedTicker={true}
    >
      {/* Your PixiJS components */}
    </Application>
  )
}
```

#### Application Props

All [PIXI.Application options](https://pixijs.download/release/docs/app.ApplicationOptions.html) are supported:

- **width/height**: Canvas dimensions
- **backgroundColor**: Background color (hex)
- **autoStart**: Auto-start the application
- **sharedTicker**: Use shared ticker
- **resizeTo**: Element or ref to resize to
- **defaultTextStyle**: Default text styling
- **extensions**: Array of PixiJS extensions to load

#### Special Props

**resizeTo**: Accepts HTML element or React ref
```jsx
const App = () => {
  const containerRef = useRef(null)
  
  return (
    <div ref={containerRef}>
      <Application resizeTo={containerRef}>
        {/* Content */}
      </Application>
    </div>
  )
}
```

**defaultTextStyle**: Sets global text defaults
```jsx
<Application
  defaultTextStyle={{
    fontFamily: 'Arial',
    fontSize: 16,
    fill: 0xffffff,
  }}
>
```

**extensions**: Load PixiJS extensions
```jsx
<Application
  extensions={[SomeExtension, AnotherExtension]}
>
```

### Graphics Component

The `<pixiGraphics>` component has special `draw` prop for rendering:

```jsx
import { useCallback } from 'react'

const MyGraphics = () => {
  const draw = useCallback((graphics) => {
    graphics.clear()
    graphics.setFillStyle({ color: 'red' })
    graphics.rect(0, 0, 100, 100)
    graphics.fill()
  }, [])

  return <pixiGraphics draw={draw} />
}
```

The `draw` callback receives the Graphics instance and is called on every frame.

### Container Component

Standard PixiJS Container with all transform properties:

```jsx
<pixiContainer
  x={100}
  y={50}
  rotation={Math.PI / 4}
  scale={1.5}
  alpha={0.8}
  visible={true}
>
  {/* Child components */}
</pixiContainer>
```

### Sprite Component

Display textures and images:

```jsx
<pixiSprite
  texture={myTexture}
  x={100}
  y={100}
  anchor={0.5}
  scale={2}
/>
```

### Text Component

Render text with styling:

```jsx
<pixiText
  text="Hello World"
  x={100}
  y={100}
  style={{
    fontFamily: 'Arial',
    fontSize: 24,
    fill: 0xff1010,
    align: 'center',
  }}
/>
```

## React Hooks

### useApplication

Access the parent PixiJS Application instance:

```jsx
import { useApplication } from '@pixi/react'

const MyComponent = () => {
  const { app } = useApplication()
  
  useEffect(() => {
    console.log('Application:', app)
    console.log('Renderer:', app.renderer)
    console.log('Stage:', app.stage)
  }, [app])

  return <pixiContainer />
}
```

**Important**: Only works inside `<Application>` component children.

### useTick

Attach callbacks to the application ticker:

```jsx
import { useTick } from '@pixi/react'

const AnimatedComponent = () => {
  const [rotation, setRotation] = useState(0)

  useTick((delta) => {
    setRotation(prev => prev + 0.01 * delta)
  })

  return <pixiSprite rotation={rotation} />
}
```

#### Advanced useTick Options

```jsx
const MyComponent = () => {
  const [enabled, setEnabled] = useState(true)

  useTick({
    callback: (delta) => {
      // Animation logic
    },
    isEnabled: enabled,
    priority: 1,
    context: this,
  })
}
```

**Performance Note**: Memoize tick callbacks to prevent unnecessary re-registration:

```jsx
const MyComponent = () => {
  const [count, setCount] = useState(0)

  const updateCount = useCallback(() => {
    setCount(prev => prev + 1)
  }, [])

  useTick(updateCount)
}
```

### useExtend

Hook version of the extend API:

```jsx
import { useExtend } from '@pixi/react'
import { Container } from 'pixi.js'

const MyComponent = () => {
  useExtend({ Container })

  return <pixiContainer />
}
```

The hook is memoized, unlike the function version.

## Custom Components

Create custom components using the extend API:

```jsx
import { extend } from '@pixi/react'
import { Viewport } from 'pixi-viewport'

// Register custom component
extend({ Viewport })

// Use in JSX
const MyScene = () => (
  <viewport
    worldWidth={1000}
    worldHeight={1000}
    screenWidth={800}
    screenHeight={600}
  >
    <pixiContainer>
      {/* Scene content */}
    </pixiContainer>
  </viewport>
)
```

## TypeScript Support

### Custom Component Types

Add type definitions for custom components:

```typescript
// global.d.ts
import { type PixiReactElementProps } from '@pixi/react'
import { type Viewport } from 'pixi-viewport'

declare module '@pixi/react' {
  interface PixiElements {
    viewport: PixiReactElementProps<typeof Viewport>
  }
}
```

### Unprefixed Elements

Enable unprefixed component names (optional):

```typescript
// global.d.ts
import { type UnprefixedPixiElements } from '@pixi/react'

declare module '@pixi/react' {
  interface PixiElements extends UnprefixedPixiElements {}
}
```

Now you can use `<container>` instead of `<pixiContainer>`.

### Extending Built-in Types

Extend existing component props:

```typescript
import { type PixiElements } from '@pixi/react'

export type CustomSpriteProps = PixiElements['pixiSprite'] & {
  customProp?: string
}
```

## Common Patterns

### Asset Loading

```jsx
import { useEffect, useState } from 'react'
import { Assets } from 'pixi.js'

const MySprite = () => {
  const [texture, setTexture] = useState(null)

  useEffect(() => {
    Assets.load('path/to/image.png').then(setTexture)
  }, [])

  if (!texture) return null

  return <pixiSprite texture={texture} />
}
```

### Event Handling

```jsx
const InteractiveSprite = () => {
  const handleClick = useCallback(() => {
    console.log('Sprite clicked!')
  }, [])

  return (
    <pixiSprite
      texture={myTexture}
      eventMode="static"
      cursor="pointer"
      onclick={handleClick}
    />
  )
}
```

### Animation

```jsx
const AnimatedSprite = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 })

  useTick(() => {
    setPosition(prev => ({
      x: prev.x + 1,
      y: prev.y + Math.sin(prev.x * 0.01) * 2
    }))
  })

  return <pixiSprite x={position.x} y={position.y} />
}
```

## Best Practices

### Performance
- Memoize tick callbacks with `useCallback`
- Use `extend` to import only needed components
- Avoid creating new objects in render functions
- Use `useMemo` for expensive calculations

### Component Organization
- Keep PixiJS logic in custom hooks
- Separate display components from logic components
- Use TypeScript for better development experience
- Follow React patterns and conventions

### Error Handling
- Always register components with `extend` before use
- Check for application context in components
- Handle asset loading states properly
- Use error boundaries for PixiJS errors

## Integration with vibe-kraft

For the AI-powered PixiJS interactive designer system:

### Code Generation Patterns
- Use declarative JSX structure for AI understanding
- Leverage TypeScript types for better code completion
- Structure components for easy modification and extension
- Use hooks for reusable animation and interaction logic

### Designer System Integration
- Components map directly to visual elements
- Props provide clear modification points for AI
- Hooks enable dynamic behavior injection
- Custom components support domain-specific needs

### Next.js Integration
- Use dynamic imports for PixiJS components
- Handle SSR considerations with proper guards
- Integrate with shadcn/ui for consistent styling
- Support hot reloading during development

## Additional Resources

- [API Reference](./api-reference.md) - Complete API documentation
- [Examples](./examples.md) - Practical usage examples
- [TypeScript Guide](./typescript-guide.md) - Advanced TypeScript patterns
- [Performance Guide](./performance-guide.md) - Optimization techniques
