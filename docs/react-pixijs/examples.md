# React PixiJS Examples

Practical examples demonstrating React PixiJS usage patterns for the vibe-kraft AI-powered designer system.

## Basic Setup

### Simple Application

```jsx
import { Application, extend } from '@pixi/react'
import { Container, Graphics, Sprite } from 'pixi.js'

// Register components
extend({ Container, Graphics, Sprite })

const App = () => {
  return (
    <Application
      width={800}
      height={600}
      backgroundColor={0x1099bb}
    >
      <pixiContainer>
        <pixiGraphics
          draw={(graphics) => {
            graphics.clear()
            graphics.setFillStyle({ color: 'red' })
            graphics.rect(100, 100, 100, 100)
            graphics.fill()
          }}
        />
      </pixiContainer>
    </Application>
  )
}
```

### With Asset Loading

```jsx
import { useEffect, useState } from 'react'
import { Assets } from 'pixi.js'

const SpriteWithAsset = () => {
  const [texture, setTexture] = useState(null)

  useEffect(() => {
    const loadAsset = async () => {
      const loadedTexture = await Assets.load('/path/to/image.png')
      setTexture(loadedTexture)
    }
    loadAsset()
  }, [])

  if (!texture) return null

  return (
    <pixiSprite
      texture={texture}
      x={100}
      y={100}
      anchor={0.5}
    />
  )
}
```

## Animation Examples

### Rotating Sprite

```jsx
import { useState } from 'react'
import { useTick } from '@pixi/react'

const RotatingSprite = ({ texture }) => {
  const [rotation, setRotation] = useState(0)

  useTick((delta) => {
    setRotation(prev => prev + 0.01 * delta)
  })

  return (
    <pixiSprite
      texture={texture}
      x={400}
      y={300}
      anchor={0.5}
      rotation={rotation}
    />
  )
}
```

### Bouncing Ball

```jsx
import { useState, useCallback } from 'react'
import { useTick } from '@pixi/react'

const BouncingBall = () => {
  const [position, setPosition] = useState({ x: 100, y: 100 })
  const [velocity, setVelocity] = useState({ x: 2, y: 2 })

  const animate = useCallback((delta) => {
    setPosition(prev => {
      const newX = prev.x + velocity.x * delta
      const newY = prev.y + velocity.y * delta

      // Bounce off walls
      if (newX <= 0 || newX >= 800) {
        setVelocity(v => ({ ...v, x: -v.x }))
      }
      if (newY <= 0 || newY >= 600) {
        setVelocity(v => ({ ...v, y: -v.y }))
      }

      return {
        x: Math.max(0, Math.min(800, newX)),
        y: Math.max(0, Math.min(600, newY))
      }
    })
  }, [velocity])

  useTick(animate)

  return (
    <pixiGraphics
      x={position.x}
      y={position.y}
      draw={(graphics) => {
        graphics.clear()
        graphics.setFillStyle({ color: 'blue' })
        graphics.circle(0, 0, 20)
        graphics.fill()
      }}
    />
  )
}
```

### Animated Graphics

```jsx
import { useState } from 'react'
import { useTick } from '@pixi/react'

const PulsatingCircle = () => {
  const [scale, setScale] = useState(1)
  const [time, setTime] = useState(0)

  useTick((delta) => {
    setTime(prev => prev + 0.05 * delta)
    setScale(1 + Math.sin(time) * 0.3)
  })

  return (
    <pixiGraphics
      x={400}
      y={300}
      scale={scale}
      draw={(graphics) => {
        graphics.clear()
        graphics.setFillStyle({ color: 'purple' })
        graphics.circle(0, 0, 50)
        graphics.fill()
      }}
    />
  )
}
```

## Interactive Examples

### Clickable Button

```jsx
import { useState, useCallback } from 'react'

const ClickableButton = () => {
  const [isPressed, setIsPressed] = useState(false)
  const [clickCount, setClickCount] = useState(0)

  const handlePointerDown = useCallback(() => {
    setIsPressed(true)
  }, [])

  const handlePointerUp = useCallback(() => {
    setIsPressed(false)
    setClickCount(prev => prev + 1)
  }, [])

  return (
    <pixiContainer
      x={100}
      y={100}
      eventMode="static"
      cursor="pointer"
      onpointerdown={handlePointerDown}
      onpointerup={handlePointerUp}
    >
      <pixiGraphics
        draw={(graphics) => {
          graphics.clear()
          graphics.setFillStyle({ 
            color: isPressed ? 'darkblue' : 'blue' 
          })
          graphics.roundRect(0, 0, 120, 40, 5)
          graphics.fill()
        }}
      />
      <pixiText
        text={`Clicked: ${clickCount}`}
        x={10}
        y={10}
        style={{
          fontFamily: 'Arial',
          fontSize: 16,
          fill: 'white'
        }}
      />
    </pixiContainer>
  )
}
```

### Draggable Object

```jsx
import { useState, useCallback } from 'react'

const DraggableSprite = ({ texture }) => {
  const [position, setPosition] = useState({ x: 100, y: 100 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const handlePointerDown = useCallback((event) => {
    setIsDragging(true)
    const bounds = event.currentTarget.getBounds()
    setDragOffset({
      x: event.globalX - bounds.x,
      y: event.globalY - bounds.y
    })
  }, [])

  const handlePointerMove = useCallback((event) => {
    if (isDragging) {
      setPosition({
        x: event.globalX - dragOffset.x,
        y: event.globalY - dragOffset.y
      })
    }
  }, [isDragging, dragOffset])

  const handlePointerUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  return (
    <pixiSprite
      texture={texture}
      x={position.x}
      y={position.y}
      anchor={0.5}
      eventMode="static"
      cursor={isDragging ? 'grabbing' : 'grab'}
      onpointerdown={handlePointerDown}
      onpointermove={handlePointerMove}
      onpointerup={handlePointerUp}
      onpointerupoutside={handlePointerUp}
    />
  )
}
```

## Custom Components

### Reusable Button Component

```jsx
import { useCallback } from 'react'

const Button = ({ 
  x = 0, 
  y = 0, 
  width = 100, 
  height = 40, 
  text = 'Button',
  onClick,
  color = 'blue',
  textColor = 'white'
}) => {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)

  const handleClick = useCallback(() => {
    onClick?.()
  }, [onClick])

  return (
    <pixiContainer
      x={x}
      y={y}
      eventMode="static"
      cursor="pointer"
      onclick={handleClick}
      onpointerover={() => setIsHovered(true)}
      onpointerout={() => setIsHovered(false)}
      onpointerdown={() => setIsPressed(true)}
      onpointerup={() => setIsPressed(false)}
    >
      <pixiGraphics
        draw={(graphics) => {
          graphics.clear()
          
          let buttonColor = color
          if (isPressed) buttonColor = 'darkblue'
          else if (isHovered) buttonColor = 'lightblue'
          
          graphics.setFillStyle({ color: buttonColor })
          graphics.roundRect(0, 0, width, height, 5)
          graphics.fill()
        }}
      />
      <pixiText
        text={text}
        x={width / 2}
        y={height / 2}
        anchor={0.5}
        style={{
          fontFamily: 'Arial',
          fontSize: 16,
          fill: textColor
        }}
      />
    </pixiContainer>
  )
}
```

### Progress Bar Component

```jsx
const ProgressBar = ({ 
  x = 0, 
  y = 0, 
  width = 200, 
  height = 20, 
  progress = 0.5,
  backgroundColor = 'gray',
  fillColor = 'green'
}) => {
  return (
    <pixiContainer x={x} y={y}>
      {/* Background */}
      <pixiGraphics
        draw={(graphics) => {
          graphics.clear()
          graphics.setFillStyle({ color: backgroundColor })
          graphics.rect(0, 0, width, height)
          graphics.fill()
        }}
      />
      {/* Fill */}
      <pixiGraphics
        draw={(graphics) => {
          graphics.clear()
          graphics.setFillStyle({ color: fillColor })
          graphics.rect(0, 0, width * Math.max(0, Math.min(1, progress)), height)
          graphics.fill()
        }}
      />
      {/* Border */}
      <pixiGraphics
        draw={(graphics) => {
          graphics.clear()
          graphics.setStrokeStyle({ color: 'black', width: 2 })
          graphics.rect(0, 0, width, height)
          graphics.stroke()
        }}
      />
    </pixiContainer>
  )
}
```

## Game Examples

### Simple Paddle Game

```jsx
import { useState, useCallback } from 'react'
import { useTick } from '@pixi/react'

const PaddleGame = () => {
  const [paddleX, setPaddleX] = useState(350)
  const [ballPos, setBallPos] = useState({ x: 400, y: 300 })
  const [ballVel, setBallVel] = useState({ x: 3, y: 3 })
  const [score, setScore] = useState(0)

  const handleMouseMove = useCallback((event) => {
    setPaddleX(event.globalX - 50) // Center paddle on mouse
  }, [])

  useTick((delta) => {
    setBallPos(prev => {
      const newX = prev.x + ballVel.x * delta
      const newY = prev.y + ballVel.y * delta

      // Ball collision with walls
      if (newX <= 10 || newX >= 790) {
        setBallVel(v => ({ ...v, x: -v.x }))
      }
      if (newY <= 10) {
        setBallVel(v => ({ ...v, y: -v.y }))
      }

      // Ball collision with paddle
      if (newY >= 550 && newY <= 570 && 
          newX >= paddleX && newX <= paddleX + 100) {
        setBallVel(v => ({ ...v, y: -Math.abs(v.y) }))
        setScore(s => s + 1)
      }

      // Reset if ball goes off bottom
      if (newY > 600) {
        return { x: 400, y: 300 }
      }

      return { x: newX, y: newY }
    })
  })

  return (
    <Application
      width={800}
      height={600}
      backgroundColor={0x000000}
      onpointermove={handleMouseMove}
    >
      {/* Ball */}
      <pixiGraphics
        x={ballPos.x}
        y={ballPos.y}
        draw={(graphics) => {
          graphics.clear()
          graphics.setFillStyle({ color: 'white' })
          graphics.circle(0, 0, 10)
          graphics.fill()
        }}
      />
      
      {/* Paddle */}
      <pixiGraphics
        x={paddleX}
        y={550}
        draw={(graphics) => {
          graphics.clear()
          graphics.setFillStyle({ color: 'white' })
          graphics.rect(0, 0, 100, 20)
          graphics.fill()
        }}
      />
      
      {/* Score */}
      <pixiText
        text={`Score: ${score}`}
        x={10}
        y={10}
        style={{
          fontFamily: 'Arial',
          fontSize: 24,
          fill: 'white'
        }}
      />
    </Application>
  )
}
```

## Advanced Patterns

### Component with Custom Hook

```jsx
// Custom hook for sprite animation
const useSpinAnimation = (speed = 0.01) => {
  const [rotation, setRotation] = useState(0)

  useTick((delta) => {
    setRotation(prev => prev + speed * delta)
  })

  return rotation
}

// Component using the hook
const SpinningSprite = ({ texture, speed }) => {
  const rotation = useSpinAnimation(speed)

  return (
    <pixiSprite
      texture={texture}
      rotation={rotation}
      anchor={0.5}
    />
  )
}
```

### Context-Based State Management

```jsx
import { createContext, useContext } from 'react'

const GameContext = createContext()

const GameProvider = ({ children }) => {
  const [gameState, setGameState] = useState({
    score: 0,
    level: 1,
    lives: 3
  })

  return (
    <GameContext.Provider value={{ gameState, setGameState }}>
      {children}
    </GameContext.Provider>
  )
}

const ScoreDisplay = () => {
  const { gameState } = useContext(GameContext)

  return (
    <pixiText
      text={`Score: ${gameState.score}`}
      style={{ fontSize: 24, fill: 'white' }}
    />
  )
}
```

### Performance Optimized List

```jsx
import { useMemo } from 'react'

const ParticleSystem = ({ particleCount = 100 }) => {
  const particles = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      id: i,
      x: Math.random() * 800,
      y: Math.random() * 600,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2
    }))
  }, [particleCount])

  const [positions, setPositions] = useState(particles)

  useTick((delta) => {
    setPositions(prev => prev.map(particle => ({
      ...particle,
      x: (particle.x + particle.vx * delta) % 800,
      y: (particle.y + particle.vy * delta) % 600
    })))
  })

  return (
    <pixiContainer>
      {positions.map(particle => (
        <pixiGraphics
          key={particle.id}
          x={particle.x}
          y={particle.y}
          draw={(graphics) => {
            graphics.clear()
            graphics.setFillStyle({ color: 'white' })
            graphics.circle(0, 0, 2)
            graphics.fill()
          }}
        />
      ))}
    </pixiContainer>
  )
}
```

## Integration Examples

### Next.js Integration

```jsx
// components/PixiGame.jsx
import dynamic from 'next/dynamic'

// Dynamically import to avoid SSR issues
const PixiGameComponent = dynamic(() => import('./PixiGameComponent'), {
  ssr: false,
  loading: () => <div>Loading game...</div>
})

export default function PixiGame() {
  return <PixiGameComponent />
}
```

### With React Router

```jsx
import { useParams } from 'react-router-dom'

const GameLevel = () => {
  const { levelId } = useParams()
  const [levelData, setLevelData] = useState(null)

  useEffect(() => {
    // Load level data based on levelId
    loadLevelData(levelId).then(setLevelData)
  }, [levelId])

  if (!levelData) return <div>Loading level...</div>

  return (
    <Application width={800} height={600}>
      <LevelRenderer data={levelData} />
    </Application>
  )
}
```

These examples demonstrate the flexibility and power of React PixiJS for creating interactive applications, games, and visual experiences within the vibe-kraft AI-powered designer system.
