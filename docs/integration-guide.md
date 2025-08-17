# PixiJS Ecosystem Integration Guide

Cross-library integration patterns and best practices for the vibe-kraft AI-powered designer system.

## Overview

This guide demonstrates how to effectively combine multiple PixiJS ecosystem libraries to create rich, interactive experiences. Each integration pattern includes practical examples and performance considerations.

## Core Integration Patterns

### React PixiJS + Layout

Combine declarative React components with flexible layout systems.

```jsx
import "@pixi/layout"
import { Application, extend } from '@pixi/react'
import { Container, Graphics, Text } from 'pixi.js'

extend({ Container, Graphics, Text })

const ResponsiveCard = ({ title, content, width = '300px' }) => {
  return (
    <pixiContainer
      layout={{
        width,
        backgroundColor: 0xffffff,
        borderRadius: 8,
        padding: 20,
        flexDirection: 'column',
        gap: 15,
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <pixiContainer
        layout={{
          width: '100%',
          height: 40,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 0x1976D2,
          borderRadius: 4
        }}
      >
        <pixiText
          text={title}
          style={{
            fontFamily: 'Arial',
            fontSize: 16,
            fill: 0xffffff,
            fontWeight: 'bold'
          }}
        />
      </pixiContainer>

      {/* Content */}
      <pixiContainer
        layout={{
          width: '100%',
          flexGrow: 1,
          padding: 10
        }}
      >
        <pixiText
          text={content}
          style={{
            fontFamily: 'Arial',
            fontSize: 14,
            fill: 0x333333,
            wordWrap: true,
            wordWrapWidth: 260
          }}
        />
      </pixiContainer>
    </pixiContainer>
  )
}
```

### React PixiJS + UI Components

Integrate interactive UI components with React patterns.

```jsx
import { Button, Slider, Input } from '@pixi/ui'
import { useCallback, useState } from 'react'

const InteractivePanel = () => {
  const [volume, setVolume] = useState(0.5)
  const [text, setText] = useState('')

  const createButton = useCallback((label, onClick) => {
    const button = new Button()
    button.view = createButtonGraphics(label)
    button.onPress.connect(onClick)
    return button
  }, [])

  const createSlider = useCallback((value, onChange) => {
    const slider = new Slider({
      bg: createSliderBG(),
      fill: createSliderFill(),
      slider: createSliderHandle(),
      min: 0,
      max: 1,
      value
    })
    slider.onChange.connect(onChange)
    return slider
  }, [])

  return (
    <pixiContainer
      layout={{
        width: 400,
        height: 300,
        backgroundColor: 0xf0f0f0,
        padding: 20,
        flexDirection: 'column',
        gap: 20
      }}
    >
      {/* Volume Control */}
      <pixiContainer layout={{ width: '100%', height: 40 }}>
        <pixiText text="Volume:" style={{ fontSize: 16 }} />
        {/* Slider would be added programmatically */}
      </pixiContainer>

      {/* Text Input */}
      <pixiContainer layout={{ width: '100%', height: 40 }}>
        {/* Input would be added programmatically */}
      </pixiContainer>

      {/* Action Buttons */}
      <pixiContainer
        layout={{
          width: '100%',
          flexDirection: 'row',
          gap: 10,
          justifyContent: 'center'
        }}
      >
        {/* Buttons would be added programmatically */}
      </pixiContainer>
    </pixiContainer>
  )
}
```

### Sound + Filters Integration

Combine audio processing with visual effects.

```jsx
import { sound, filters as audioFilters } from '@pixi/sound'
import { BloomFilter, GlowFilter } from 'pixi-filters'
import { useTick } from '@pixi/react'

const AudioVisualizer = ({ audioUrl }) => {
  const [audioLevel, setAudioLevel] = useState(0)
  const [bloomFilter] = useState(() => new BloomFilter())
  const [glowFilter] = useState(() => new GlowFilter())

  useEffect(() => {
    // Setup audio with stream filter for analysis
    const streamFilter = new audioFilters.StreamFilter()
    const audioSound = sound.add('visualizer', {
      url: audioUrl,
      filters: [streamFilter],
      loaded: () => {
        // Setup audio analysis
        setupAudioAnalysis(streamFilter, setAudioLevel)
      }
    })

    return () => {
      sound.remove('visualizer')
    }
  }, [audioUrl])

  // Update visual effects based on audio
  useTick(() => {
    bloomFilter.strength = 1 + audioLevel * 2
    glowFilter.outerStrength = audioLevel * 3
  })

  return (
    <pixiContainer
      filters={[bloomFilter, glowFilter]}
      layout={{
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      <pixiGraphics
        draw={(graphics) => {
          graphics.clear()
          const radius = 50 + audioLevel * 100
          graphics.setFillStyle({ color: 0x00ffff })
          graphics.circle(0, 0, radius)
          graphics.fill()
        }}
      />
    </pixiContainer>
  )
}
```

### Spine + UI Integration

Combine character animation with interactive controls.

```jsx
import { Spine } from '@esotericsoftware/spine-pixi-v8'
import { Button, Slider } from '@pixi/ui'

const CharacterController = () => {
  const [character, setCharacter] = useState(null)
  const [animationSpeed, setAnimationSpeed] = useState(1)

  useEffect(() => {
    // Load and create Spine character
    const loadCharacter = async () => {
      await Assets.load(['character-data', 'character-atlas'])
      const spineChar = Spine.from({
        skeleton: 'character-data',
        atlas: 'character-atlas'
      })
      setCharacter(spineChar)
    }
    loadCharacter()
  }, [])

  const playAnimation = useCallback((animName) => {
    if (character) {
      character.state.setAnimation(0, animName, true)
    }
  }, [character])

  const updateSpeed = useCallback((speed) => {
    setAnimationSpeed(speed)
    if (character) {
      character.state.timeScale = speed
    }
  }, [character])

  return (
    <pixiContainer
      layout={{
        width: '100%',
        height: '100%',
        flexDirection: 'row'
      }}
    >
      {/* Character Display */}
      <pixiContainer
        layout={{
          flexGrow: 1,
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        {character && (
          <primitive object={character} />
        )}
      </pixiContainer>

      {/* Control Panel */}
      <pixiContainer
        layout={{
          width: 200,
          backgroundColor: 0x333333,
          padding: 20,
          flexDirection: 'column',
          gap: 15
        }}
      >
        {/* Animation Controls */}
        <pixiText
          text="Animations"
          style={{ fontSize: 16, fill: 0xffffff }}
        />
        
        {/* Speed Control */}
        <pixiText
          text={`Speed: ${animationSpeed.toFixed(1)}x`}
          style={{ fontSize: 14, fill: 0xffffff }}
        />
      </pixiContainer>
    </pixiContainer>
  )
}
```

## Advanced Integration Patterns

### Multi-Library Game System

```jsx
const GameSystem = () => {
  const [gameState, setGameState] = useState('menu')
  const [score, setScore] = useState(0)
  const [audioEnabled, setAudioEnabled] = useState(true)

  return (
    <Application
      width={1024}
      height={768}
      backgroundColor={0x000000}
    >
      <pixiContainer
        layout={{
          width: '100%',
          height: '100%',
          flexDirection: 'column'
        }}
      >
        {/* Game UI Header */}
        <GameHeader 
          score={score}
          audioEnabled={audioEnabled}
          onToggleAudio={setAudioEnabled}
        />

        {/* Main Game Area */}
        <pixiContainer
          layout={{
            flexGrow: 1,
            position: 'relative'
          }}
        >
          {gameState === 'menu' && <MainMenu onStart={() => setGameState('playing')} />}
          {gameState === 'playing' && <GameWorld onScoreChange={setScore} />}
          {gameState === 'paused' && <PauseMenu onResume={() => setGameState('playing')} />}
        </pixiContainer>

        {/* Game Controls */}
        <GameControls
          gameState={gameState}
          onPause={() => setGameState('paused')}
          onMenu={() => setGameState('menu')}
        />
      </pixiContainer>
    </Application>
  )
}
```

### Dynamic Content Generator

```jsx
const ContentGenerator = ({ template, data }) => {
  const [generatedContent, setGeneratedContent] = useState(null)
  const [filters, setFilters] = useState([])

  useEffect(() => {
    // AI-powered content generation
    generateContent(template, data).then(content => {
      setGeneratedContent(content)
      
      // Apply appropriate filters based on content type
      const contentFilters = selectFilters(content.type)
      setFilters(contentFilters)
    })
  }, [template, data])

  if (!generatedContent) {
    return <LoadingSpinner />
  }

  return (
    <pixiContainer
      filters={filters}
      layout={generatedContent.layout}
    >
      {generatedContent.elements.map((element, index) => (
        <GeneratedElement
          key={index}
          type={element.type}
          props={element.props}
          layout={element.layout}
        />
      ))}
    </pixiContainer>
  )
}
```

## Performance Optimization Strategies

### Efficient Asset Management

```javascript
class AssetManager {
  constructor() {
    this.loadedAssets = new Map()
    this.loadingPromises = new Map()
  }

  async loadAssetBundle(bundleName, priority = 'normal') {
    if (this.loadedAssets.has(bundleName)) {
      return this.loadedAssets.get(bundleName)
    }

    if (this.loadingPromises.has(bundleName)) {
      return this.loadingPromises.get(bundleName)
    }

    const loadPromise = this.loadBundle(bundleName, priority)
    this.loadingPromises.set(bundleName, loadPromise)

    try {
      const assets = await loadPromise
      this.loadedAssets.set(bundleName, assets)
      this.loadingPromises.delete(bundleName)
      return assets
    } catch (error) {
      this.loadingPromises.delete(bundleName)
      throw error
    }
  }

  async loadBundle(bundleName, priority) {
    // Implement priority-based loading
    if (priority === 'high') {
      return Assets.loadBundle(bundleName)
    } else {
      // Defer loading for normal priority
      return new Promise(resolve => {
        requestIdleCallback(() => {
          Assets.loadBundle(bundleName).then(resolve)
        })
      })
    }
  }
}
```

### Component Pooling

```javascript
class ComponentPool {
  constructor(createFn, resetFn, initialSize = 10) {
    this.createFn = createFn
    this.resetFn = resetFn
    this.pool = []
    this.active = new Set()

    // Pre-populate pool
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn())
    }
  }

  acquire() {
    let component
    if (this.pool.length > 0) {
      component = this.pool.pop()
    } else {
      component = this.createFn()
    }
    
    this.active.add(component)
    return component
  }

  release(component) {
    if (this.active.has(component)) {
      this.active.delete(component)
      this.resetFn(component)
      this.pool.push(component)
    }
  }

  releaseAll() {
    this.active.forEach(component => {
      this.resetFn(component)
      this.pool.push(component)
    })
    this.active.clear()
  }
}

// Usage
const particlePool = new ComponentPool(
  () => new ParticleSprite(),
  (particle) => {
    particle.reset()
    particle.visible = false
  },
  100
)
```

## Error Handling and Debugging

### Comprehensive Error Boundaries

```jsx
class PixiErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('PixiJS Error:', error, errorInfo)
    
    // Report to error tracking service
    this.reportError(error, errorInfo)
  }

  reportError(error, errorInfo) {
    // Implement error reporting
    const errorData = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    }
    
    // Send to monitoring service
    console.log('Error reported:', errorData)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <h2>Something went wrong with the PixiJS application</h2>
          <details>
            <summary>Error details</summary>
            <pre>{this.state.error?.stack}</pre>
          </details>
          <button onClick={() => window.location.reload()}>
            Reload Application
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
```

## Best Practices Summary

### Development Guidelines

1. **Modular Architecture** - Keep libraries loosely coupled
2. **Performance First** - Profile and optimize early
3. **Error Resilience** - Implement comprehensive error handling
4. **Asset Optimization** - Use efficient loading strategies
5. **Memory Management** - Clean up resources properly

### Integration Checklist

- [ ] React PixiJS components properly extended
- [ ] Layout properties configured for responsive design
- [ ] UI components integrated with event handling
- [ ] Audio system configured with appropriate filters
- [ ] Visual effects applied with performance considerations
- [ ] Character animations loaded and controlled properly
- [ ] Error boundaries implemented for stability
- [ ] Asset loading optimized for performance
- [ ] Memory leaks prevented with proper cleanup

This integration guide provides the foundation for building sophisticated interactive experiences using the complete PixiJS ecosystem within the vibe-kraft AI-powered designer system.
