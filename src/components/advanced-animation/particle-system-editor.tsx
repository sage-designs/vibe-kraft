'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { Application, Container } from 'pixi.js'
import { ParticleSystem, ParticleEmitter, EmitterConfig, ForceField } from '@/lib/animation/particle-system'

interface ParticleSystemEditorProps {
  onParticleSystemChange?: (system: ParticleSystem) => void
  className?: string
}

export function ParticleSystemEditor({ onParticleSystemChange, className }: ParticleSystemEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const appRef = useRef<Application | null>(null)
  const particleSystemRef = useRef<ParticleSystem | null>(null)
  const containerRef = useRef<Container | null>(null)
  const animationFrameRef = useRef<number>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [emitterConfig, setEmitterConfig] = useState<EmitterConfig>({
    position: { x: 400, y: 300 },
    rate: 50,
    maxParticles: 1000,
    particleLife: 3,
    particleLifeVariance: 1,
    initialVelocity: { x: 0, y: -50 },
    velocityVariance: { x: 30, y: 20 },
    size: 5,
    sizeVariance: 3,
    color: 0x00ff00,
    colorVariance: 0x333333,
    gravity: { x: 0, y: 20 },
    wind: { x: 0, y: 0 },
    friction: 0.98
  })

  const [forces, setForces] = useState<ForceField[]>([])
  const [selectedForce, setSelectedForce] = useState<string | null>(null)

  // Initialize PIXI application
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const app = new Application({
      view: canvas,
      width: 800,
      height: 600,
      backgroundColor: 0x000000,
      antialias: true
    })

    const container = new Container()
    app.stage.addChild(container)

    const particleSystem = new ParticleSystem(container)
    
    appRef.current = app
    containerRef.current = container
    particleSystemRef.current = particleSystem

    // Add initial emitter
    particleSystem.addEmitter('main', emitterConfig)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      app.destroy(true)
    }
  }, [])

  // Animation loop
  const animate = useCallback(() => {
    if (!isPlaying || !particleSystemRef.current || !appRef.current) return

    const deltaTime = appRef.current.ticker.deltaMS / 1000
    particleSystemRef.current.update(deltaTime)
    appRef.current.render()

    animationFrameRef.current = requestAnimationFrame(animate)
  }, [isPlaying])

  useEffect(() => {
    if (isPlaying) {
      animate()
    } else if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
    }
  }, [isPlaying, animate])

  // Update emitter configuration
  useEffect(() => {
    if (particleSystemRef.current) {
      particleSystemRef.current.removeEmitter('main')
      particleSystemRef.current.addEmitter('main', emitterConfig)
    }
  }, [emitterConfig])

  // Update forces
  useEffect(() => {
    if (particleSystemRef.current) {
      // Clear existing forces
      forces.forEach((_, index) => {
        particleSystemRef.current?.removeForce(`force-${index}`)
      })

      // Add new forces
      forces.forEach((force, index) => {
        particleSystemRef.current?.addForce(`force-${index}`, force)
      })
    }
  }, [forces])

  const handlePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const handleReset = () => {
    setIsPlaying(false)
    if (particleSystemRef.current) {
      particleSystemRef.current.destroy()
      const container = containerRef.current
      if (container) {
        const newParticleSystem = new ParticleSystem(container)
        newParticleSystem.addEmitter('main', emitterConfig)
        particleSystemRef.current = newParticleSystem
      }
    }
  }

  const updateEmitterConfig = (updates: Partial<EmitterConfig>) => {
    setEmitterConfig(prev => ({ ...prev, ...updates }))
  }

  const addForce = () => {
    const newForce: ForceField = {
      position: { x: 400, y: 300 },
      strength: 100,
      radius: 100,
      type: 'attract'
    }
    setForces(prev => [...prev, newForce])
  }

  const updateForce = (index: number, updates: Partial<ForceField>) => {
    setForces(prev => prev.map((force, i) => 
      i === index ? { ...force, ...updates } : force
    ))
  }

  const removeForce = (index: number) => {
    setForces(prev => prev.filter((_, i) => i !== index))
    if (selectedForce === `force-${index}`) {
      setSelectedForce(null)
    }
  }

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    // Update emitter position
    updateEmitterConfig({
      position: { x, y }
    })
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Particle System Editor</CardTitle>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={handlePlay}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Button size="sm" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
          
          <div className="flex items-center gap-2 ml-4">
            <Label>Particles:</Label>
            <span className="text-sm font-mono">
              {particleSystemRef.current?.getTotalParticleCount() || 0}
            </span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Canvas */}
          <div className="lg:col-span-2">
            <canvas
              ref={canvasRef}
              className="border border-gray-300 cursor-crosshair"
              onClick={handleCanvasClick}
            />
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Emitter Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Emitter Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Emission Rate</Label>
                  <Slider
                    value={[emitterConfig.rate]}
                    onValueChange={([value]) => updateEmitterConfig({ rate: value })}
                    min={1}
                    max={200}
                    step={1}
                  />
                  <span className="text-sm text-gray-500">{emitterConfig.rate} particles/sec</span>
                </div>

                <div>
                  <Label>Max Particles</Label>
                  <Slider
                    value={[emitterConfig.maxParticles]}
                    onValueChange={([value]) => updateEmitterConfig({ maxParticles: value })}
                    min={100}
                    max={5000}
                    step={100}
                  />
                  <span className="text-sm text-gray-500">{emitterConfig.maxParticles}</span>
                </div>

                <div>
                  <Label>Particle Life</Label>
                  <Slider
                    value={[emitterConfig.particleLife]}
                    onValueChange={([value]) => updateEmitterConfig({ particleLife: value })}
                    min={0.5}
                    max={10}
                    step={0.1}
                  />
                  <span className="text-sm text-gray-500">{emitterConfig.particleLife}s</span>
                </div>

                <div>
                  <Label>Particle Size</Label>
                  <Slider
                    value={[emitterConfig.size]}
                    onValueChange={([value]) => updateEmitterConfig({ size: value })}
                    min={1}
                    max={20}
                    step={0.5}
                  />
                  <span className="text-sm text-gray-500">{emitterConfig.size}px</span>
                </div>
              </CardContent>
            </Card>

            {/* Physics Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Physics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Gravity Y</Label>
                  <Slider
                    value={[emitterConfig.gravity.y]}
                    onValueChange={([value]) => updateEmitterConfig({ 
                      gravity: { ...emitterConfig.gravity, y: value }
                    })}
                    min={-100}
                    max={100}
                    step={1}
                  />
                  <span className="text-sm text-gray-500">{emitterConfig.gravity.y}</span>
                </div>

                <div>
                  <Label>Wind X</Label>
                  <Slider
                    value={[emitterConfig.wind.x]}
                    onValueChange={([value]) => updateEmitterConfig({ 
                      wind: { ...emitterConfig.wind, x: value }
                    })}
                    min={-50}
                    max={50}
                    step={1}
                  />
                  <span className="text-sm text-gray-500">{emitterConfig.wind.x}</span>
                </div>

                <div>
                  <Label>Friction</Label>
                  <Slider
                    value={[emitterConfig.friction]}
                    onValueChange={([value]) => updateEmitterConfig({ friction: value })}
                    min={0.9}
                    max={1}
                    step={0.01}
                  />
                  <span className="text-sm text-gray-500">{emitterConfig.friction}</span>
                </div>
              </CardContent>
            </Card>

            {/* Force Fields */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Force Fields</CardTitle>
                <Button size="sm" onClick={addForce}>Add Force</Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {forces.map((force, index) => (
                  <div key={index} className="p-3 border rounded">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Force {index + 1}</span>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => removeForce(index)}
                      >
                        Remove
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <Label>Type</Label>
                        <Select
                          value={force.type}
                          onValueChange={(value: any) => updateForce(index, { type: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="attract">Attract</SelectItem>
                            <SelectItem value="repel">Repel</SelectItem>
                            <SelectItem value="vortex">Vortex</SelectItem>
                            <SelectItem value="turbulence">Turbulence</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Strength</Label>
                        <Slider
                          value={[force.strength]}
                          onValueChange={([value]) => updateForce(index, { strength: value })}
                          min={-200}
                          max={200}
                          step={5}
                        />
                        <span className="text-sm text-gray-500">{force.strength}</span>
                      </div>

                      <div>
                        <Label>Radius</Label>
                        <Slider
                          value={[force.radius]}
                          onValueChange={([value]) => updateForce(index, { radius: value })}
                          min={10}
                          max={300}
                          step={5}
                        />
                        <span className="text-sm text-gray-500">{force.radius}px</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
