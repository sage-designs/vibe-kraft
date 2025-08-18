/**
 * Advanced Particle System with Physics
 * Supports various particle behaviors, forces, and optimizations
 */

import { Container, Graphics, Texture, Sprite } from 'pixi.js'

export interface Vector2D {
  x: number
  y: number
}

export interface ParticleConfig {
  position: Vector2D
  velocity: Vector2D
  acceleration: Vector2D
  life: number
  maxLife: number
  size: number
  color: number
  alpha: number
  rotation: number
  rotationSpeed: number
  texture?: Texture
}

export interface EmitterConfig {
  position: Vector2D
  rate: number // particles per second
  maxParticles: number
  particleLife: number
  particleLifeVariance: number
  initialVelocity: Vector2D
  velocityVariance: Vector2D
  size: number
  sizeVariance: number
  color: number
  colorVariance: number
  gravity: Vector2D
  wind: Vector2D
  friction: number
  texture?: Texture
  blendMode?: number
}

export interface ForceField {
  position: Vector2D
  strength: number
  radius: number
  type: 'attract' | 'repel' | 'vortex' | 'turbulence'
}

export class Particle {
  public position: Vector2D
  public velocity: Vector2D
  public acceleration: Vector2D
  public life: number
  public maxLife: number
  public size: number
  public color: number
  public alpha: number
  public rotation: number
  public rotationSpeed: number
  public sprite: Graphics | Sprite
  public isDead: boolean = false

  constructor(config: ParticleConfig, container: Container) {
    this.position = { ...config.position }
    this.velocity = { ...config.velocity }
    this.acceleration = { ...config.acceleration }
    this.life = config.life
    this.maxLife = config.maxLife
    this.size = config.size
    this.color = config.color
    this.alpha = config.alpha
    this.rotation = config.rotation
    this.rotationSpeed = config.rotationSpeed

    // Create visual representation
    if (config.texture) {
      this.sprite = new Sprite(config.texture)
    } else {
      this.sprite = new Graphics()
      this.sprite.circle(0, 0, this.size)
      this.sprite.fill(this.color)
    }

    this.sprite.x = this.position.x
    this.sprite.y = this.position.y
    this.sprite.alpha = this.alpha
    this.sprite.rotation = this.rotation

    container.addChild(this.sprite)
  }

  update(deltaTime: number, forces: ForceField[] = []): void {
    if (this.isDead) return

    // Apply forces
    forces.forEach(force => this.applyForce(force))

    // Update physics
    this.velocity.x += this.acceleration.x * deltaTime
    this.velocity.y += this.acceleration.y * deltaTime
    this.position.x += this.velocity.x * deltaTime
    this.position.y += this.velocity.y * deltaTime

    // Update rotation
    this.rotation += this.rotationSpeed * deltaTime

    // Update life
    this.life -= deltaTime
    if (this.life <= 0) {
      this.isDead = true
      return
    }

    // Update visual properties
    const lifeRatio = this.life / this.maxLife
    this.alpha = lifeRatio
    this.size *= 0.999 // Slight shrinking over time

    // Update sprite
    this.sprite.x = this.position.x
    this.sprite.y = this.position.y
    this.sprite.alpha = this.alpha
    this.sprite.rotation = this.rotation
    this.sprite.scale.set(this.size / 10) // Normalize size

    // Reset acceleration for next frame
    this.acceleration.x = 0
    this.acceleration.y = 0
  }

  private applyForce(force: ForceField): void {
    const dx = force.position.x - this.position.x
    const dy = force.position.y - this.position.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance > force.radius) return

    const strength = force.strength * (1 - distance / force.radius)

    switch (force.type) {
      case 'attract':
        this.acceleration.x += (dx / distance) * strength
        this.acceleration.y += (dy / distance) * strength
        break
      
      case 'repel':
        this.acceleration.x -= (dx / distance) * strength
        this.acceleration.y -= (dy / distance) * strength
        break
      
      case 'vortex':
        this.acceleration.x += (-dy / distance) * strength
        this.acceleration.y += (dx / distance) * strength
        break
      
      case 'turbulence':
        this.acceleration.x += (Math.random() - 0.5) * strength
        this.acceleration.y += (Math.random() - 0.5) * strength
        break
    }
  }

  destroy(): void {
    if (this.sprite.parent) {
      this.sprite.parent.removeChild(this.sprite)
    }
    this.sprite.destroy()
  }
}

export class ParticleEmitter {
  private particles: Particle[] = []
  private particlePool: Particle[] = []
  private container: Container
  private config: EmitterConfig
  private emissionTimer: number = 0
  private isActive: boolean = true

  constructor(container: Container, config: EmitterConfig) {
    this.container = container
    this.config = { ...config }
  }

  update(deltaTime: number, forces: ForceField[] = []): void {
    if (!this.isActive) return

    // Emit new particles
    this.emissionTimer += deltaTime
    const emissionInterval = 1 / this.config.rate
    
    while (this.emissionTimer >= emissionInterval && this.particles.length < this.config.maxParticles) {
      this.emitParticle()
      this.emissionTimer -= emissionInterval
    }

    // Update existing particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i]
      particle.update(deltaTime, forces)

      if (particle.isDead) {
        this.recycleParticle(particle)
        this.particles.splice(i, 1)
      }
    }
  }

  private emitParticle(): void {
    const particle = this.getParticleFromPool()
    if (particle) {
      this.particles.push(particle)
    }
  }

  private getParticleFromPool(): Particle | null {
    // Try to reuse a particle from the pool
    if (this.particlePool.length > 0) {
      const particle = this.particlePool.pop()!
      this.resetParticle(particle)
      return particle
    }

    // Create new particle if pool is empty
    if (this.particles.length < this.config.maxParticles) {
      return this.createParticle()
    }

    return null
  }

  private createParticle(): Particle {
    const config: ParticleConfig = {
      position: {
        x: this.config.position.x + (Math.random() - 0.5) * 20,
        y: this.config.position.y + (Math.random() - 0.5) * 20
      },
      velocity: {
        x: this.config.initialVelocity.x + (Math.random() - 0.5) * this.config.velocityVariance.x,
        y: this.config.initialVelocity.y + (Math.random() - 0.5) * this.config.velocityVariance.y
      },
      acceleration: { x: 0, y: 0 },
      life: this.config.particleLife + (Math.random() - 0.5) * this.config.particleLifeVariance,
      maxLife: this.config.particleLife,
      size: this.config.size + (Math.random() - 0.5) * this.config.sizeVariance,
      color: this.config.color,
      alpha: 1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
      texture: this.config.texture
    }

    config.maxLife = config.life

    return new Particle(config, this.container)
  }

  private resetParticle(particle: Particle): void {
    particle.position.x = this.config.position.x + (Math.random() - 0.5) * 20
    particle.position.y = this.config.position.y + (Math.random() - 0.5) * 20
    particle.velocity.x = this.config.initialVelocity.x + (Math.random() - 0.5) * this.config.velocityVariance.x
    particle.velocity.y = this.config.initialVelocity.y + (Math.random() - 0.5) * this.config.velocityVariance.y
    particle.acceleration.x = 0
    particle.acceleration.y = 0
    particle.life = this.config.particleLife + (Math.random() - 0.5) * this.config.particleLifeVariance
    particle.maxLife = particle.life
    particle.size = this.config.size + (Math.random() - 0.5) * this.config.sizeVariance
    particle.alpha = 1
    particle.rotation = Math.random() * Math.PI * 2
    particle.rotationSpeed = (Math.random() - 0.5) * 0.1
    particle.isDead = false

    // Re-add to container if not already there
    if (!particle.sprite.parent) {
      this.container.addChild(particle.sprite)
    }
  }

  private recycleParticle(particle: Particle): void {
    // Remove from container but don't destroy
    if (particle.sprite.parent) {
      particle.sprite.parent.removeChild(particle.sprite)
    }
    
    // Add to pool for reuse
    this.particlePool.push(particle)
  }

  setPosition(x: number, y: number): void {
    this.config.position.x = x
    this.config.position.y = y
  }

  setActive(active: boolean): void {
    this.isActive = active
  }

  burst(count: number): void {
    for (let i = 0; i < count && this.particles.length < this.config.maxParticles; i++) {
      this.emitParticle()
    }
  }

  getParticleCount(): number {
    return this.particles.length
  }

  destroy(): void {
    this.particles.forEach(particle => particle.destroy())
    this.particlePool.forEach(particle => particle.destroy())
    this.particles = []
    this.particlePool = []
  }
}

export class ParticleSystem {
  private emitters: Map<string, ParticleEmitter> = new Map()
  private forces: Map<string, ForceField> = new Map()
  private container: Container

  constructor(container: Container) {
    this.container = container
  }

  addEmitter(id: string, config: EmitterConfig): ParticleEmitter {
    const emitter = new ParticleEmitter(this.container, config)
    this.emitters.set(id, emitter)
    return emitter
  }

  removeEmitter(id: string): void {
    const emitter = this.emitters.get(id)
    if (emitter) {
      emitter.destroy()
      this.emitters.delete(id)
    }
  }

  addForce(id: string, force: ForceField): void {
    this.forces.set(id, force)
  }

  removeForce(id: string): void {
    this.forces.delete(id)
  }

  update(deltaTime: number): void {
    const forceArray = Array.from(this.forces.values())
    this.emitters.forEach(emitter => {
      emitter.update(deltaTime, forceArray)
    })
  }

  getTotalParticleCount(): number {
    let total = 0
    this.emitters.forEach(emitter => {
      total += emitter.getParticleCount()
    })
    return total
  }

  destroy(): void {
    this.emitters.forEach(emitter => emitter.destroy())
    this.emitters.clear()
    this.forces.clear()
  }
}
