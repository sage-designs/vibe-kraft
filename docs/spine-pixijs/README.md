# Spine PixiJS Documentation

**@esotericsoftware/spine-pixi-v8** - Professional 2D skeletal animation runtime for PixiJS

## Overview

Spine PixiJS is the official runtime for integrating Spine skeletal animations into PixiJS applications. Spine is the industry-standard tool for creating smooth, efficient 2D skeletal animations for games and interactive applications. The PixiJS runtime provides seamless integration with full support for all Spine features.

### Key Features

- **🦴 Professional Skeletal Animation** - Industry-standard 2D character animation system
- **🎮 Full Spine Feature Support** - Complete implementation of all Spine capabilities
- **⚡ High Performance** - GPU-accelerated rendering with efficient batching
- **🎨 Advanced Animation Control** - Timeline mixing, queueing, and blending
- **👤 Character Customization** - Dynamic skin swapping and mix-and-match systems
- **🎯 Precise Control** - Bone manipulation and constraint systems
- **📱 Cross-Platform** - WebGL and WebGPU rendering support
- **🔧 Developer Friendly** - TypeScript support with comprehensive API

### Version Compatibility

| PixiJS | Spine PixiJS | Spine Editor | Status |
|--------|--------------|--------------|--------|
| v8.x   | spine-pixi-v8 | v4.2.x      | Current |
| v7.x   | spine-pixi-v7 | v4.1.x      | Maintained |

**Important**: The major.minor version of the runtime must match your Spine Editor version.

## Installation

### NPM Installation
```bash
npm install @esotericsoftware/spine-pixi-v8@~4.2.0
```

### CDN Usage
```html
<script src="https://unpkg.com/@esotericsoftware/spine-pixi-v8@4.2.*/dist/iife/spine-pixi-v8.js"></script>
```

### Import and Setup
```javascript
import { Spine } from '@esotericsoftware/spine-pixi-v8'
import { Application, Assets } from 'pixi.js'

// The Spine extension auto-installs when imported
const app = new Application()
```

## Asset Management

### Exporting from Spine Editor

Export your Spine project with these files:
- **skeleton.json** or **skeleton.skel** - Skeleton and animation data
- **skeleton.atlas** - Texture atlas information  
- **skeleton.png** - Texture atlas image(s)

**Recommended**: Use binary (.skel) exports for smaller file sizes and faster loading.

### Loading Spine Assets

```javascript
import { Assets } from 'pixi.js'

// Add assets to loader
Assets.add({ alias: 'hero-data', src: 'assets/hero.skel' })
Assets.add({ alias: 'hero-atlas', src: 'assets/hero.atlas' })

// Load assets
await Assets.load(['hero-data', 'hero-atlas'])

// Create Spine instance
const hero = Spine.from({
  skeleton: 'hero-data',
  atlas: 'hero-atlas'
})

app.stage.addChild(hero)
```

### Bundle Loading

```javascript
// manifest.json
{
  "bundles": [{
    "name": "characters",
    "assets": [
      { "alias": "heroData", "src": "hero.skel" },
      { "alias": "heroAtlas", "src": "hero@2x.webp.atlas" }
    ]
  }]
}

// Load bundle
await Assets.init({ 
  manifest: './manifest.json',
  texturePreference: {
    resolution: 2,
    format: ['webp', 'png']
  }
})

await Assets.loadBundle('characters')
```

## Creating Spine Instances

### Basic Creation

```javascript
const character = Spine.from({
  skeleton: 'character-data',
  atlas: 'character-atlas',
  scale: 0.5,              // Optional: scale factor
  autoUpdate: true,        // Optional: auto-update animations
  darkTint: undefined      // Optional: tint black support
})

app.stage.addChild(character)
```

### Advanced Configuration

```javascript
import { SetupPoseBoundsProvider } from '@esotericsoftware/spine-pixi-v8'

const character = Spine.from({
  skeleton: 'character-data',
  atlas: 'character-atlas',
  boundsProvider: new SetupPoseBoundsProvider(),
  autoUpdate: false  // Manual update control
})

// Manual update in game loop
app.ticker.add((delta) => {
  character.update(delta.deltaTime / 60) // Convert to seconds
})
```

## Animation Control

### Basic Animation Playback

```javascript
// Set animation on track 0
character.state.setAnimation(0, 'walk', true) // loop = true

// Queue animations
character.state.setAnimation(0, 'idle', true)
character.state.addAnimation(0, 'jump', 2, false) // delay = 2 seconds
character.state.addAnimation(0, 'run', 0, true)   // no delay
```

### Animation Mixing

```javascript
// Set default mix duration
character.state.data.defaultMix = 0.2

// Set specific mix durations
character.state.data.setMix('walk', 'run', 0.1)
character.state.data.setMix('run', 'jump', 0.3)

// Per-animation mix duration
const entry = character.state.setAnimation(0, 'attack', false)
entry.mixDuration = 0.15
```

### Track Entry Control

```javascript
const trackEntry = character.state.setAnimation(0, 'walk', true)

// Modify playback
trackEntry.timeScale = 1.5    // Play 1.5x speed
trackEntry.reverse = true     // Play in reverse
trackEntry.alpha = 0.8        // Animation strength
trackEntry.mixDuration = 0.3  // Override mix duration

// Animation events
trackEntry.listener = {
  start: (entry) => console.log('Animation started'),
  complete: (entry) => console.log('Animation completed'),
  end: (entry) => console.log('Animation ended')
}
```

### Empty Animations

```javascript
// Mix to setup pose
character.state.setEmptyAnimation(0, 0.5) // 0.5 second mix

// Mix from setup pose to animation
character.state.setEmptyAnimation(0, 0)
character.state.addAnimation(0, 'walk', 0).mixDuration = 0.5

// Reset to setup pose
character.skeleton.setToSetupPose()
```

## Animation Events

### Global Event Listeners

```javascript
character.state.addListener({
  start: (entry) => {
    console.log(`Started: ${entry.animation.name}`)
  },
  
  complete: (entry) => {
    console.log(`Completed: ${entry.animation.name}`)
  },
  
  event: (entry, event) => {
    console.log(`Custom event: ${event.data.name}`)
    // Handle custom events from Spine Editor
    switch (event.data.name) {
      case 'footstep':
        playFootstepSound()
        break
      case 'attack':
        dealDamage()
        break
    }
  },
  
  end: (entry) => {
    console.log(`Ended: ${entry.animation.name}`)
  }
})
```

### Track-Specific Events

```javascript
const attackEntry = character.state.setAnimation(0, 'attack', false)

attackEntry.listener = {
  event: (entry, event) => {
    if (event.data.name === 'hit') {
      // Apply damage at exact frame
      applyDamage(event.intValue)
    }
  },
  
  complete: (entry) => {
    // Return to idle after attack
    character.state.setAnimation(0, 'idle', true)
  }
}
```

## Skins and Customization

### Basic Skin Switching

```javascript
// Get available skins
const skeletonData = character.skeleton.data
const availableSkins = skeletonData.skins

// Switch to a skin
const newSkin = skeletonData.findSkin('armor-set-1')
character.skeleton.setSkin(newSkin)
character.skeleton.setSlotsToSetupPose()
```

### Mix-and-Match System

```javascript
import { Skin } from '@esotericsoftware/spine-pixi-v8'

// Create custom skin combination
const customSkin = new Skin('custom-character')
const skeletonData = character.skeleton.data

// Add base skin
customSkin.addSkin(skeletonData.findSkin('base'))

// Add equipment pieces
customSkin.addSkin(skeletonData.findSkin('hair/blonde'))
customSkin.addSkin(skeletonData.findSkin('eyes/blue'))
customSkin.addSkin(skeletonData.findSkin('armor/plate'))
customSkin.addSkin(skeletonData.findSkin('weapon/sword'))
customSkin.addSkin(skeletonData.findSkin('accessory/cape'))

// Apply custom skin
character.skeleton.setSkin(customSkin)
character.skeleton.setSlotsToSetupPose()
```

### Dynamic Equipment System

```javascript
class CharacterCustomizer {
  constructor(spineCharacter) {
    this.character = spineCharacter
    this.skeletonData = spineCharacter.skeleton.data
    this.currentSkin = new Skin('dynamic')
    this.equipment = {}
  }

  equipItem(slot, itemName) {
    // Remove previous item in slot
    if (this.equipment[slot]) {
      this.currentSkin.removeSkin(
        this.skeletonData.findSkin(this.equipment[slot])
      )
    }

    // Add new item
    this.equipment[slot] = itemName
    this.currentSkin.addSkin(
      this.skeletonData.findSkin(itemName)
    )

    this.applySkin()
  }

  applySkin() {
    this.character.skeleton.setSkin(this.currentSkin)
    this.character.skeleton.setSlotsToSetupPose()
  }
}

// Usage
const customizer = new CharacterCustomizer(character)
customizer.equipItem('helmet', 'helmet/iron')
customizer.equipItem('chest', 'armor/leather')
customizer.equipItem('weapon', 'sword/steel')
```

## Bone Manipulation

### Interactive Bone Control

```javascript
// Convert screen coordinates to bone space
const mousePos = { x: event.global.x, y: event.global.y }
const headBone = character.skeleton.findBone('head')

// Convert to bone coordinate system
const bonePos = character.pixiWorldCoordinatesToBone(mousePos, headBone)

// Apply constraints or direct positioning
headBone.x = bonePos.x
headBone.y = bonePos.y

// Update world transforms
character.skeleton.updateWorldTransform()
```

### Procedural Animation

```javascript
// Create breathing effect
app.ticker.add(() => {
  const time = Date.now() * 0.001
  const chestBone = character.skeleton.findBone('chest')
  
  if (chestBone) {
    chestBone.scaleX = 1 + Math.sin(time * 2) * 0.05
    chestBone.scaleY = 1 + Math.sin(time * 2) * 0.03
  }
})

// Look-at behavior
function updateLookAt(targetX, targetY) {
  const headBone = character.skeleton.findBone('head')
  const eyeBone = character.skeleton.findBone('eyes')
  
  if (headBone && eyeBone) {
    const angle = Math.atan2(targetY - headBone.worldY, targetX - headBone.worldX)
    headBone.rotation = angle * 0.3 // Subtle head turn
    eyeBone.rotation = angle * 0.1  // Eye movement
  }
}
```

## Advanced Features

### Slot Objects

```javascript
// Attach PixiJS objects to Spine slots
const weapon = new Sprite(weaponTexture)
const weaponContainer = new Container()
weaponContainer.addChild(weapon)

// Attach to hand slot
character.addSlotObject('hand-right', weaponContainer, {
  followAttachmentTimeline: true
})

// Remove when needed
character.removeSlotObject('hand-right', weaponContainer)
```

### Bounds Management

```javascript
import { 
  SetupPoseBoundsProvider,
  SkinsAndAnimationBoundsProvider,
  AABBRectangleBoundsProvider 
} from '@esotericsoftware/spine-pixi-v8'

// Setup pose bounds (consistent)
const setupBounds = new SetupPoseBoundsProvider()

// Animation-aware bounds
const animBounds = new SkinsAndAnimationBoundsProvider(
  ['default'], // skins
  ['idle', 'walk', 'run'] // animations
)

// Fixed bounds
const fixedBounds = new AABBRectangleBoundsProvider(
  -100, -200, 200, 200 // x, y, width, height
)

// Apply bounds provider
character.boundsProvider = setupBounds
```

### Performance Optimization

```javascript
// Disable auto-update for background characters
character.autoUpdate = false

// Manual update with reduced frequency
let updateCounter = 0
app.ticker.add(() => {
  updateCounter++
  if (updateCounter % 2 === 0) { // Update every other frame
    character.update(1/30) // 30 FPS for background characters
  }
})

// Cull off-screen characters
app.ticker.add(() => {
  const bounds = character.getBounds()
  const visible = bounds.intersects(app.screen)
  character.visible = visible
  character.autoUpdate = visible
})
```

## Integration with vibe-kraft

For the AI-powered PixiJS interactive designer system:

### Dynamic Character Generation
- Use Spine for AI-generated character animations
- Support procedural character customization
- Enable real-time animation parameter modification

### Interactive Animation Tools
- Provide visual timeline editing for Spine animations
- Support drag-and-drop bone manipulation
- Enable real-time animation preview and testing

### Character Asset Management
- Implement dynamic skin and equipment systems
- Support character template creation and modification
- Enable animation state machine design tools

### Performance Considerations
- Implement smart culling for multiple characters
- Support LOD (Level of Detail) animation systems
- Enable efficient character pooling and reuse
