'use client'

import { useEffect, useRef, useState } from 'react'
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js'
import { BloomFilter, GlowFilter } from 'pixi-filters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Play, Pause, RotateCcw, Palette, Zap, Music } from 'lucide-react'

export default function PixiDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const appRef = useRef<Application | null>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [currentEffect, setCurrentEffect] = useState('bloom')
  const [fps, setFps] = useState(60)

  useEffect(() => {
    if (!canvasRef.current) return

    // Initialize PixiJS Application
    const app = new Application()
    appRef.current = app

    const initApp = async () => {
      await app.init({
        canvas: canvasRef.current!,
        width: 800,
        height: 400,
        backgroundColor: 0x1a1a2e,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true,
      })

      // Create demo scene
      createDemoScene(app)
      
      // Start FPS monitoring
      let lastTime = performance.now()
      let frameCount = 0
      
      app.ticker.add(() => {
        frameCount++
        const currentTime = performance.now()
        if (currentTime - lastTime >= 1000) {
          setFps(Math.round(frameCount * 1000 / (currentTime - lastTime)))
          frameCount = 0
          lastTime = currentTime
        }
      })
    }

    initApp()

    return () => {
      if (appRef.current) {
        appRef.current.destroy(true, { children: true, texture: true })
      }
    }
  }, [])

  const createDemoScene = (app: Application) => {
    const container = new Container()
    app.stage.addChild(container)

    // Create animated graphics
    const graphics = new Graphics()
    container.addChild(graphics)

    // Create text
    const style = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 36,
      fontWeight: 'bold',
      fill: ['#ffffff', '#00ff99'],
      stroke: '#4a1850',
      strokeThickness: 5,
      dropShadow: true,
      dropShadowColor: '#000000',
      dropShadowBlur: 4,
      dropShadowAngle: Math.PI / 6,
      dropShadowDistance: 6,
    })

    const text = new Text('vibe-kraft', style)
    text.x = app.screen.width / 2
    text.y = app.screen.height / 2 - 50
    text.anchor.set(0.5)
    container.addChild(text)

    // Create subtitle
    const subtitleStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 18,
      fill: '#cccccc',
      align: 'center',
    })

    const subtitle = new Text('AI-Powered PixiJS Interactive Designer', subtitleStyle)
    subtitle.x = app.screen.width / 2
    subtitle.y = app.screen.height / 2 + 20
    subtitle.anchor.set(0.5)
    container.addChild(subtitle)

    // Create animated particles
    const particles: Graphics[] = []
    for (let i = 0; i < 50; i++) {
      const particle = new Graphics()
      particle.beginFill(Math.random() * 0xffffff)
      particle.drawCircle(0, 0, Math.random() * 3 + 1)
      particle.endFill()
      particle.x = Math.random() * app.screen.width
      particle.y = Math.random() * app.screen.height
      particle.alpha = Math.random() * 0.8 + 0.2
      
      // Add custom properties for animation
      ;(particle as any).vx = (Math.random() - 0.5) * 2
      ;(particle as any).vy = (Math.random() - 0.5) * 2
      ;(particle as any).life = Math.random() * 100 + 50
      
      particles.push(particle)
      container.addChild(particle)
    }

    // Apply initial filter
    applyFilter(container, currentEffect)

    // Animation loop
    app.ticker.add((delta) => {
      if (!isPlaying) return

      // Animate text
      text.rotation += 0.01 * delta
      text.scale.set(1 + Math.sin(app.ticker.lastTime * 0.003) * 0.1)

      // Animate subtitle
      subtitle.alpha = 0.7 + Math.sin(app.ticker.lastTime * 0.005) * 0.3

      // Animate graphics
      graphics.clear()
      graphics.lineStyle(2, 0x00ff99, 0.8)
      
      const time = app.ticker.lastTime * 0.01
      for (let i = 0; i < 5; i++) {
        const x = app.screen.width / 2 + Math.cos(time + i) * (100 + i * 20)
        const y = app.screen.height / 2 + Math.sin(time + i) * (50 + i * 10)
        
        if (i === 0) {
          graphics.moveTo(x, y)
        } else {
          graphics.lineTo(x, y)
        }
      }

      // Animate particles
      particles.forEach((particle, index) => {
        particle.x += (particle as any).vx * delta
        particle.y += (particle as any).vy * delta
        
        // Wrap around screen
        if (particle.x < 0) particle.x = app.screen.width
        if (particle.x > app.screen.width) particle.x = 0
        if (particle.y < 0) particle.y = app.screen.height
        if (particle.y > app.screen.height) particle.y = 0
        
        // Fade effect
        ;(particle as any).life -= delta
        if ((particle as any).life <= 0) {
          particle.alpha = Math.random() * 0.8 + 0.2
          ;(particle as any).life = Math.random() * 100 + 50
        }
      })
    })
  }

  const applyFilter = (container: Container, effectType: string) => {
    container.filters = []
    
    switch (effectType) {
      case 'bloom':
        const bloom = new BloomFilter({
          blur: 2,
          strength: 1.5,
          threshold: 0.5,
          quality: 4
        })
        container.filters = [bloom]
        break
        
      case 'glow':
        const glow = new GlowFilter({
          distance: 15,
          outerStrength: 2,
          innerStrength: 0,
          color: 0x00ff99,
          quality: 0.1
        })
        container.filters = [glow]
        break
        
      case 'none':
      default:
        container.filters = []
        break
    }
  }

  const togglePlayback = () => {
    if (appRef.current) {
      if (isPlaying) {
        appRef.current.ticker.stop()
      } else {
        appRef.current.ticker.start()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const resetDemo = () => {
    if (appRef.current) {
      appRef.current.stage.removeChildren()
      createDemoScene(appRef.current)
      setIsPlaying(true)
      if (!appRef.current.ticker.started) {
        appRef.current.ticker.start()
      }
    }
  }

  const changeEffect = (effect: string) => {
    setCurrentEffect(effect)
    if (appRef.current && appRef.current.stage.children.length > 0) {
      applyFilter(appRef.current.stage.children[0] as Container, effect)
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Demo Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="w-full h-auto border border-border rounded-lg shadow-lg bg-slate-900"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
        
        {/* Performance Overlay */}
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-black/50 text-white">
            {fps} FPS
          </Badge>
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Playback Controls */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Play className="mr-2 h-5 w-5" />
              Playback
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex space-x-2">
              <Button
                variant={isPlaying ? "default" : "outline"}
                size="sm"
                onClick={togglePlayback}
                className="flex-1"
              >
                {isPlaying ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Play
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={resetDemo}>
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Visual Effects */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Palette className="mr-2 h-5 w-5" />
              Effects
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={currentEffect === 'none' ? "default" : "outline"}
                size="sm"
                onClick={() => changeEffect('none')}
              >
                None
              </Button>
              <Button
                variant={currentEffect === 'bloom' ? "default" : "outline"}
                size="sm"
                onClick={() => changeEffect('bloom')}
              >
                Bloom
              </Button>
              <Button
                variant={currentEffect === 'glow' ? "default" : "outline"}
                size="sm"
                onClick={() => changeEffect('glow')}
              >
                Glow
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Features */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Zap className="mr-2 h-5 w-5" />
              Features
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>WebGL Rendering</span>
              <Badge variant="secondary" className="text-xs">Active</Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>GPU Filters</span>
              <Badge variant="secondary" className="text-xs">
                {currentEffect !== 'none' ? 'On' : 'Off'}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Particles</span>
              <Badge variant="secondary" className="text-xs">50</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              This demo showcases real-time PixiJS rendering with GPU-accelerated filters, 
              particle systems, and smooth animations running at 60 FPS.
            </p>
            <div className="flex justify-center space-x-4 text-xs text-muted-foreground">
              <span>• WebGL/WebGPU Rendering</span>
              <span>• Real-time Filters</span>
              <span>• Particle Systems</span>
              <span>• Responsive Design</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
