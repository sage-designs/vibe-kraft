'use client'

import React, { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { 
  OrbitControls, 
  Environment, 
  PerspectiveCamera,
  Effects,
  Sphere,
  Box,
  Plane
} from '@react-three/drei'
import { 
  EffectComposer, 
  Bloom, 
  ChromaticAberration, 
  Glitch, 
  Noise, 
  Vignette,
  DepthOfField,
  SMAA
} from '@react-three/postprocessing'
import { BlendFunction, GlitchMode } from 'postprocessing'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import * as THREE from 'three'

interface EffectConfig {
  bloom: {
    enabled: boolean
    intensity: number
    luminanceThreshold: number
    luminanceSmoothing: number
  }
  chromaticAberration: {
    enabled: boolean
    offset: number
  }
  glitch: {
    enabled: boolean
    delay: number
    duration: number
    strength: number
  }
  noise: {
    enabled: boolean
    opacity: number
  }
  vignette: {
    enabled: boolean
    offset: number
    darkness: number
  }
  depthOfField: {
    enabled: boolean
    focusDistance: number
    focalLength: number
    bokehScale: number
  }
}

interface AnimatedMeshProps {
  position: [number, number, number]
  color: string
  type: 'sphere' | 'box' | 'plane'
}

function AnimatedMesh({ position, color, type }: AnimatedMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.5
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.5
    }
  })

  const geometry = {
    sphere: <sphereGeometry args={[1, 32, 32]} />,
    box: <boxGeometry args={[1, 1, 1]} />,
    plane: <planeGeometry args={[2, 2]} />
  }

  return (
    <mesh ref={meshRef} position={position}>
      {geometry[type]}
      <meshStandardMaterial 
        color={color} 
        metalness={0.7} 
        roughness={0.2}
        emissive={color}
        emissiveIntensity={0.1}
      />
    </mesh>
  )
}

function Scene() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 10]} />
      <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
      
      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff0000" />
      
      {/* Animated objects */}
      <AnimatedMesh position={[-3, 0, 0]} color="#ff6b6b" type="sphere" />
      <AnimatedMesh position={[0, 0, 0]} color="#4ecdc4" type="box" />
      <AnimatedMesh position={[3, 0, 0]} color="#45b7d1" type="sphere" />
      <AnimatedMesh position={[0, 3, -2]} color="#96ceb4" type="plane" />
      
      {/* Environment */}
      <Environment preset="city" />
    </>
  )
}

interface PostProcessingEffectsProps {
  config: EffectConfig
}

function PostProcessingEffects({ config }: PostProcessingEffectsProps) {
  return (
    <EffectComposer>
      <SMAA />
      
      {config.bloom.enabled && (
        <Bloom
          intensity={config.bloom.intensity}
          luminanceThreshold={config.bloom.luminanceThreshold}
          luminanceSmoothing={config.bloom.luminanceSmoothing}
          blendFunction={BlendFunction.ADD}
        />
      )}
      
      {config.chromaticAberration.enabled && (
        <ChromaticAberration
          offset={[config.chromaticAberration.offset, config.chromaticAberration.offset]}
          blendFunction={BlendFunction.NORMAL}
        />
      )}
      
      {config.glitch.enabled && (
        <Glitch
          delay={[config.glitch.delay, config.glitch.delay + config.glitch.duration]}
          duration={[config.glitch.duration, config.glitch.duration]}
          strength={[config.glitch.strength, config.glitch.strength]}
          mode={GlitchMode.SPORADIC}
        />
      )}
      
      {config.noise.enabled && (
        <Noise
          opacity={config.noise.opacity}
          blendFunction={BlendFunction.OVERLAY}
        />
      )}
      
      {config.vignette.enabled && (
        <Vignette
          offset={config.vignette.offset}
          darkness={config.vignette.darkness}
          blendFunction={BlendFunction.MULTIPLY}
        />
      )}
      
      {config.depthOfField.enabled && (
        <DepthOfField
          focusDistance={config.depthOfField.focusDistance}
          focalLength={config.depthOfField.focalLength}
          bokehScale={config.depthOfField.bokehScale}
        />
      )}
    </EffectComposer>
  )
}

interface ThreeEffectsStudioProps {
  className?: string
}

export function ThreeEffectsStudio({ className }: ThreeEffectsStudioProps) {
  const [effectConfig, setEffectConfig] = useState<EffectConfig>({
    bloom: {
      enabled: true,
      intensity: 1.0,
      luminanceThreshold: 0.9,
      luminanceSmoothing: 0.025
    },
    chromaticAberration: {
      enabled: false,
      offset: 0.002
    },
    glitch: {
      enabled: false,
      delay: 1.5,
      duration: 0.6,
      strength: 0.3
    },
    noise: {
      enabled: false,
      opacity: 0.1
    },
    vignette: {
      enabled: false,
      offset: 0.5,
      darkness: 0.5
    },
    depthOfField: {
      enabled: false,
      focusDistance: 0.1,
      focalLength: 0.02,
      bokehScale: 2.0
    }
  })

  const updateEffect = (effect: keyof EffectConfig, property: string, value: any) => {
    setEffectConfig(prev => ({
      ...prev,
      [effect]: {
        ...prev[effect],
        [property]: value
      }
    }))
  }

  const presets = {
    default: {
      bloom: { enabled: true, intensity: 1.0, luminanceThreshold: 0.9, luminanceSmoothing: 0.025 },
      chromaticAberration: { enabled: false, offset: 0.002 },
      glitch: { enabled: false, delay: 1.5, duration: 0.6, strength: 0.3 },
      noise: { enabled: false, opacity: 0.1 },
      vignette: { enabled: false, offset: 0.5, darkness: 0.5 },
      depthOfField: { enabled: false, focusDistance: 0.1, focalLength: 0.02, bokehScale: 2.0 }
    },
    cyberpunk: {
      bloom: { enabled: true, intensity: 2.0, luminanceThreshold: 0.7, luminanceSmoothing: 0.1 },
      chromaticAberration: { enabled: true, offset: 0.005 },
      glitch: { enabled: true, delay: 2.0, duration: 0.3, strength: 0.5 },
      noise: { enabled: true, opacity: 0.15 },
      vignette: { enabled: true, offset: 0.3, darkness: 0.8 },
      depthOfField: { enabled: false, focusDistance: 0.1, focalLength: 0.02, bokehScale: 2.0 }
    },
    dreamy: {
      bloom: { enabled: true, intensity: 1.5, luminanceThreshold: 0.8, luminanceSmoothing: 0.3 },
      chromaticAberration: { enabled: false, offset: 0.002 },
      glitch: { enabled: false, delay: 1.5, duration: 0.6, strength: 0.3 },
      noise: { enabled: false, opacity: 0.1 },
      vignette: { enabled: true, offset: 0.6, darkness: 0.3 },
      depthOfField: { enabled: true, focusDistance: 0.05, focalLength: 0.05, bokehScale: 4.0 }
    }
  }

  const applyPreset = (presetName: keyof typeof presets) => {
    setEffectConfig(presets[presetName])
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Three.js Effects Studio</CardTitle>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => applyPreset('default')}>Default</Button>
          <Button size="sm" onClick={() => applyPreset('cyberpunk')}>Cyberpunk</Button>
          <Button size="sm" onClick={() => applyPreset('dreamy')}>Dreamy</Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 3D Canvas */}
          <div className="lg:col-span-2">
            <div className="w-full h-[600px] border border-gray-300 rounded">
              <Canvas>
                <Suspense fallback={null}>
                  <Scene />
                  <PostProcessingEffects config={effectConfig} />
                </Suspense>
              </Canvas>
            </div>
          </div>

          {/* Effect Controls */}
          <div className="space-y-4">
            <Tabs defaultValue="bloom" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="bloom">Bloom</TabsTrigger>
                <TabsTrigger value="distortion">Distortion</TabsTrigger>
                <TabsTrigger value="other">Other</TabsTrigger>
              </TabsList>
              
              <TabsContent value="bloom" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Bloom Effect</CardTitle>
                      <Switch
                        checked={effectConfig.bloom.enabled}
                        onCheckedChange={(checked) => updateEffect('bloom', 'enabled', checked)}
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Intensity</Label>
                      <Slider
                        value={[effectConfig.bloom.intensity]}
                        onValueChange={([value]) => updateEffect('bloom', 'intensity', value)}
                        min={0}
                        max={3}
                        step={0.1}
                        disabled={!effectConfig.bloom.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.bloom.intensity}</span>
                    </div>

                    <div>
                      <Label>Threshold</Label>
                      <Slider
                        value={[effectConfig.bloom.luminanceThreshold]}
                        onValueChange={([value]) => updateEffect('bloom', 'luminanceThreshold', value)}
                        min={0}
                        max={1}
                        step={0.01}
                        disabled={!effectConfig.bloom.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.bloom.luminanceThreshold}</span>
                    </div>

                    <div>
                      <Label>Smoothing</Label>
                      <Slider
                        value={[effectConfig.bloom.luminanceSmoothing]}
                        onValueChange={([value]) => updateEffect('bloom', 'luminanceSmoothing', value)}
                        min={0}
                        max={1}
                        step={0.001}
                        disabled={!effectConfig.bloom.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.bloom.luminanceSmoothing}</span>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="distortion" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Chromatic Aberration</CardTitle>
                      <Switch
                        checked={effectConfig.chromaticAberration.enabled}
                        onCheckedChange={(checked) => updateEffect('chromaticAberration', 'enabled', checked)}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <Label>Offset</Label>
                      <Slider
                        value={[effectConfig.chromaticAberration.offset]}
                        onValueChange={([value]) => updateEffect('chromaticAberration', 'offset', value)}
                        min={0}
                        max={0.01}
                        step={0.0001}
                        disabled={!effectConfig.chromaticAberration.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.chromaticAberration.offset}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Glitch Effect</CardTitle>
                      <Switch
                        checked={effectConfig.glitch.enabled}
                        onCheckedChange={(checked) => updateEffect('glitch', 'enabled', checked)}
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Delay</Label>
                      <Slider
                        value={[effectConfig.glitch.delay]}
                        onValueChange={([value]) => updateEffect('glitch', 'delay', value)}
                        min={0.5}
                        max={5}
                        step={0.1}
                        disabled={!effectConfig.glitch.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.glitch.delay}s</span>
                    </div>

                    <div>
                      <Label>Duration</Label>
                      <Slider
                        value={[effectConfig.glitch.duration]}
                        onValueChange={([value]) => updateEffect('glitch', 'duration', value)}
                        min={0.1}
                        max={2}
                        step={0.1}
                        disabled={!effectConfig.glitch.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.glitch.duration}s</span>
                    </div>

                    <div>
                      <Label>Strength</Label>
                      <Slider
                        value={[effectConfig.glitch.strength]}
                        onValueChange={([value]) => updateEffect('glitch', 'strength', value)}
                        min={0}
                        max={1}
                        step={0.01}
                        disabled={!effectConfig.glitch.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.glitch.strength}</span>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="other" className="space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Vignette</CardTitle>
                      <Switch
                        checked={effectConfig.vignette.enabled}
                        onCheckedChange={(checked) => updateEffect('vignette', 'enabled', checked)}
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Offset</Label>
                      <Slider
                        value={[effectConfig.vignette.offset]}
                        onValueChange={([value]) => updateEffect('vignette', 'offset', value)}
                        min={0}
                        max={1}
                        step={0.01}
                        disabled={!effectConfig.vignette.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.vignette.offset}</span>
                    </div>

                    <div>
                      <Label>Darkness</Label>
                      <Slider
                        value={[effectConfig.vignette.darkness]}
                        onValueChange={([value]) => updateEffect('vignette', 'darkness', value)}
                        min={0}
                        max={1}
                        step={0.01}
                        disabled={!effectConfig.vignette.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.vignette.darkness}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Noise</CardTitle>
                      <Switch
                        checked={effectConfig.noise.enabled}
                        onCheckedChange={(checked) => updateEffect('noise', 'enabled', checked)}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <Label>Opacity</Label>
                      <Slider
                        value={[effectConfig.noise.opacity]}
                        onValueChange={([value]) => updateEffect('noise', 'opacity', value)}
                        min={0}
                        max={1}
                        step={0.01}
                        disabled={!effectConfig.noise.enabled}
                      />
                      <span className="text-sm text-gray-500">{effectConfig.noise.opacity}</span>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
