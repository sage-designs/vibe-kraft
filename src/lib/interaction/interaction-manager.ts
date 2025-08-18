/**
 * Advanced Interaction Manager
 * Handles mouse, touch, gesture recognition, and interactive hotspots
 */

export interface Point {
  x: number
  y: number
}

export interface InteractionEvent {
  type: string
  target: HTMLElement | null
  position: Point
  deltaPosition?: Point
  velocity?: Point
  pressure?: number
  timestamp: number
  originalEvent: Event
}

export interface GestureEvent extends InteractionEvent {
  gestureType: 'tap' | 'double-tap' | 'long-press' | 'swipe' | 'pinch' | 'rotate'
  direction?: 'up' | 'down' | 'left' | 'right'
  distance?: number
  scale?: number
  rotation?: number
  duration?: number
}

export interface HotspotConfig {
  id: string
  element: HTMLElement
  bounds: DOMRect
  interactive: boolean
  hoverEffect?: boolean
  clickEffect?: boolean
  data?: any
}

export interface InteractionConfig {
  enableMouse: boolean
  enableTouch: boolean
  enableGestures: boolean
  enableHotspots: boolean
  gestureThreshold: number
  longPressDelay: number
  doubleTapDelay: number
  swipeThreshold: number
}

export class InteractionManager {
  private config: InteractionConfig
  private element: HTMLElement
  private hotspots: Map<string, HotspotConfig> = new Map()
  private callbacks: Map<string, Function[]> = new Map()
  private isPointerDown: boolean = false
  private pointerStartPosition: Point = { x: 0, y: 0 }
  private pointerCurrentPosition: Point = { x: 0, y: 0 }
  private pointerStartTime: number = 0
  private lastTapTime: number = 0
  private longPressTimer: number | null = null
  private velocity: Point = { x: 0, y: 0 }
  private lastMoveTime: number = 0
  private touches: Map<number, Point> = new Map()
  private initialTouchDistance: number = 0
  private initialTouchAngle: number = 0

  constructor(element: HTMLElement, config: Partial<InteractionConfig> = {}) {
    this.element = element
    this.config = {
      enableMouse: true,
      enableTouch: true,
      enableGestures: true,
      enableHotspots: true,
      gestureThreshold: 10,
      longPressDelay: 500,
      doubleTapDelay: 300,
      swipeThreshold: 50,
      ...config
    }

    this.setupEventListeners()
  }

  private setupEventListeners(): void {
    if (this.config.enableMouse) {
      this.element.addEventListener('mousedown', this.handlePointerDown.bind(this))
      this.element.addEventListener('mousemove', this.handlePointerMove.bind(this))
      this.element.addEventListener('mouseup', this.handlePointerUp.bind(this))
      this.element.addEventListener('mouseleave', this.handlePointerLeave.bind(this))
      this.element.addEventListener('wheel', this.handleWheel.bind(this))
    }

    if (this.config.enableTouch) {
      this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false })
      this.element.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false })
      this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false })
      this.element.addEventListener('touchcancel', this.handleTouchCancel.bind(this))
    }

    // Prevent context menu on long press
    this.element.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  private getPointerPosition(event: MouseEvent | Touch): Point {
    const rect = this.element.getBoundingClientRect()
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    }
  }

  private handlePointerDown(event: MouseEvent): void {
    this.isPointerDown = true
    this.pointerStartPosition = this.getPointerPosition(event)
    this.pointerCurrentPosition = { ...this.pointerStartPosition }
    this.pointerStartTime = Date.now()
    this.lastMoveTime = this.pointerStartTime

    this.startLongPressTimer()
    this.checkHotspotInteraction(this.pointerStartPosition, 'pointerdown')

    this.emit('pointerdown', {
      type: 'pointerdown',
      target: event.target as HTMLElement,
      position: this.pointerStartPosition,
      timestamp: this.pointerStartTime,
      originalEvent: event
    })
  }

  private handlePointerMove(event: MouseEvent): void {
    const currentPosition = this.getPointerPosition(event)
    const currentTime = Date.now()
    
    if (this.isPointerDown) {
      const deltaPosition = {
        x: currentPosition.x - this.pointerCurrentPosition.x,
        y: currentPosition.y - this.pointerCurrentPosition.y
      }

      // Calculate velocity
      const deltaTime = currentTime - this.lastMoveTime
      if (deltaTime > 0) {
        this.velocity = {
          x: deltaPosition.x / deltaTime,
          y: deltaPosition.y / deltaTime
        }
      }

      this.emit('pointermove', {
        type: 'pointermove',
        target: event.target as HTMLElement,
        position: currentPosition,
        deltaPosition,
        velocity: this.velocity,
        timestamp: currentTime,
        originalEvent: event
      })

      // Cancel long press if moved too much
      const distance = this.getDistance(this.pointerStartPosition, currentPosition)
      if (distance > this.config.gestureThreshold) {
        this.cancelLongPress()
      }
    } else {
      // Hover detection
      this.checkHotspotInteraction(currentPosition, 'hover')
    }

    this.pointerCurrentPosition = currentPosition
    this.lastMoveTime = currentTime
  }

  private handlePointerUp(event: MouseEvent): void {
    if (!this.isPointerDown) return

    const endPosition = this.getPointerPosition(event)
    const endTime = Date.now()
    const duration = endTime - this.pointerStartTime
    const distance = this.getDistance(this.pointerStartPosition, endPosition)

    this.cancelLongPress()
    this.isPointerDown = false

    // Check for tap/click
    if (distance < this.config.gestureThreshold && duration < 500) {
      this.handleTap(endPosition, endTime)
    }

    // Check for swipe
    if (distance > this.config.swipeThreshold && duration < 1000) {
      this.handleSwipe(this.pointerStartPosition, endPosition, duration)
    }

    this.checkHotspotInteraction(endPosition, 'pointerup')

    this.emit('pointerup', {
      type: 'pointerup',
      target: event.target as HTMLElement,
      position: endPosition,
      velocity: this.velocity,
      timestamp: endTime,
      originalEvent: event
    })
  }

  private handlePointerLeave(event: MouseEvent): void {
    this.isPointerDown = false
    this.cancelLongPress()
    this.clearHotspotHover()
  }

  private handleWheel(event: WheelEvent): void {
    const position = this.getPointerPosition(event)
    
    this.emit('wheel', {
      type: 'wheel',
      target: event.target as HTMLElement,
      position,
      deltaPosition: { x: event.deltaX, y: event.deltaY },
      timestamp: Date.now(),
      originalEvent: event
    })
  }

  private handleTouchStart(event: TouchEvent): void {
    event.preventDefault()
    
    this.touches.clear()
    for (let i = 0; i < event.touches.length; i++) {
      const touch = event.touches[i]
      this.touches.set(touch.identifier, this.getPointerPosition(touch))
    }

    if (event.touches.length === 1) {
      // Single touch - treat as pointer
      const touch = event.touches[0]
      const position = this.getPointerPosition(touch)
      this.pointerStartPosition = position
      this.pointerCurrentPosition = position
      this.pointerStartTime = Date.now()
      this.isPointerDown = true
      this.startLongPressTimer()
    } else if (event.touches.length === 2) {
      // Multi-touch gestures
      const touch1 = this.getPointerPosition(event.touches[0])
      const touch2 = this.getPointerPosition(event.touches[1])
      this.initialTouchDistance = this.getDistance(touch1, touch2)
      this.initialTouchAngle = this.getAngle(touch1, touch2)
    }
  }

  private handleTouchMove(event: TouchEvent): void {
    event.preventDefault()

    if (event.touches.length === 1) {
      // Single touch movement
      const touch = event.touches[0]
      const position = this.getPointerPosition(touch)
      
      if (this.isPointerDown) {
        const distance = this.getDistance(this.pointerStartPosition, position)
        if (distance > this.config.gestureThreshold) {
          this.cancelLongPress()
        }
      }
      
      this.pointerCurrentPosition = position
    } else if (event.touches.length === 2) {
      // Multi-touch gestures
      const touch1 = this.getPointerPosition(event.touches[0])
      const touch2 = this.getPointerPosition(event.touches[1])
      const currentDistance = this.getDistance(touch1, touch2)
      const currentAngle = this.getAngle(touch1, touch2)

      // Pinch gesture
      if (this.initialTouchDistance > 0) {
        const scale = currentDistance / this.initialTouchDistance
        this.emit('pinch', {
          type: 'pinch',
          gestureType: 'pinch',
          target: event.target as HTMLElement,
          position: this.getMidpoint(touch1, touch2),
          scale,
          timestamp: Date.now(),
          originalEvent: event
        } as GestureEvent)
      }

      // Rotation gesture
      if (this.initialTouchAngle !== undefined) {
        const rotation = currentAngle - this.initialTouchAngle
        this.emit('rotate', {
          type: 'rotate',
          gestureType: 'rotate',
          target: event.target as HTMLElement,
          position: this.getMidpoint(touch1, touch2),
          rotation,
          timestamp: Date.now(),
          originalEvent: event
        } as GestureEvent)
      }
    }
  }

  private handleTouchEnd(event: TouchEvent): void {
    event.preventDefault()

    if (event.touches.length === 0) {
      // All touches ended
      const endTime = Date.now()
      const duration = endTime - this.pointerStartTime

      this.cancelLongPress()

      if (this.isPointerDown && duration < 500) {
        const distance = this.getDistance(this.pointerStartPosition, this.pointerCurrentPosition)
        
        if (distance < this.config.gestureThreshold) {
          this.handleTap(this.pointerCurrentPosition, endTime)
        } else if (distance > this.config.swipeThreshold) {
          this.handleSwipe(this.pointerStartPosition, this.pointerCurrentPosition, duration)
        }
      }

      this.isPointerDown = false
    }

    this.touches.clear()
    this.initialTouchDistance = 0
    this.initialTouchAngle = 0
  }

  private handleTouchCancel(event: TouchEvent): void {
    this.isPointerDown = false
    this.cancelLongPress()
    this.touches.clear()
  }

  private handleTap(position: Point, timestamp: number): void {
    const timeSinceLastTap = timestamp - this.lastTapTime

    if (timeSinceLastTap < this.config.doubleTapDelay) {
      // Double tap
      this.emit('doubletap', {
        type: 'doubletap',
        gestureType: 'double-tap',
        target: null,
        position,
        timestamp,
        originalEvent: new Event('doubletap')
      } as GestureEvent)
    } else {
      // Single tap
      this.emit('tap', {
        type: 'tap',
        gestureType: 'tap',
        target: null,
        position,
        timestamp,
        originalEvent: new Event('tap')
      } as GestureEvent)
    }

    this.lastTapTime = timestamp
    this.checkHotspotInteraction(position, 'tap')
  }

  private handleSwipe(start: Point, end: Point, duration: number): void {
    const deltaX = end.x - start.x
    const deltaY = end.y - start.y
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
    
    let direction: 'up' | 'down' | 'left' | 'right'
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      direction = deltaX > 0 ? 'right' : 'left'
    } else {
      direction = deltaY > 0 ? 'down' : 'up'
    }

    this.emit('swipe', {
      type: 'swipe',
      gestureType: 'swipe',
      target: null,
      position: end,
      direction,
      distance,
      duration,
      timestamp: Date.now(),
      originalEvent: new Event('swipe')
    } as GestureEvent)
  }

  private startLongPressTimer(): void {
    this.longPressTimer = window.setTimeout(() => {
      if (this.isPointerDown) {
        this.emit('longpress', {
          type: 'longpress',
          gestureType: 'long-press',
          target: null,
          position: this.pointerCurrentPosition,
          duration: this.config.longPressDelay,
          timestamp: Date.now(),
          originalEvent: new Event('longpress')
        } as GestureEvent)
      }
    }, this.config.longPressDelay)
  }

  private cancelLongPress(): void {
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer)
      this.longPressTimer = null
    }
  }

  private getDistance(p1: Point, p2: Point): number {
    const dx = p2.x - p1.x
    const dy = p2.y - p1.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  private getAngle(p1: Point, p2: Point): number {
    return Math.atan2(p2.y - p1.y, p2.x - p1.x)
  }

  private getMidpoint(p1: Point, p2: Point): Point {
    return {
      x: (p1.x + p2.x) / 2,
      y: (p1.y + p2.y) / 2
    }
  }

  // Hotspot management
  addHotspot(config: HotspotConfig): void {
    this.hotspots.set(config.id, config)
  }

  removeHotspot(id: string): void {
    this.hotspots.delete(id)
  }

  private checkHotspotInteraction(position: Point, eventType: string): void {
    this.hotspots.forEach((hotspot, id) => {
      if (!hotspot.interactive) return

      const isInside = this.isPointInBounds(position, hotspot.bounds)
      
      if (isInside) {
        this.emit(`hotspot-${eventType}`, {
          hotspotId: id,
          hotspot,
          position,
          eventType
        })
      }
    })
  }

  private clearHotspotHover(): void {
    this.hotspots.forEach((hotspot, id) => {
      this.emit('hotspot-leave', {
        hotspotId: id,
        hotspot
      })
    })
  }

  private isPointInBounds(point: Point, bounds: DOMRect): boolean {
    return point.x >= bounds.left && 
           point.x <= bounds.right && 
           point.y >= bounds.top && 
           point.y <= bounds.bottom
  }

  // Event system
  on(event: string, callback: Function): void {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, [])
    }
    this.callbacks.get(event)!.push(callback)
  }

  off(event: string, callback: Function): void {
    const callbacks = this.callbacks.get(event)
    if (callbacks) {
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  private emit(event: string, data: any): void {
    const callbacks = this.callbacks.get(event)
    if (callbacks) {
      callbacks.forEach(callback => callback(data))
    }
  }

  destroy(): void {
    this.cancelLongPress()
    this.callbacks.clear()
    this.hotspots.clear()
    this.touches.clear()

    // Remove event listeners
    if (this.config.enableMouse) {
      this.element.removeEventListener('mousedown', this.handlePointerDown.bind(this))
      this.element.removeEventListener('mousemove', this.handlePointerMove.bind(this))
      this.element.removeEventListener('mouseup', this.handlePointerUp.bind(this))
      this.element.removeEventListener('mouseleave', this.handlePointerLeave.bind(this))
      this.element.removeEventListener('wheel', this.handleWheel.bind(this))
    }

    if (this.config.enableTouch) {
      this.element.removeEventListener('touchstart', this.handleTouchStart.bind(this))
      this.element.removeEventListener('touchmove', this.handleTouchMove.bind(this))
      this.element.removeEventListener('touchend', this.handleTouchEnd.bind(this))
      this.element.removeEventListener('touchcancel', this.handleTouchCancel.bind(this))
    }
  }
}
