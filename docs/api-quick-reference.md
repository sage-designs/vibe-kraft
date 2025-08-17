# PixiJS Ecosystem API Quick Reference

Essential APIs and methods for rapid development with the PixiJS ecosystem.

## React PixiJS (@pixi/react)

### Core Functions
```javascript
import { Application, extend, useApplication, useTick } from '@pixi/react'

// Register components
extend({ Container, Graphics, Sprite, Text })

// Application component
<Application width={800} height={600} backgroundColor={0x1099bb}>
  <pixiContainer>
    {/* Content */}
  </pixiContainer>
</Application>

// Hooks
const { app } = useApplication()
useTick((delta) => { /* animation logic */ })
```

### Common Components
```jsx
// Container with layout
<pixiContainer x={100} y={50} rotation={0.5} scale={1.2}>
  {children}
</pixiContainer>

// Graphics with draw function
<pixiGraphics draw={(g) => {
  g.clear()
  g.setFillStyle({ color: 'red' })
  g.rect(0, 0, 100, 100)
  g.fill()
}} />

// Sprite
<pixiSprite texture={texture} anchor={0.5} />

// Text
<pixiText text="Hello" style={{ fontSize: 24, fill: 0xffffff }} />
```

## PixiJS Sound (@pixi/sound)

### Basic Usage
```javascript
import { sound, Sound, filters } from '@pixi/sound'

// Add and play sounds
sound.add('music', 'path/to/music.mp3')
sound.play('music', { loop: true, volume: 0.5 })

// Create sound instance
const sfx = Sound.from({
  url: 'effect.mp3',
  volume: 0.8,
  loaded: (err, sound) => { /* callback */ }
})

// Apply filters
const reverb = new filters.ReverbFilter()
sound.filters = [reverb]
```

### Audio Filters
```javascript
// Reverb
const reverb = new filters.ReverbFilter()
reverb.seconds = 3
reverb.decay = 2

// Distortion
const distortion = new filters.DistortionFilter()
distortion.amount = 0.5

// Equalizer
const eq = new filters.EqualizerFilter()
eq.setGain(0, 10) // Boost 32Hz by 10dB

// Stereo
const stereo = new filters.StereoFilter()
stereo.pan = -0.5 // Pan left
```

## PixiJS Layout (@pixi/layout)

### Layout Properties
```javascript
// Enable layout
displayObject.layout = true

// Configure layout
displayObject.layout = {
  width: 200,
  height: '50%',
  margin: 10,
  padding: 5,
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 10,
  backgroundColor: 0xff0000,
  borderRadius: 5
}
```

### Common Patterns
```javascript
// Horizontal layout
layout: {
  flexDirection: 'row',
  gap: 10,
  alignItems: 'center'
}

// Vertical layout
layout: {
  flexDirection: 'column',
  gap: 15,
  justifyContent: 'flex-start'
}

// Responsive sizing
layout: {
  width: '100%',
  height: 'auto',
  minWidth: 200,
  maxWidth: 600
}
```

## PixiJS UI (@pixi/ui)

### Button Components
```javascript
import { Button, FancyButton } from '@pixi/ui'

// Basic button
const button = new Button()
button.onPress.connect(() => console.log('Pressed!'))

// Fancy button with states
const fancyButton = new FancyButton({
  defaultView: defaultSprite,
  hoverView: hoverSprite,
  pressedView: pressedSprite,
  text: 'Click Me!'
})
```

### Input Components
```javascript
import { Input, Slider, CheckBox } from '@pixi/ui'

// Text input
const input = new Input({
  bg: inputBG,
  placeholder: 'Enter text...',
  maxLength: 50
})
input.onChange.connect((value) => console.log(value))

// Slider
const slider = new Slider({
  min: 0,
  max: 100,
  value: 50
})
slider.onChange.connect((value) => console.log(value))

// Checkbox
const checkbox = new CheckBox({
  style: { checked: checkedSprite, unchecked: uncheckedSprite }
})
checkbox.onChange.connect((checked) => console.log(checked))
```

## PixiJS Filters (pixi-filters)

### Common Filters
```javascript
import { 
  BloomFilter, 
  GlowFilter, 
  OutlineFilter,
  DropShadowFilter,
  ColorReplaceFilter 
} from 'pixi-filters'

// Bloom effect
const bloom = new BloomFilter({
  blur: 2,
  strength: 1.5,
  threshold: 0.5
})

// Glow effect
const glow = new GlowFilter({
  distance: 15,
  outerStrength: 2,
  color: 0xffffff
})

// Outline
const outline = new OutlineFilter(2, 0xff0000)

// Drop shadow
const shadow = new DropShadowFilter({
  rotation: 45,
  distance: 5,
  alpha: 0.5
})

// Apply filters
sprite.filters = [bloom, glow, outline]
```

### Filter Animation
```javascript
// Animate filter properties
app.ticker.add(() => {
  glow.outerStrength = 1 + Math.sin(Date.now() * 0.01) * 0.5
  bloom.strength = 1 + Math.cos(Date.now() * 0.008) * 0.3
})
```

## Spine PixiJS (@esotericsoftware/spine-pixi-v8)

### Asset Loading
```javascript
import { Assets } from 'pixi.js'
import { Spine } from '@esotericsoftware/spine-pixi-v8'

// Load assets
Assets.add({ alias: 'hero-data', src: 'hero.skel' })
Assets.add({ alias: 'hero-atlas', src: 'hero.atlas' })
await Assets.load(['hero-data', 'hero-atlas'])

// Create Spine instance
const hero = Spine.from({
  skeleton: 'hero-data',
  atlas: 'hero-atlas'
})
```

### Animation Control
```javascript
// Set animation
hero.state.setAnimation(0, 'walk', true) // track, name, loop

// Queue animations
hero.state.addAnimation(0, 'jump', 2, false) // delay 2 seconds

// Mix durations
hero.state.data.setMix('walk', 'run', 0.2)

// Animation events
hero.state.addListener({
  complete: (entry) => console.log('Animation complete'),
  event: (entry, event) => console.log('Custom event:', event.data.name)
})
```

### Skin Management
```javascript
import { Skin } from '@esotericsoftware/spine-pixi-v8'

// Switch skin
const newSkin = hero.skeleton.data.findSkin('armor')
hero.skeleton.setSkin(newSkin)
hero.skeleton.setSlotsToSetupPose()

// Mix-and-match
const customSkin = new Skin('custom')
customSkin.addSkin(hero.skeleton.data.findSkin('base'))
customSkin.addSkin(hero.skeleton.data.findSkin('helmet'))
customSkin.addSkin(hero.skeleton.data.findSkin('armor'))
hero.skeleton.setSkin(customSkin)
```

## Asset Management

### PIXI.Assets
```javascript
import { Assets } from 'pixi.js'

// Add assets
Assets.add({ alias: 'texture1', src: 'image.png' })
Assets.add({ alias: 'sound1', src: 'audio.mp3' })

// Load assets
const texture = await Assets.load('texture1')
const assets = await Assets.load(['texture1', 'sound1'])

// Bundle loading
Assets.add({
  alias: 'ui-bundle',
  src: {
    'button': 'ui/button.png',
    'slider': 'ui/slider.png'
  }
})
const bundle = await Assets.loadBundle('ui-bundle')
```

### Format Support
```javascript
// Multiple format support
Assets.add({ 
  alias: 'audio', 
  src: ['audio.ogg', 'audio.mp3', 'audio.wav'] 
})

// Resolution support
Assets.add({ 
  alias: 'sprite', 
  src: 'sprite@2x.png' 
})
```

## Performance Tips

### Efficient Rendering
```javascript
// Use object pooling
const pool = []
function getSprite() {
  return pool.pop() || new Sprite()
}
function releaseSprite(sprite) {
  sprite.texture = Texture.EMPTY
  pool.push(sprite)
}

// Batch operations
container.cacheAsBitmap = true // For static content
sprite.roundPixels = true      // For pixel-perfect rendering

// Optimize filters
filter.resolution = 0.5        // Lower resolution for performance
```

### Memory Management
```javascript
// Clean up resources
texture.destroy()
sound.destroy()
filter.destroy()

// Remove event listeners
component.onPress.disconnect(handler)
app.ticker.remove(updateFunction)

// Clear containers
container.removeChildren()
container.destroy({ children: true })
```

## Common Patterns

### Component Factory
```javascript
const createButton = (text, onClick) => {
  const button = new FancyButton({
    defaultView: createButtonBG(0x3498db),
    hoverView: createButtonBG(0x2980b9),
    text: text
  })
  button.onPress.connect(onClick)
  return button
}
```

### Event Management
```javascript
class EventManager {
  constructor() {
    this.listeners = new Map()
  }
  
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event).push(callback)
  }
  
  emit(event, ...args) {
    const callbacks = this.listeners.get(event) || []
    callbacks.forEach(callback => callback(...args))
  }
  
  off(event, callback) {
    const callbacks = this.listeners.get(event) || []
    const index = callbacks.indexOf(callback)
    if (index > -1) callbacks.splice(index, 1)
  }
}
```

This quick reference provides the essential APIs and patterns needed for rapid development with the PixiJS ecosystem in the vibe-kraft project.
