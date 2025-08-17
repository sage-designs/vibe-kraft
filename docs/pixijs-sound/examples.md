# PixiJS Sound Examples

Practical examples demonstrating PixiJS Sound usage patterns for the vibe-kraft AI-powered designer system.

## Basic Sound Management

### Simple Sound Playback

```javascript
import { sound } from '@pixi/sound'

// Add and play a sound
sound.add('click', 'sounds/ui-click.mp3')
sound.play('click')

// Play with options
sound.play('click', {
  volume: 0.5,
  speed: 1.2,
  loop: false
})
```

### Sound with Callbacks

```javascript
import { Sound } from '@pixi/sound'

const backgroundMusic = Sound.from({
  url: 'music/background.mp3',
  autoPlay: false,
  preload: true,
  volume: 0.3,
  loop: true,
  loaded: (err, sound) => {
    if (err) {
      console.error('Failed to load sound:', err)
      return
    }
    console.log('Background music loaded')
    sound.play()
  },
  complete: () => {
    console.log('Background music finished')
  }
})
```

### Multiple Format Support

```javascript
// Automatic format selection
sound.add('explosion', [
  'sfx/explosion.ogg',
  'sfx/explosion.mp3',
  'sfx/explosion.wav'
])

// Using PIXI.Assets with format fallback
import { Assets } from 'pixi.js'

Assets.add({ 
  alias: 'music', 
  src: 'audio/background.{ogg,mp3}' 
})

const music = await Assets.load('music')
music.play({ loop: true, volume: 0.4 })
```

## Interactive Audio Examples

### UI Sound System

```javascript
class UISoundManager {
  constructor() {
    this.sounds = new Map()
    this.volume = 0.7
    this.enabled = true
  }

  async init() {
    // Load UI sounds
    const uiSounds = {
      'button-hover': 'ui/hover.mp3',
      'button-click': 'ui/click.mp3',
      'button-disabled': 'ui/disabled.mp3',
      'notification': 'ui/notification.mp3',
      'error': 'ui/error.mp3'
    }

    for (const [alias, url] of Object.entries(uiSounds)) {
      sound.add(alias, {
        url,
        preload: true,
        volume: this.volume
      })
    }
  }

  play(soundName, options = {}) {
    if (!this.enabled) return

    const finalOptions = {
      volume: this.volume,
      ...options
    }

    sound.play(soundName, finalOptions)
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume))
    
    // Update existing sounds
    for (const [alias] of this.sounds) {
      const soundInstance = sound.find(alias)
      if (soundInstance) {
        soundInstance.volume = this.volume
      }
    }
  }

  toggle() {
    this.enabled = !this.enabled
    if (!this.enabled) {
      sound.stopAll()
    }
  }
}

// Usage
const uiSounds = new UISoundManager()
await uiSounds.init()

// Button interactions
button.on('pointerover', () => uiSounds.play('button-hover'))
button.on('pointerdown', () => uiSounds.play('button-click'))
```

### Dynamic Music System

```javascript
class DynamicMusicManager {
  constructor() {
    this.currentTrack = null
    this.fadeTime = 2000 // 2 seconds
    this.tracks = new Map()
  }

  async loadTracks(trackList) {
    for (const [name, url] of Object.entries(trackList)) {
      const track = Sound.from({
        url,
        preload: true,
        loop: true,
        volume: 0
      })
      this.tracks.set(name, track)
    }
  }

  async crossfade(trackName, targetVolume = 0.5) {
    const newTrack = this.tracks.get(trackName)
    if (!newTrack) return

    // Start new track at volume 0
    newTrack.volume = 0
    const newInstance = newTrack.play()

    // Fade in new track
    this.fadeVolume(newTrack, targetVolume, this.fadeTime)

    // Fade out current track
    if (this.currentTrack) {
      this.fadeVolume(this.currentTrack, 0, this.fadeTime)
        .then(() => this.currentTrack.stop())
    }

    this.currentTrack = newTrack
    return newInstance
  }

  fadeVolume(sound, targetVolume, duration) {
    return new Promise(resolve => {
      const startVolume = sound.volume
      const volumeDiff = targetVolume - startVolume
      const startTime = Date.now()

      const updateVolume = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)
        
        sound.volume = startVolume + (volumeDiff * progress)

        if (progress < 1) {
          requestAnimationFrame(updateVolume)
        } else {
          resolve()
        }
      }

      updateVolume()
    })
  }

  stop() {
    if (this.currentTrack) {
      this.fadeVolume(this.currentTrack, 0, this.fadeTime / 2)
        .then(() => this.currentTrack.stop())
      this.currentTrack = null
    }
  }
}

// Usage
const musicManager = new DynamicMusicManager()

await musicManager.loadTracks({
  'menu': 'music/menu-theme.mp3',
  'gameplay': 'music/action-theme.mp3',
  'victory': 'music/victory-theme.mp3'
})

// Transition between tracks
musicManager.crossfade('menu', 0.3)
// Later...
musicManager.crossfade('gameplay', 0.5)
```

## Audio Effects and Filters

### Real-time Audio Processing

```javascript
import { filters } from '@pixi/sound'

class AudioEffectsProcessor {
  constructor() {
    this.filters = {
      reverb: new filters.ReverbFilter(),
      distortion: new filters.DistortionFilter(),
      equalizer: new filters.EqualizerFilter(),
      stereo: new filters.StereoFilter()
    }
    
    this.setupFilters()
  }

  setupFilters() {
    // Configure reverb
    this.filters.reverb.seconds = 2
    this.filters.reverb.decay = 1.5
    this.filters.reverb.reverse = false

    // Configure distortion
    this.filters.distortion.amount = 0

    // Configure stereo
    this.filters.stereo.pan = 0
  }

  applyReverbEffect(sound, intensity = 0.5) {
    this.filters.reverb.seconds = 1 + (intensity * 4)
    this.filters.reverb.decay = 0.5 + (intensity * 2)
    
    sound.filters = [this.filters.reverb]
  }

  applyDistortionEffect(sound, amount = 0.3) {
    this.filters.distortion.amount = amount
    sound.filters = [this.filters.distortion]
  }

  applyEqualizerPreset(sound, preset) {
    const presets = {
      'bass-boost': [10, 8, 5, 0, -2, -3, -2, 0, 2, 3],
      'treble-boost': [-3, -2, 0, 2, 3, 5, 8, 10, 12, 15],
      'vocal': [-2, -1, 0, 2, 4, 4, 3, 1, 0, -1],
      'rock': [5, 3, -1, -3, -1, 2, 4, 6, 7, 8]
    }

    const gains = presets[preset] || presets['bass-boost']
    
    gains.forEach((gain, index) => {
      this.filters.equalizer.setGain(index, gain)
    })

    sound.filters = [this.filters.equalizer]
  }

  applySpatialEffect(sound, position) {
    // position: -1 (left) to 1 (right)
    this.filters.stereo.pan = position
    sound.filters = [this.filters.stereo]
  }

  combineEffects(sound, effects) {
    const activeFilters = []

    if (effects.reverb) {
      this.filters.reverb.seconds = effects.reverb.seconds || 2
      this.filters.reverb.decay = effects.reverb.decay || 1
      activeFilters.push(this.filters.reverb)
    }

    if (effects.distortion) {
      this.filters.distortion.amount = effects.distortion.amount || 0.3
      activeFilters.push(this.filters.distortion)
    }

    if (effects.stereo) {
      this.filters.stereo.pan = effects.stereo.pan || 0
      activeFilters.push(this.filters.stereo)
    }

    sound.filters = activeFilters
  }
}

// Usage
const effectsProcessor = new AudioEffectsProcessor()

const sound = Sound.from('audio/voice.mp3')

// Apply single effects
effectsProcessor.applyReverbEffect(sound, 0.7)
effectsProcessor.applyEqualizerPreset(sound, 'vocal')

// Combine multiple effects
effectsProcessor.combineEffects(sound, {
  reverb: { seconds: 3, decay: 2 },
  stereo: { pan: 0.5 },
  distortion: { amount: 0.1 }
})
```

### Interactive Filter Controls

```javascript
class InteractiveAudioMixer {
  constructor(sound) {
    this.sound = sound
    this.filters = {
      equalizer: new filters.EqualizerFilter(),
      reverb: new filters.ReverbFilter(),
      stereo: new filters.StereoFilter()
    }
    
    this.sound.filters = Object.values(this.filters)
    this.setupControls()
  }

  setupControls() {
    // Create UI sliders for real-time control
    this.controls = {
      // Equalizer bands
      eq32: this.createSlider('32Hz', -40, 40, 0, (value) => {
        this.filters.equalizer.setGain(0, value)
      }),
      eq64: this.createSlider('64Hz', -40, 40, 0, (value) => {
        this.filters.equalizer.setGain(1, value)
      }),
      eq125: this.createSlider('125Hz', -40, 40, 0, (value) => {
        this.filters.equalizer.setGain(2, value)
      }),
      
      // Reverb controls
      reverbTime: this.createSlider('Reverb Time', 0, 5, 1, (value) => {
        this.filters.reverb.seconds = value
      }),
      reverbDecay: this.createSlider('Reverb Decay', 0, 5, 1, (value) => {
        this.filters.reverb.decay = value
      }),
      
      // Stereo control
      pan: this.createSlider('Pan', -1, 1, 0, (value) => {
        this.filters.stereo.pan = value
      })
    }
  }

  createSlider(label, min, max, initial, onChange) {
    // This would create actual UI elements in a real implementation
    return {
      label,
      min,
      max,
      value: initial,
      onChange,
      setValue: function(value) {
        this.value = Math.max(min, Math.min(max, value))
        this.onChange(this.value)
      }
    }
  }

  savePreset(name) {
    const preset = {
      equalizer: {},
      reverb: {
        seconds: this.filters.reverb.seconds,
        decay: this.filters.reverb.decay
      },
      stereo: {
        pan: this.filters.stereo.pan
      }
    }

    // Save equalizer settings
    for (let i = 0; i < 10; i++) {
      preset.equalizer[`band${i}`] = this.filters.equalizer.getGain(i)
    }

    localStorage.setItem(`audio-preset-${name}`, JSON.stringify(preset))
  }

  loadPreset(name) {
    const presetData = localStorage.getItem(`audio-preset-${name}`)
    if (!presetData) return

    const preset = JSON.parse(presetData)

    // Apply equalizer settings
    Object.entries(preset.equalizer).forEach(([band, gain]) => {
      const bandIndex = parseInt(band.replace('band', ''))
      this.filters.equalizer.setGain(bandIndex, gain)
    })

    // Apply reverb settings
    this.filters.reverb.seconds = preset.reverb.seconds
    this.filters.reverb.decay = preset.reverb.decay

    // Apply stereo settings
    this.filters.stereo.pan = preset.stereo.pan
  }
}
```

## Sound Sprites and Game Audio

### Sound Sprite Manager

```javascript
class SoundSpriteManager {
  constructor() {
    this.sprites = new Map()
  }

  async loadSpriteSheet(name, config) {
    const sound = Sound.from({
      url: config.url,
      sprites: config.sprites,
      preload: true
    })

    this.sprites.set(name, sound)
    return sound
  }

  play(spriteName, clipName, options = {}) {
    const sprite = this.sprites.get(spriteName)
    if (!sprite) {
      console.warn(`Sprite sheet '${spriteName}' not found`)
      return null
    }

    return sprite.play(clipName, options)
  }

  playRandomClip(spriteName, clipNames, options = {}) {
    const randomClip = clipNames[Math.floor(Math.random() * clipNames.length)]
    return this.play(spriteName, randomClip, options)
  }

  playSequence(spriteName, sequence, interval = 100) {
    let index = 0
    
    const playNext = () => {
      if (index < sequence.length) {
        this.play(spriteName, sequence[index])
        index++
        setTimeout(playNext, interval)
      }
    }

    playNext()
  }
}

// Usage
const spriteManager = new SoundSpriteManager()

// Load UI sound sprite
await spriteManager.loadSpriteSheet('ui-sounds', {
  url: 'audio/ui-sprite.mp3',
  sprites: {
    'click': { start: 0, end: 0.2 },
    'hover': { start: 0.3, end: 0.5 },
    'success': { start: 0.6, end: 1.1 },
    'error': { start: 1.2, end: 1.8 },
    'notification': { start: 2.0, end: 2.7 }
  }
})

// Load game effects sprite
await spriteManager.loadSpriteSheet('game-effects', {
  url: 'audio/effects-sprite.mp3',
  sprites: {
    'explosion-small': { start: 0, end: 0.8 },
    'explosion-large': { start: 1.0, end: 2.5 },
    'laser-shot': { start: 3.0, end: 3.3 },
    'powerup': { start: 3.5, end: 4.2 },
    'coin-collect': { start: 4.5, end: 4.8 }
  }
})

// Play specific clips
spriteManager.play('ui-sounds', 'click')
spriteManager.play('game-effects', 'explosion-large', { volume: 0.7 })

// Play random explosion
spriteManager.playRandomClip('game-effects', 
  ['explosion-small', 'explosion-large'], 
  { volume: 0.8 }
)

// Play sequence
spriteManager.playSequence('ui-sounds', 
  ['click', 'success', 'notification'], 
  200
)
```

## Advanced Audio Features

### Audio Visualization

```javascript
import { utils } from '@pixi/sound'
import { Graphics, Container } from 'pixi.js'

class AudioVisualizer extends Container {
  constructor(sound, options = {}) {
    super()
    
    this.sound = sound
    this.options = {
      width: 800,
      height: 200,
      barCount: 64,
      barColor: 0x00ff00,
      backgroundColor: 0x000000,
      ...options
    }
    
    this.setupVisualization()
  }

  setupVisualization() {
    // Create background
    this.background = new Graphics()
      .rect(0, 0, this.options.width, this.options.height)
      .fill(this.options.backgroundColor)
    this.addChild(this.background)

    // Create frequency bars
    this.bars = []
    const barWidth = this.options.width / this.options.barCount
    
    for (let i = 0; i < this.options.barCount; i++) {
      const bar = new Graphics()
      bar.x = i * barWidth
      bar.y = this.options.height
      this.bars.push(bar)
      this.addChild(bar)
    }

    // Setup audio analysis
    this.setupAudioAnalysis()
  }

  setupAudioAnalysis() {
    // This would require access to the WebAudio context
    // and analyzer node for real-time frequency analysis
    const context = this.sound.context
    if (!context) return

    this.analyzer = context.createAnalyser()
    this.analyzer.fftSize = 128
    this.dataArray = new Uint8Array(this.analyzer.frequencyBinCount)

    // Connect sound to analyzer
    // Note: This requires internal access to sound's audio nodes
    this.startVisualization()
  }

  startVisualization() {
    const animate = () => {
      if (!this.analyzer) return

      this.analyzer.getByteFrequencyData(this.dataArray)
      
      this.bars.forEach((bar, index) => {
        const value = this.dataArray[index] || 0
        const height = (value / 255) * this.options.height
        
        bar.clear()
          .rect(0, -height, this.options.width / this.options.barCount - 2, height)
          .fill(this.options.barColor)
      })

      requestAnimationFrame(animate)
    }

    animate()
  }
}

// Usage
const sound = Sound.from({
  url: 'music.mp3',
  preload: true,
  loaded: (err, sound) => {
    const visualizer = new AudioVisualizer(sound, {
      width: 800,
      height: 200,
      barCount: 32,
      barColor: 0x00ffff
    })
    
    app.stage.addChild(visualizer)
    sound.play()
  }
})
```

### Audio Recording and Playback

```javascript
import { filters } from '@pixi/sound'

class AudioRecorder {
  constructor() {
    this.isRecording = false
    this.recordedChunks = []
    this.mediaRecorder = null
    this.streamFilter = new filters.StreamFilter()
  }

  async startRecording(inputSound = null) {
    try {
      let stream

      if (inputSound) {
        // Record processed audio from a sound
        sound.filtersAll = [this.streamFilter]
        inputSound.play()
        stream = this.streamFilter.stream
      } else {
        // Record from microphone
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      }

      this.mediaRecorder = new MediaRecorder(stream)
      this.recordedChunks = []

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.recordedChunks.push(event.data)
        }
      }

      this.mediaRecorder.onstop = () => {
        this.createRecordedSound()
      }

      this.mediaRecorder.start()
      this.isRecording = true

    } catch (error) {
      console.error('Error starting recording:', error)
    }
  }

  stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop()
      this.isRecording = false
      
      // Clean up filters
      sound.filtersAll = []
    }
  }

  createRecordedSound() {
    const blob = new Blob(this.recordedChunks, { 
      type: 'audio/wav' 
    })
    
    const url = URL.createObjectURL(blob)
    
    const recordedSound = Sound.from({
      url,
      autoPlay: false,
      preload: true,
      loaded: (err, sound) => {
        if (!err) {
          console.log('Recording ready for playback')
          this.onRecordingReady?.(sound)
        }
      }
    })

    return recordedSound
  }

  downloadRecording() {
    if (this.recordedChunks.length === 0) return

    const blob = new Blob(this.recordedChunks, { 
      type: 'audio/wav' 
    })
    
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `recording-${Date.now()}.wav`
    a.click()
    
    URL.revokeObjectURL(url)
  }
}

// Usage
const recorder = new AudioRecorder()

recorder.onRecordingReady = (recordedSound) => {
  // Play the recorded audio
  recordedSound.play()
  
  // Apply effects to recorded audio
  recordedSound.filters = [
    new filters.ReverbFilter(),
    new filters.EqualizerFilter()
  ]
}

// Record from microphone
document.getElementById('record-mic').onclick = () => {
  if (recorder.isRecording) {
    recorder.stopRecording()
  } else {
    recorder.startRecording()
  }
}

// Record processed audio
document.getElementById('record-processed').onclick = () => {
  const inputSound = Sound.from('input-audio.mp3')
  recorder.startRecording(inputSound)
}
```

These examples demonstrate the comprehensive audio capabilities of PixiJS Sound, from basic playback to advanced real-time processing and visualization, making it ideal for the vibe-kraft AI-powered interactive designer system.
