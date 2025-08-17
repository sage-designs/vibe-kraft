# PixiJS Sound Documentation

**@pixi/sound** - WebAudio API playback library with filters for modern browsers

## Overview

PixiJS Sound is a comprehensive audio library that provides modern WebAudio API-based sound playback with advanced filtering capabilities. It offers a complete solution for adding high-quality audio to PixiJS applications with support for multiple audio formats, dynamic effects, and seamless integration with the PixiJS ecosystem.

### Key Features

- **WebAudio API Support** - Modern audio playback with fallback to HTML5 Audio
- **Dynamic Audio Filters** - Real-time audio effects and processing
- **Multiple Audio Instances** - Support for layered and overlapping sounds
- **PIXI.Assets Integration** - Seamless asset loading and management
- **Sound Sprites** - Efficient audio sprite support for game audio
- **Volume Control** - Independent volume control per sound and globally
- **Pause/Resume** - Full playback control with pause and resume functionality
- **Audio Streaming** - Real-time audio stream processing and recording

### Version Compatibility

| PixiJS | PixiJS Sound | Status |
|--------|--------------|--------|
| v8.x   | v6.x         | Current |
| v7.x   | v5.x         | Maintained |
| v5.x-v6.x | v4.x      | Legacy |

### Browser Compatibility

- Chrome 58+
- Firefox 52+
- Safari 11+
- iOS 11+

## Installation

### NPM Installation
```bash
npm install @pixi/sound --save
```

### CDN Usage
```html
<!-- PixiJS must be imported before @pixi/sound -->
<script src="https://unpkg.com/pixi.js/dist/browser/pixi.min.js"></script>
<script src="https://unpkg.com/@pixi/sound/dist/pixi-sound.js"></script>
```

## Basic Usage

### ES6 Module Import
```javascript
import { sound } from '@pixi/sound'

// Add and play a sound
sound.add('my-sound', 'path/to/file.mp3')
sound.play('my-sound')
```

### Browser Global Usage
```javascript
// Using global PIXI.sound
PIXI.sound.add('my-sound', 'path/to/file.mp3')
PIXI.sound.play('my-sound')
```

## Core Classes

### SoundLibrary (sound)

The main library interface for managing sounds globally.

```javascript
import { sound } from '@pixi/sound'

// Add sounds to library
sound.add('background', 'music/background.mp3')
sound.add('effect', 'sfx/explosion.wav')

// Play sounds
sound.play('background', { loop: true, volume: 0.5 })
sound.play('effect')

// Global controls
sound.volumeAll = 0.8
sound.pauseAll()
sound.resumeAll()
sound.stopAll()
```

#### Key Methods

- `add(alias, options)` - Add sound to library
- `play(alias, options)` - Play sound by alias
- `stop(alias)` - Stop specific sound
- `pause(alias)` - Pause specific sound
- `resume(alias)` - Resume specific sound
- `remove(alias)` - Remove sound from library
- `exists(alias)` - Check if sound exists
- `find(alias)` - Get sound instance
- `duration(alias)` - Get sound duration

#### Global Properties

- `volumeAll` - Master volume (0-1)
- `speedAll` - Global playback speed
- `filtersAll` - Global audio filters array
- `context` - WebAudio context
- `supported` - Browser audio support info

### Sound Class

Individual sound instances with full control.

```javascript
import { Sound } from '@pixi/sound'

// Create sound from URL
const sound = Sound.from('path/to/audio.mp3')

// Create with options
const sound = Sound.from({
  url: 'path/to/audio.mp3',
  preload: true,
  autoPlay: false,
  volume: 0.7,
  loop: false,
  loaded: (err, sound) => {
    console.log('Sound loaded')
  },
  complete: () => {
    console.log('Sound finished')
  }
})
```

#### Sound Properties

- `volume` - Sound volume (0-1)
- `speed` - Playback speed (0.5-4.0)
- `loop` - Loop playback
- `muted` - Mute state
- `paused` - Pause state
- `duration` - Sound duration in seconds
- `isPlaying` - Current playback state
- `filters` - Audio filters array

#### Sound Methods

- `play(options)` - Play sound with options
- `pause()` - Pause playback
- `resume()` - Resume playback
- `stop()` - Stop playback
- `destroy()` - Clean up resources

### SoundInstance

Represents a single playback instance of a sound.

```javascript
const sound = Sound.from({
  url: 'audio.mp3',
  preload: true,
  loaded: (err, sound) => {
    const instance = sound.play()
    
    // Instance events
    instance.on('start', () => console.log('Started'))
    instance.on('end', () => console.log('Ended'))
    instance.on('pause', () => console.log('Paused'))
    instance.on('resume', () => console.log('Resumed'))
    instance.on('progress', (progress) => {
      console.log(`Progress: ${Math.round(progress * 100)}%`)
    })
    
    // Instance control
    instance.volume = 0.5
    instance.speed = 1.2
    instance.pause()
    instance.resume()
    instance.stop()
  }
})
```

## Audio Filters

PixiJS Sound provides a comprehensive set of audio filters for real-time audio processing.

### Available Filters

#### ReverbFilter
Adds reverb/echo effects to audio.

```javascript
import { filters } from '@pixi/sound'

const reverb = new filters.ReverbFilter()
reverb.seconds = 3      // Reverb duration
reverb.decay = 2        // Decay rate
reverb.reverse = false  // Reverse reverb

sound.filters = [reverb]
```

#### DistortionFilter
Applies distortion effects to audio.

```javascript
const distortion = new filters.DistortionFilter()
distortion.amount = 0.5  // Distortion amount (0-1)

sound.filters = [distortion]
```

#### EqualizerFilter
10-band equalizer for frequency control.

```javascript
const equalizer = new filters.EqualizerFilter()

// Set frequency bands (in dB, -40 to 40)
equalizer.setGain(0, 10)   // 32Hz
equalizer.setGain(1, 5)    // 64Hz
equalizer.setGain(2, 0)    // 125Hz
equalizer.setGain(3, -5)   // 250Hz
equalizer.setGain(4, -10)  // 500Hz
equalizer.setGain(5, 0)    // 1kHz
equalizer.setGain(6, 5)    // 2kHz
equalizer.setGain(7, 10)   // 4kHz
equalizer.setGain(8, 15)   // 8kHz
equalizer.setGain(9, 20)   // 16kHz

sound.filters = [equalizer]
```

#### StereoFilter
Controls stereo panning and positioning.

```javascript
const stereo = new filters.StereoFilter()
stereo.pan = -1  // -1 (left) to 1 (right), 0 = center

sound.filters = [stereo]
```

#### TelephoneFilter
Simulates telephone/radio communication quality.

```javascript
const telephone = new filters.TelephoneFilter()
sound.filters = [telephone]
```

#### MonoFilter
Converts stereo audio to mono.

```javascript
const mono = new filters.MonoFilter()
sound.filters = [mono]
```

#### StreamFilter
Captures audio stream for recording or processing.

```javascript
const streamFilter = new filters.StreamFilter()
sound.filters = [streamFilter]

// Access the audio stream
const audioStream = streamFilter.stream
```

### Filter Chaining

Multiple filters can be chained together:

```javascript
sound.filters = [
  new filters.EqualizerFilter(),
  new filters.ReverbFilter(),
  new filters.StereoFilter()
]
```

### Global Filters

Apply filters to all sounds:

```javascript
import { sound, filters } from '@pixi/sound'

sound.filtersAll = [
  new filters.ReverbFilter(),
  new filters.EqualizerFilter()
]
```

## Sound Sprites

Sound sprites allow multiple audio clips to be stored in a single file for efficiency.

```javascript
const sound = Sound.from({
  url: 'audio-sprite.mp3',
  sprites: {
    'explosion': {
      start: 0,
      end: 1.2
    },
    'laser': {
      start: 1.5,
      end: 2.1
    },
    'powerup': {
      start: 2.5,
      end: 4.0
    }
  }
})

// Play specific sprites
sound.play('explosion')
sound.play('laser')
sound.play('powerup')
```

## Asset Integration

### Using PIXI.Assets

```javascript
import { Assets } from 'pixi.js'

// Add sound assets
Assets.add({ alias: 'background', src: 'music/bg.mp3' })
Assets.add({ alias: 'effects', src: 'sfx/effects.{ogg,mp3}' })

// Load assets
const sounds = await Assets.load(['background', 'effects'])

// Play loaded sounds
sounds.background.play({ loop: true })
sounds.effects.play()
```

### Multiple Format Support

```javascript
// Automatic format selection based on browser support
Assets.add({ 
  alias: 'music', 
  src: 'audio/music.{ogg,mp3,wav}' 
})

// Or specify multiple URLs
sound.add('music', [
  'audio/music.ogg',
  'audio/music.mp3',
  'audio/music.wav'
])
```

## Advanced Features

### Audio Streaming and Recording

```javascript
import { filters } from '@pixi/sound'

const stream = new MediaStream()
const recorder = new MediaRecorder(stream)
const streamFilter = new filters.StreamFilter()

// Setup recording
streamFilter.stream.getAudioTracks().forEach(track => {
  stream.addTrack(track)
})

recorder.ondataavailable = (event) => {
  if (event.data.size > 0) {
    const blob = new Blob([event.data], { type: recorder.mimeType })
    const url = URL.createObjectURL(blob)
    
    // Play recorded audio
    Sound.from({ url, autoPlay: true })
  }
}

// Apply filters and record
sound.filtersAll = [
  new filters.TelephoneFilter(),
  streamFilter  // Must be last in chain
]

const audioSound = Sound.from({
  url: 'input.mp3',
  autoPlay: true,
  loaded: () => recorder.start(),
  complete: () => recorder.stop()
})
```

### Waveform Visualization

```javascript
import { utils } from '@pixi/sound'
import { Texture, Sprite } from 'pixi.js'

const sound = await Assets.load('audio.mp3')

// Render waveform to texture
const baseTexture = utils.render(sound, {
  width: 1024,
  height: 128,
  fill: '#999999'
})

// Create sprite from waveform
const waveformSprite = new Sprite(new Texture(baseTexture))

// Add playhead indicator
const playhead = new Graphics()
  .rect(0, 0, 2, 128)
  .fill(0xff0000)

// Update playhead during playback
const instance = sound.play()
instance.on('progress', (progress) => {
  playhead.x = baseTexture.width * progress
})
```

### Utility Functions

```javascript
import { utils } from '@pixi/sound'

// Generate sine wave tone
const tone = utils.sineTone(440, 2) // 440Hz for 2 seconds
tone.play()

// Play sound once and destroy
utils.playOnce('sfx/explosion.mp3', () => {
  console.log('Sound finished and destroyed')
})

// Validate audio format support
const supported = utils.validateFormats(['mp3', 'ogg', 'wav'])
console.log('Supported formats:', supported)
```

## Performance Optimization

### Preloading Strategies

```javascript
// Preload critical sounds
const criticalSounds = [
  { alias: 'ui-click', src: 'ui/click.mp3' },
  { alias: 'ui-hover', src: 'ui/hover.mp3' }
]

Assets.add(criticalSounds)
await Assets.load(criticalSounds.map(s => s.alias))

// Lazy load background music
const backgroundMusic = Sound.from({
  url: 'music/background.mp3',
  preload: false,
  autoPlay: false
})
```

### Memory Management

```javascript
// Clean up unused sounds
sound.remove('unused-sound')

// Destroy sound instances
const soundInstance = Sound.from('temp.mp3')
soundInstance.destroy()

// Clear all sounds
sound.removeAll()
```

### Single Instance vs Multiple Instances

```javascript
// Single instance (stops previous playback)
const sound = Sound.from({
  url: 'music.mp3',
  singleInstance: true
})

// Multiple instances (allows overlapping)
const sound = Sound.from({
  url: 'effect.mp3',
  singleInstance: false
})
```

## Integration with vibe-kraft

For the AI-powered PixiJS interactive designer system:

### Dynamic Audio Generation
- Use utility functions for procedural audio generation
- Implement real-time audio parameter modification
- Support for dynamic filter application based on user interactions

### Interactive Audio Design
- Provide visual waveform representation for audio editing
- Enable real-time audio preview during design
- Support for audio sprite creation and management

### Performance Considerations
- Implement smart preloading based on usage patterns
- Use audio sprites for UI sounds and short effects
- Optimize filter chains for real-time performance

### React Integration Patterns
- Create React hooks for sound management
- Implement context providers for global audio state
- Support for component-based audio control

## Additional Resources

- [API Reference](./api-reference.md) - Complete API documentation
- [Examples](./examples.md) - Practical usage examples
- [Filters Guide](./filters-guide.md) - Comprehensive filter documentation
- [Performance Guide](./performance-guide.md) - Optimization techniques
