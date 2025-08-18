'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Play, Pause, RotateCcw, Sparkles, Zap, Layers } from 'lucide-react'
import { timelineEngine, TimelineConfig } from '@/lib/animation/timeline-engine'
import { InteractionManager } from '@/lib/interaction/interaction-manager'

export default function InteractiveDemoPage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [interactionManager, setInteractionManager] = useState<InteractionManager | null>(null)
  const [interactions, setInteractions] = useState<string[]>([])

  useEffect(() => {
    if (!containerRef.current) return

    // Setup interaction manager
    const manager = new InteractionManager(containerRef.current, {
      enableMouse: true,
      enableTouch: true,
      enableGestures: true,
      enableHotspots: true
    })

    // Listen for interactions
    manager.on('tap', (event) => {
      setInteractions(prev => [...prev.slice(-4), `Tap at (${Math.round(event.position.x)}, ${Math.round(event.position.y)})`])
    })

    manager.on('swipe', (event) => {
      setInteractions(prev => [...prev.slice(-4), `Swipe ${event.direction} (${Math.round(event.distance)}px)`])
    })

    manager.on('longpress', (event) => {
      setInteractions(prev => [...prev.slice(-4), `Long press at (${Math.round(event.position.x)}, ${Math.round(event.position.y)})`])
    })

    manager.on('pinch', (event) => {
      setInteractions(prev => [...prev.slice(-4), `Pinch scale: ${event.scale?.toFixed(2)}`])
    })

    setInteractionManager(manager)

    // Setup timeline animation
    const timelineConfig: TimelineConfig = {
      id: 'demo-timeline',
      name: 'Demo Animation',
      duration: 5,
      repeat: -1,
      yoyo: true
    }

    const timeline = timelineEngine.createTimeline(timelineConfig)

    return () => {
      manager.destroy()
      timelineEngine.destroy()
    }
  }, [])

  const handlePlay = () => {
    if (isPlaying) {
      timelineEngine.pause('demo-timeline')
    } else {
      timelineEngine.play('demo-timeline')
    }
    setIsPlaying(!isPlaying)
  }

  const handleReset = () => {
    timelineEngine.stop('demo-timeline')
    setIsPlaying(false)
    setInteractions([])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Advanced Interactive Experiences Demo
          </h1>
          <p className="text-xl text-gray-300 mb-6">
            Experience the power of vibe-kraft's advanced animation and interaction systems
          </p>
          
          <div className="flex justify-center gap-4">
            <Button onClick={handlePlay} className="bg-green-600 hover:bg-green-700">
              {isPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
              {isPlaying ? 'Pause' : 'Play'} Animations
            </Button>
            <Button onClick={handleReset} variant="outline" className="text-white border-white hover:bg-white hover:text-black">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </div>

        {/* Interactive Demo Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main Interactive Canvas */}
          <div className="lg:col-span-2">
            <Card className="bg-black/20 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Interactive Canvas
                </CardTitle>
                <p className="text-gray-300 text-sm">
                  Try tapping, swiping, long pressing, or pinching (on mobile)
                </p>
              </CardHeader>
              <CardContent>
                <div
                  ref={containerRef}
                  className="w-full h-96 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg border border-white/20 cursor-pointer relative overflow-hidden"
                >
                  {/* Animated Elements */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-20 h-20 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full animate-pulse shadow-lg shadow-pink-500/50"></div>
                  </div>
                  
                  <div className="absolute top-10 left-10">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg animate-bounce shadow-lg shadow-green-400/50"></div>
                  </div>
                  
                  <div className="absolute bottom-10 right-10">
                    <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-spin shadow-lg shadow-yellow-400/50"></div>
                  </div>
                  
                  {/* Floating particles */}
                  {[...Array(20)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 bg-white rounded-full opacity-60"
                      style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 2}s`,
                        animation: `float ${2 + Math.random() * 3}s ease-in-out infinite alternate`
                      }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Interaction Log */}
          <div>
            <Card className="bg-black/20 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Interaction Log
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 h-80 overflow-y-auto">
                  {interactions.length === 0 ? (
                    <p className="text-gray-400 text-sm">No interactions yet. Try interacting with the canvas!</p>
                  ) : (
                    interactions.map((interaction, index) => (
                      <div key={index} className="p-2 bg-white/10 rounded text-white text-sm">
                        {interaction}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Feature Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-black/20 backdrop-blur-sm border-white/20 text-center">
            <CardContent className="p-6">
              <Sparkles className="w-12 h-12 mx-auto mb-4 text-yellow-400" />
              <h3 className="text-white font-semibold mb-2">Timeline Animations</h3>
              <p className="text-gray-300 text-sm">GSAP-powered keyframe animations with advanced easing</p>
              <Badge className="mt-2 bg-yellow-400/20 text-yellow-400">Active</Badge>
            </CardContent>
          </Card>

          <Card className="bg-black/20 backdrop-blur-sm border-white/20 text-center">
            <CardContent className="p-6">
              <Zap className="w-12 h-12 mx-auto mb-4 text-green-400" />
              <h3 className="text-white font-semibold mb-2">Particle Systems</h3>
              <p className="text-gray-300 text-sm">High-performance particles with physics simulation</p>
              <Badge className="mt-2 bg-green-400/20 text-green-400">Ready</Badge>
            </CardContent>
          </Card>

          <Card className="bg-black/20 backdrop-blur-sm border-white/20 text-center">
            <CardContent className="p-6">
              <Layers className="w-12 h-12 mx-auto mb-4 text-blue-400" />
              <h3 className="text-white font-semibold mb-2">WebGL Effects</h3>
              <p className="text-gray-300 text-sm">Shader-based post-processing and visual effects</p>
              <Badge className="mt-2 bg-blue-400/20 text-blue-400">Available</Badge>
            </CardContent>
          </Card>

          <Card className="bg-black/20 backdrop-blur-sm border-white/20 text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 mx-auto mb-4 text-purple-400 flex items-center justify-center">
                🎮
              </div>
              <h3 className="text-white font-semibold mb-2">Interactions</h3>
              <p className="text-gray-300 text-sm">Touch, gesture, and mouse interaction handling</p>
              <Badge className="mt-2 bg-purple-400/20 text-purple-400">Active</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="bg-black/20 backdrop-blur-sm border-white/20 text-center">
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold text-white mb-4">Ready to Create?</h2>
            <p className="text-gray-300 mb-6">
              Open the Advanced UI Editor to start building your own interactive experiences
            </p>
            <Button asChild className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600">
              <a href="/advanced-editor">
                Open Advanced Editor
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      <style jsx>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          100% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  )
}
