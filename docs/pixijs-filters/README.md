# PixiJS Filters Documentation

**pixi-filters** - A collection of 40+ visual effects and post-processing filters for PixiJS

## Overview

PixiJS Filters is a comprehensive collection of visual effects and post-processing filters designed specifically for PixiJS applications. The library provides over 40 high-quality, performance-optimized filters that can be applied to any PixiJS display object to create stunning visual effects.

### Key Features

- **🎨 40+ Visual Effects** - Comprehensive collection of filters for all visual needs
- **⚡ Performance Optimized** - GPU-accelerated shader-based rendering
- **🔧 Highly Customizable** - Extensive parameter control for each filter
- **🎯 Easy Integration** - Simple API that works with any PixiJS display object
- **📱 Cross-Platform** - Works on desktop, mobile, and web platforms
- **🎮 Real-Time Effects** - Suitable for games and interactive applications
- **🎞️ Animation Support** - Parameters can be animated for dynamic effects

### Version Compatibility

| PixiJS | PixiJS Filters | Status |
|--------|----------------|--------|
| v8.x   | v6.x           | Current |
| v7.x   | v5.x           | Maintained |
| v6.x   | v4.x           | Legacy |
| v5.x   | v3.x           | Legacy |

## Installation

### NPM Installation
```bash
npm install pixi-filters
```

### CDN Usage
```html
<script src="https://cdn.jsdelivr.net/npm/pixi-filters@latest/dist/browser/pixi-filters.min.js"></script>
```

### Import Filters
```javascript
// Import specific filters
import { BloomFilter, GlowFilter, OutlineFilter } from 'pixi-filters'

// Or import all filters
import * as filters from 'pixi-filters'
```

## Basic Usage

### Applying Filters

```javascript
import { BloomFilter } from 'pixi-filters'
import { Sprite } from 'pixi.js'

const sprite = new Sprite(texture)

// Create and apply filter
const bloomFilter = new BloomFilter()
sprite.filters = [bloomFilter]

// Configure filter properties
bloomFilter.blur = 2
bloomFilter.strength = 1.5
```

### Multiple Filters

```javascript
import { BloomFilter, GlowFilter, OutlineFilter } from 'pixi-filters'

const sprite = new Sprite(texture)

// Apply multiple filters
sprite.filters = [
  new OutlineFilter(2, 0xff0000),
  new GlowFilter({ distance: 15, outerStrength: 2 }),
  new BloomFilter({ blur: 2, strength: 1 })
]
```

## Filter Categories

### Blur Effects

#### BloomFilter
Creates a bloom/glow effect by blurring bright areas.

```javascript
const bloom = new BloomFilter({
  blur: 2,        // Blur amount
  strength: 1,    // Effect strength
  threshold: 0.5, // Brightness threshold
  quality: 4      // Blur quality
})
```

#### AdvancedBloomFilter
Enhanced bloom with more control options.

```javascript
const advancedBloom = new AdvancedBloomFilter({
  threshold: 0.5,
  bloomScale: 1.0,
  brightness: 1.0,
  blur: 8,
  quality: 4
})
```

#### KawaseBlurFilter
High-quality blur filter using Kawase algorithm.

```javascript
const kawaseBlur = new KawaseBlurFilter({
  blur: 4,
  quality: 3,
  clamp: true
})
```

#### MotionBlurFilter
Simulates motion blur effect.

```javascript
const motionBlur = new MotionBlurFilter({
  velocity: { x: 10, y: 5 },
  kernelSize: 5
})
```

#### RadialBlurFilter
Creates radial/zoom blur effect.

```javascript
const radialBlur = new RadialBlurFilter({
  angle: 0,
  center: [0.5, 0.5],
  kernelSize: 5,
  radius: 100
})
```

#### TiltShiftFilter
Creates tilt-shift photography effect.

```javascript
const tiltShift = new TiltShiftFilter({
  blur: 100,
  gradientBlur: 600,
  start: { x: 0, y: window.innerHeight / 2 },
  end: { x: 800, y: window.innerHeight / 2 }
})
```

#### ZoomBlurFilter
Creates zoom/radial blur effect.

```javascript
const zoomBlur = new ZoomBlurFilter({
  strength: 0.3,
  center: [0.5, 0.5],
  innerRadius: 0,
  radius: 100
})
```

### Color Effects

#### AdjustmentFilter
Comprehensive color adjustment controls.

```javascript
const adjustment = new AdjustmentFilter({
  gamma: 1.0,
  saturation: 1.0,
  contrast: 1.0,
  brightness: 1.0,
  red: 1.0,
  green: 1.0,
  blue: 1.0,
  alpha: 1.0
})
```

#### ColorReplaceFilter
Replaces specific colors with new colors.

```javascript
const colorReplace = new ColorReplaceFilter({
  originalColor: 0xff0000,  // Red
  newColor: 0x00ff00,       // Green
  tolerance: 0.4
})
```

#### ColorOverlayFilter
Applies color overlay effect.

```javascript
const colorOverlay = new ColorOverlayFilter({
  color: 0xff0000,
  alpha: 0.5
})
```

#### HslAdjustmentFilter
HSL-based color adjustments.

```javascript
const hslAdjust = new HslAdjustmentFilter({
  hue: 0,
  saturation: 0,
  lightness: 0,
  colorize: false,
  alpha: 1
})
```

#### GrayscaleFilter
Converts colors to grayscale.

```javascript
const grayscale = new GrayscaleFilter()
```

### Distortion Effects

#### BulgePinchFilter
Creates bulge or pinch distortion.

```javascript
const bulgePinch = new BulgePinchFilter({
  center: [0.5, 0.5],
  radius: 100,
  strength: 0.5  // Positive = bulge, negative = pinch
})
```

#### TwistFilter
Creates twist/swirl distortion.

```javascript
const twist = new TwistFilter({
  radius: 200,
  angle: 4,
  offset: [0, 0]
})
```

#### ShockwaveFilter
Animated shockwave distortion effect.

```javascript
const shockwave = new ShockwaveFilter({
  center: [400, 300],
  amplitude: 30,
  wavelength: 160,
  brightness: 1,
  speed: 500,
  radius: 0
})

// Animate the shockwave
app.ticker.add(() => {
  shockwave.time += 0.01
})
```

### Lighting Effects

#### GlowFilter
Creates outer glow effect.

```javascript
const glow = new GlowFilter({
  distance: 15,
  outerStrength: 2,
  innerStrength: 0,
  color: 0xffffff,
  quality: 0.1,
  knockout: false
})
```

#### DropShadowFilter
Creates drop shadow effect.

```javascript
const dropShadow = new DropShadowFilter({
  rotation: 45,
  distance: 5,
  color: 0x000000,
  alpha: 0.5,
  shadowOnly: false,
  blur: 2,
  quality: 3
})
```

#### OutlineFilter
Creates outline effect around objects.

```javascript
const outline = new OutlineFilter({
  thickness: 2,
  color: 0xff0000,
  quality: 0.1,
  alpha: 1.0,
  knockout: false
})
```

#### GodrayFilter
Creates god ray/light beam effect.

```javascript
const godray = new GodrayFilter({
  angle: 30,
  gain: 0.5,
  lacunarity: 2.5,
  parallel: true,
  time: 0,
  center: [0.5, 0.5]
})
```

### Artistic Effects

#### AsciiFilter
Converts image to ASCII art.

```javascript
const ascii = new AsciiFilter({
  size: 8,
  color: 0xffffff,
  replaceColor: false
})
```

#### CrossHatchFilter
Creates cross-hatch drawing effect.

```javascript
const crossHatch = new CrossHatchFilter()
```

#### DotFilter
Creates halftone dot pattern effect.

```javascript
const dot = new DotFilter({
  scale: 1,
  angle: 5,
  grayscale: true
})
```

#### EmbossFilter
Creates embossed/raised effect.

```javascript
const emboss = new EmbossFilter({
  strength: 5
})
```

#### OldFilmFilter
Simulates old film/vintage effect.

```javascript
const oldFilm = new OldFilmFilter({
  sepia: 0.3,
  noise: 0.3,
  noiseSize: 1.0,
  scratch: 0.5,
  scratchDensity: 0.3,
  scratchWidth: 1.0,
  vignetting: 0.3,
  vignettingAlpha: 1.0,
  vignettingBlur: 0.3
})
```

#### PixelateFilter
Creates pixelated/mosaic effect.

```javascript
const pixelate = new PixelateFilter({
  size: { x: 10, y: 10 }
})
```

### Special Effects

#### CRTFilter
Simulates CRT monitor effect.

```javascript
const crt = new CRTFilter({
  curvature: 1.0,
  lineWidth: 1.0,
  lineContrast: 0.25,
  verticalLine: false,
  noise: 0.3,
  noiseSize: 1.0,
  seed: 0,
  vignetting: 0.3,
  vignettingAlpha: 1.0,
  vignettingBlur: 0.3,
  time: 0
})
```

#### GlitchFilter
Creates digital glitch effect.

```javascript
const glitch = new GlitchFilter({
  slices: 5,
  offset: 100,
  direction: 0,
  fillMode: 0,
  seed: 0,
  average: false,
  minSize: 8,
  sampleSize: 512
})
```

#### RGBSplitFilter
Creates RGB channel separation effect.

```javascript
const rgbSplit = new RGBSplitFilter({
  red: [-10, 0],
  green: [0, 0],
  blue: [10, 0]
})
```

#### ReflectionFilter
Creates water reflection effect.

```javascript
const reflection = new ReflectionFilter({
  mirror: true,
  boundary: 0.5,
  amplitude: [0, 20],
  waveLength: [30, 100],
  alpha: [1, 1],
  time: 0
})
```

## Animation and Dynamic Effects

### Animating Filter Properties

```javascript
import { GlowFilter } from 'pixi-filters'

const glow = new GlowFilter()
sprite.filters = [glow]

// Animate glow intensity
app.ticker.add(() => {
  glow.outerStrength = 1 + Math.sin(Date.now() * 0.01) * 0.5
})
```

### Time-Based Effects

```javascript
import { ShockwaveFilter, CRTFilter } from 'pixi-filters'

const shockwave = new ShockwaveFilter()
const crt = new CRTFilter()

app.ticker.add((delta) => {
  // Update time-based filters
  shockwave.time += delta * 0.01
  crt.time += delta * 0.01
})
```

### Interactive Effects

```javascript
import { BulgePinchFilter } from 'pixi-filters'

const bulgePinch = new BulgePinchFilter()
sprite.filters = [bulgePinch]

// Follow mouse position
app.stage.on('pointermove', (event) => {
  const bounds = sprite.getBounds()
  bulgePinch.center = [
    (event.global.x - bounds.x) / bounds.width,
    (event.global.y - bounds.y) / bounds.height
  ]
})
```

## Performance Optimization

### Filter Management

```javascript
// Disable filters when not needed
sprite.filters = null

// Use filter pooling for frequently created/destroyed filters
const filterPool = []

function getBloomFilter() {
  return filterPool.pop() || new BloomFilter()
}

function releaseBloomFilter(filter) {
  filter.blur = 2 // Reset to defaults
  filter.strength = 1
  filterPool.push(filter)
}
```

### Quality Settings

```javascript
// Adjust quality for performance
const bloom = new BloomFilter({
  blur: 2,
  quality: 2  // Lower quality = better performance
})

const glow = new GlowFilter({
  quality: 0.1  // Lower quality = better performance
})
```

## Integration with vibe-kraft

For the AI-powered PixiJS interactive designer system:

### Dynamic Filter Application
- Use filters for AI-generated visual effects
- Support real-time filter parameter modification
- Enable filter combination and layering

### Visual Effect Templates
- Create preset filter combinations for common effects
- Support filter animation and transitions
- Enable visual filter property editors

### Performance Considerations
- Implement filter pooling for dynamic applications
- Support quality adjustment based on device capabilities
- Enable selective filter application for optimization

### Creative Tools
- Provide visual filter preview and comparison
- Support filter parameter animation curves
- Enable real-time filter effect composition
