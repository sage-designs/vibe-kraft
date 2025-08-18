/**
 * Advanced Timeline-based Animation Engine
 * Provides keyframe animation, easing functions, and timeline management
 */

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, MorphSVGPlugin)
}

export interface Keyframe {
  id: string
  time: number
  properties: Record<string, any>
  ease?: string
  duration?: number
}

export interface AnimationTrack {
  id: string
  name: string
  target: string | HTMLElement | any
  keyframes: Keyframe[]
  enabled: boolean
  locked: boolean
}

export interface TimelineConfig {
  id: string
  name: string
  duration: number
  repeat?: number
  yoyo?: boolean
  delay?: number
  timeScale?: number
}

export class TimelineEngine {
  private timelines: Map<string, gsap.core.Timeline> = new Map()
  private tracks: Map<string, AnimationTrack[]> = new Map()
  private currentTime: number = 0
  private isPlaying: boolean = false
  private callbacks: Map<string, Function[]> = new Map()

  constructor() {
    this.setupGlobalTimeline()
  }

  private setupGlobalTimeline() {
    // Setup global timeline controls
    gsap.globalTimeline.eventCallback('onUpdate', () => {
      this.currentTime = gsap.globalTimeline.time()
      this.emit('timeUpdate', this.currentTime)
    })
  }

  /**
   * Create a new timeline
   */
  createTimeline(config: TimelineConfig): gsap.core.Timeline {
    const timeline = gsap.timeline({
      duration: config.duration,
      repeat: config.repeat || 0,
      yoyo: config.yoyo || false,
      delay: config.delay || 0,
      timeScale: config.timeScale || 1,
      onComplete: () => this.emit('timelineComplete', config.id),
      onStart: () => this.emit('timelineStart', config.id),
      onUpdate: () => this.emit('timelineUpdate', config.id)
    })

    this.timelines.set(config.id, timeline)
    this.tracks.set(config.id, [])
    
    return timeline
  }

  /**
   * Add animation track to timeline
   */
  addTrack(timelineId: string, track: AnimationTrack): void {
    const tracks = this.tracks.get(timelineId) || []
    tracks.push(track)
    this.tracks.set(timelineId, tracks)
    
    this.buildTimelineFromTracks(timelineId)
  }

  /**
   * Build GSAP timeline from tracks and keyframes
   */
  private buildTimelineFromTracks(timelineId: string): void {
    const timeline = this.timelines.get(timelineId)
    const tracks = this.tracks.get(timelineId)
    
    if (!timeline || !tracks) return

    // Clear existing timeline
    timeline.clear()

    tracks.forEach(track => {
      if (!track.enabled) return

      // Sort keyframes by time
      const sortedKeyframes = [...track.keyframes].sort((a, b) => a.time - b.time)
      
      sortedKeyframes.forEach((keyframe, index) => {
        const nextKeyframe = sortedKeyframes[index + 1]
        const duration = keyframe.duration || 
          (nextKeyframe ? nextKeyframe.time - keyframe.time : 1)

        timeline.to(track.target, {
          ...keyframe.properties,
          duration,
          ease: keyframe.ease || 'power2.out'
        }, keyframe.time)
      })
    })
  }

  /**
   * Advanced easing functions
   */
  static easingFunctions = {
    // Elastic
    elasticOut: 'elastic.out(1, 0.3)',
    elasticIn: 'elastic.in(1, 0.3)',
    elasticInOut: 'elastic.inOut(1, 0.3)',
    
    // Bounce
    bounceOut: 'bounce.out',
    bounceIn: 'bounce.in',
    bounceInOut: 'bounce.inOut',
    
    // Back
    backOut: 'back.out(1.7)',
    backIn: 'back.in(1.7)',
    backInOut: 'back.inOut(1.7)',
    
    // Expo
    expoOut: 'expo.out',
    expoIn: 'expo.in',
    expoInOut: 'expo.inOut',
    
    // Circ
    circOut: 'circ.out',
    circIn: 'circ.in',
    circInOut: 'circ.inOut',
    
    // Custom cubic bezier
    customBezier: (x1: number, y1: number, x2: number, y2: number) => 
      `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`
  }

  /**
   * Create scroll-triggered animation
   */
  createScrollAnimation(config: {
    trigger: string | HTMLElement
    start?: string
    end?: string
    scrub?: boolean | number
    pin?: boolean
    animation: gsap.core.Timeline
    onUpdate?: (progress: number) => void
  }): ScrollTrigger {
    return ScrollTrigger.create({
      trigger: config.trigger,
      start: config.start || 'top 80%',
      end: config.end || 'bottom 20%',
      scrub: config.scrub || false,
      pin: config.pin || false,
      animation: config.animation,
      onUpdate: (self) => {
        config.onUpdate?.(self.progress)
      }
    })
  }

  /**
   * Create morphing animation between shapes
   */
  createMorphAnimation(config: {
    target: string | SVGElement
    shapes: string[]
    duration: number
    ease?: string
    repeat?: number
  }): gsap.core.Timeline {
    const timeline = gsap.timeline({
      repeat: config.repeat || 0,
      yoyo: true
    })

    config.shapes.forEach((shape, index) => {
      if (index === 0) return
      
      timeline.to(config.target, {
        morphSVG: shape,
        duration: config.duration,
        ease: config.ease || 'power2.inOut'
      })
    })

    return timeline
  }

  /**
   * Create motion path animation
   */
  createMotionPathAnimation(config: {
    target: string | HTMLElement
    path: string | SVGPathElement
    duration: number
    autoRotate?: boolean
    ease?: string
    align?: string | HTMLElement
  }): gsap.core.Tween {
    return gsap.to(config.target, {
      motionPath: {
        path: config.path,
        autoRotate: config.autoRotate || false,
        align: config.align
      },
      duration: config.duration,
      ease: config.ease || 'none'
    })
  }

  /**
   * Play timeline
   */
  play(timelineId: string): void {
    const timeline = this.timelines.get(timelineId)
    if (timeline) {
      timeline.play()
      this.isPlaying = true
    }
  }

  /**
   * Pause timeline
   */
  pause(timelineId: string): void {
    const timeline = this.timelines.get(timelineId)
    if (timeline) {
      timeline.pause()
      this.isPlaying = false
    }
  }

  /**
   * Stop timeline
   */
  stop(timelineId: string): void {
    const timeline = this.timelines.get(timelineId)
    if (timeline) {
      timeline.progress(0).pause()
      this.isPlaying = false
    }
  }

  /**
   * Seek to specific time
   */
  seek(timelineId: string, time: number): void {
    const timeline = this.timelines.get(timelineId)
    if (timeline) {
      timeline.seek(time)
    }
  }

  /**
   * Get timeline duration
   */
  getDuration(timelineId: string): number {
    const timeline = this.timelines.get(timelineId)
    return timeline ? timeline.duration() : 0
  }

  /**
   * Get current progress (0-1)
   */
  getProgress(timelineId: string): number {
    const timeline = this.timelines.get(timelineId)
    return timeline ? timeline.progress() : 0
  }

  /**
   * Event system
   */
  on(event: string, callback: Function): void {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, [])
    }
    this.callbacks.get(event)!.push(callback)
  }

  private emit(event: string, ...args: any[]): void {
    const callbacks = this.callbacks.get(event)
    if (callbacks) {
      callbacks.forEach(callback => callback(...args))
    }
  }

  /**
   * Cleanup
   */
  destroy(): void {
    this.timelines.forEach(timeline => timeline.kill())
    this.timelines.clear()
    this.tracks.clear()
    this.callbacks.clear()
    ScrollTrigger.killAll()
  }
}

export const timelineEngine = new TimelineEngine()
