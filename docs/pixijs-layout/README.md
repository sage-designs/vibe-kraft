# PixiJS Layout Documentation

**@pixi/layout** - A Yoga powered layout library for PixiJS

## Overview

PixiJS Layout is a powerful layout library built on top of Facebook's Yoga engine, bringing CSS Flexbox-style layout capabilities to PixiJS applications. It enables developers to create responsive, predictable, and flexible 2D interfaces with familiar web-style layout properties.

### Key Features

- **📐 Yoga-Powered Flexbox Layout** - Built on Facebook's Yoga engine for powerful and predictable flexbox layouting
- **📦 Supports All PixiJS Objects** - Works with Container, Sprite, Graphics, Text, and all other PixiJS display objects
- **🧠 Simple and Intuitive API** - Familiar CSS-like properties with minimal boilerplate
- **🎯 Advanced Styling Support** - Includes objectFit, objectPosition, overflow, backgroundColor, borderRadius
- **🤝 Compatible with PixiJS React** - Seamless integration with React PixiJS applications
- **⚡ Performance Optimized** - Efficient layout calculations with minimal overhead
- **📱 Responsive Design** - Percentage-based sizing and flexible layouts

### Version Compatibility

| PixiJS | PixiJS Layout | Status |
|--------|---------------|--------|
| v8.x   | v3.x          | Current |
| v7.x   | v2.x          | Maintained |
| v6.x   | v1.x          | Legacy |

## Installation

### NPM Installation
```bash
npm install @pixi/layout
```

### Yarn Installation
```bash
yarn add @pixi/layout
```

### PNPM Installation
```bash
pnpm add @pixi/layout
```

## Basic Usage

### Setup and Import

```typescript
// Import the library BEFORE creating your PixiJS application
// This ensures all mixins are properly applied
import "@pixi/layout"
import { Application, Assets, Container, Sprite } from "pixi.js"
```

**Important**: The layout library must be imported before creating any PixiJS objects to ensure proper mixin application.

### Simple Layout Example

```typescript
import "@pixi/layout"
import { Application, Container, Sprite } from "pixi.js"

const app = new Application()
await app.init({ background: '#1099bb', resizeTo: window })

// Enable layout on the stage
app.stage.layout = {
  width: app.screen.width,
  height: app.screen.height,
  justifyContent: 'center',
  alignItems: 'center',
}

// Create a container with layout properties
const container = new Container({
  layout: {
    width: '80%',
    height: '80%',
    gap: 10,
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'center',
  }
})

app.stage.addChild(container)

// Add sprites with layout enabled
for (let i = 0; i < 10; i++) {
  const sprite = new Sprite({ 
    texture: myTexture, 
    layout: true  // Enable layout for this sprite
  })
  container.addChild(sprite)
}
```

## Core Concepts

### Layout Property

Every PixiJS display object can have a `layout` property that defines its layout behavior:

```typescript
// Enable layout with default settings
displayObject.layout = true

// Configure layout properties
displayObject.layout = {
  width: 100,
  height: 50,
  margin: 10,
  padding: 5,
  flexGrow: 1
}

// Access layout properties
displayObject.layout.width = 200
displayObject.layout.justifyContent = 'center'
```

### Layout Container vs Layout Item

- **Layout Container**: A display object that arranges its children using layout rules
- **Layout Item**: A display object that participates in its parent's layout

```typescript
// Container acts as a flex container
const container = new Container({
  layout: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  }
})

// Children act as flex items
const item1 = new Sprite({ layout: { flexGrow: 1 } })
const item2 = new Sprite({ layout: { flexGrow: 2 } })
const item3 = new Sprite({ layout: { flexShrink: 0 } })
```

## Layout Properties

### Size Properties

```typescript
interface SizeProperties {
  width?: number | string     // Fixed width or percentage
  height?: number | string    // Fixed height or percentage
  minWidth?: number          // Minimum width constraint
  maxWidth?: number          // Maximum width constraint
  minHeight?: number         // Minimum height constraint
  maxHeight?: number         // Maximum height constraint
}
```

**Examples:**
```typescript
layout: {
  width: 200,           // Fixed 200 pixels
  height: '50%',        // 50% of parent height
  minWidth: 100,        // Minimum 100 pixels wide
  maxHeight: 300        // Maximum 300 pixels tall
}
```

### Flexbox Properties

```typescript
interface FlexboxProperties {
  // Container properties
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  flexWrap?: 'nowrap' | 'wrap' | 'wrap-reverse'
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
  alignContent?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'space-between' | 'space-around'
  
  // Item properties
  flexGrow?: number      // How much item should grow
  flexShrink?: number    // How much item should shrink
  flexBasis?: number | string  // Initial size before free space distribution
  alignSelf?: 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
}
```

**Examples:**
```typescript
// Horizontal layout with centered items
layout: {
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 10
}

// Flexible item that grows to fill space
layout: {
  flexGrow: 1,
  flexShrink: 0,
  flexBasis: 'auto'
}
```

### Spacing Properties

```typescript
interface SpacingProperties {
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
  
  gap?: number              // Gap between children
  rowGap?: number          // Gap between rows
  columnGap?: number       // Gap between columns
}
```

**Examples:**
```typescript
layout: {
  margin: 10,              // 10px margin on all sides
  padding: '5%',           // 5% padding on all sides
  marginTop: 20,           // 20px top margin
  gap: 15                  // 15px gap between children
}
```

### Position Properties

```typescript
interface PositionProperties {
  position?: 'relative' | 'absolute'
  top?: number | string
  right?: number | string
  bottom?: number | string
  left?: number | string
}
```

**Examples:**
```typescript
// Absolute positioning
layout: {
  position: 'absolute',
  top: 10,
  right: 10
}

// Relative positioning with offset
layout: {
  position: 'relative',
  left: '10%',
  top: 20
}
```

## Advanced Styling

### Background and Border

```typescript
interface StylingProperties {
  backgroundColor?: number | string    // Background color
  borderRadius?: number               // Border radius for rounded corners
  overflow?: 'visible' | 'hidden'     // Content overflow behavior
}
```

**Examples:**
```typescript
layout: {
  backgroundColor: 0xff0000,    // Red background
  borderRadius: 10,             // 10px rounded corners
  overflow: 'hidden'            // Hide overflowing content
}
```

### Object Fit and Position

```typescript
interface ObjectProperties {
  objectFit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
  objectPosition?: string       // CSS-like object position
}
```

**Examples:**
```typescript
// Image/sprite fitting
layout: {
  objectFit: 'cover',           // Cover the container
  objectPosition: 'center top'  // Position at center top
}
```

## Common Layout Patterns

### Horizontal Navigation Bar

```typescript
const navbar = new Container({
  layout: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: 0x333333
  }
})

// Logo on the left
const logo = new Sprite({ 
  texture: logoTexture,
  layout: { alignSelf: 'center' }
})

// Navigation items in the center
const navItems = new Container({
  layout: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center'
  }
})

// User menu on the right
const userMenu = new Container({
  layout: { alignSelf: 'center' }
})

navbar.addChild(logo, navItems, userMenu)
```

### Responsive Grid

```typescript
const grid = new Container({
  layout: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center'
  }
})

// Grid items that adapt to container size
for (let i = 0; i < 12; i++) {
  const item = new Container({
    layout: {
      width: 'calc(33.333% - 10px)',  // 3 columns with gaps
      height: 100,
      backgroundColor: 0x4CAF50,
      borderRadius: 5
    }
  })
  grid.addChild(item)
}
```

### Sidebar Layout

```typescript
const mainLayout = new Container({
  layout: {
    width: '100%',
    height: '100%',
    flexDirection: 'row'
  }
})

// Fixed sidebar
const sidebar = new Container({
  layout: {
    width: 250,
    height: '100%',
    backgroundColor: 0x2196F3,
    padding: 20,
    flexDirection: 'column',
    gap: 10
  }
})

// Flexible content area
const content = new Container({
  layout: {
    flexGrow: 1,
    height: '100%',
    padding: 20,
    backgroundColor: 0xf5f5f5
  }
})

mainLayout.addChild(sidebar, content)
```

### Card Layout

```typescript
const card = new Container({
  layout: {
    width: 300,
    backgroundColor: 0xffffff,
    borderRadius: 8,
    overflow: 'hidden',
    flexDirection: 'column'
  }
})

// Card header
const header = new Container({
  layout: {
    width: '100%',
    height: 60,
    backgroundColor: 0x1976D2,
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center'
  }
})

// Card content
const content = new Container({
  layout: {
    width: '100%',
    flexGrow: 1,
    padding: 20,
    flexDirection: 'column',
    gap: 10
  }
})

// Card footer
const footer = new Container({
  layout: {
    width: '100%',
    height: 50,
    backgroundColor: 0xf5f5f5,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10
  }
})

card.addChild(header, content, footer)
```

## Performance Considerations

### Layout Calculation Optimization

```typescript
// Batch layout updates
container.layout.batchUpdates(() => {
  child1.layout.width = 100
  child2.layout.height = 50
  child3.layout.margin = 10
})

// Disable layout temporarily for bulk operations
container.layout.enabled = false
// ... add many children ...
container.layout.enabled = true
container.layout.update() // Force recalculation
```

### Avoiding Layout Thrashing

```typescript
// Good: Set layout properties during creation
const sprite = new Sprite({
  texture: myTexture,
  layout: {
    width: 100,
    height: 100,
    margin: 10
  }
})

// Avoid: Frequent layout property changes
// This causes multiple layout recalculations
sprite.layout.width = 100
sprite.layout.height = 100
sprite.layout.margin = 10
```

## Integration with vibe-kraft

For the AI-powered PixiJS interactive designer system:

### Dynamic Layout Generation
- Use layout properties for AI-generated UI components
- Support responsive design patterns for different screen sizes
- Enable real-time layout property modification through AI

### Component-Based Design
- Create reusable layout components for common UI patterns
- Support nested layout containers for complex interfaces
- Enable layout inheritance and composition

### Visual Design Tools
- Provide visual feedback for layout properties
- Support drag-and-drop layout arrangement
- Enable real-time preview of layout changes

### React Integration
- Seamless integration with React PixiJS components
- Support for React-style props mapping to layout properties
- Enable declarative layout definition through JSX

## Additional Resources

- [API Reference](./api-reference.md) - Complete API documentation
- [Examples](./examples.md) - Practical usage examples
- [Layout Patterns](./layout-patterns.md) - Common layout patterns and recipes
- [Performance Guide](./performance-guide.md) - Optimization techniques
