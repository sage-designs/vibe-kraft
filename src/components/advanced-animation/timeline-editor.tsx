'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Play, Pause, Square, SkipBack, SkipForward } from 'lucide-react'
import { timelineEngine, TimelineConfig, AnimationTrack, Keyframe, TimelineEngine } from '@/lib/animation/timeline-engine'

interface TimelineEditorProps {
  onTimelineChange?: (timeline: any) => void
  className?: string
}

export function TimelineEditor({ onTimelineChange, className }: TimelineEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(10)
  const [isPlaying, setIsPlaying] = useState(false)
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null)
  const [tracks, setTracks] = useState<AnimationTrack[]>([])
  const [timelineId] = useState(() => `timeline-${Date.now()}`)

  // Initialize timeline
  useEffect(() => {
    const config: TimelineConfig = {
      id: timelineId,
      name: 'Main Timeline',
      duration,
      repeat: 0,
      yoyo: false
    }

    const timeline = timelineEngine.createTimeline(config)
    
    // Listen for timeline updates
    timelineEngine.on('timeUpdate', setCurrentTime)
    timelineEngine.on('timelineComplete', () => setIsPlaying(false))

    return () => {
      timelineEngine.destroy()
    }
  }, [timelineId, duration])

  // Draw timeline canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    drawTimeline(ctx, canvas.width, canvas.height)
  }, [tracks, currentTime, duration])

  const drawTimeline = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Clear canvas
    ctx.clearRect(0, 0, width, height)

    // Draw background
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(0, 0, width, height)

    // Draw time ruler
    const timeScale = width / duration
    ctx.strokeStyle = '#444'
    ctx.lineWidth = 1

    for (let i = 0; i <= duration; i++) {
      const x = i * timeScale
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 30)
      ctx.stroke()

      // Time labels
      ctx.fillStyle = '#fff'
      ctx.font = '12px Arial'
      ctx.fillText(`${i}s`, x + 2, 20)
    }

    // Draw tracks
    const trackHeight = 60
    const trackSpacing = 10
    
    tracks.forEach((track, index) => {
      const y = 40 + index * (trackHeight + trackSpacing)
      
      // Track background
      ctx.fillStyle = track.enabled ? '#2a2a2a' : '#1a1a1a'
      ctx.fillRect(0, y, width, trackHeight)

      // Track border
      ctx.strokeStyle = selectedTrack === track.id ? '#0ea5e9' : '#444'
      ctx.lineWidth = 2
      ctx.strokeRect(0, y, width, trackHeight)

      // Track name
      ctx.fillStyle = '#fff'
      ctx.font = '14px Arial'
      ctx.fillText(track.name, 10, y + 20)

      // Draw keyframes
      track.keyframes.forEach(keyframe => {
        const x = keyframe.time * timeScale
        
        // Keyframe diamond
        ctx.fillStyle = '#0ea5e9'
        ctx.beginPath()
        ctx.moveTo(x, y + 25)
        ctx.lineTo(x + 8, y + 35)
        ctx.lineTo(x, y + 45)
        ctx.lineTo(x - 8, y + 35)
        ctx.closePath()
        ctx.fill()

        // Keyframe border
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 1
        ctx.stroke()
      })
    })

    // Draw playhead
    const playheadX = currentTime * timeScale
    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(playheadX, 0)
    ctx.lineTo(playheadX, height)
    ctx.stroke()

    // Playhead handle
    ctx.fillStyle = '#ef4444'
    ctx.fillRect(playheadX - 5, 0, 10, 20)
  }, [tracks, currentTime, duration, selectedTrack])

  const handlePlay = () => {
    if (isPlaying) {
      timelineEngine.pause(timelineId)
    } else {
      timelineEngine.play(timelineId)
    }
    setIsPlaying(!isPlaying)
  }

  const handleStop = () => {
    timelineEngine.stop(timelineId)
    setIsPlaying(false)
    setCurrentTime(0)
  }

  const handleSeek = (time: number) => {
    timelineEngine.seek(timelineId, time)
    setCurrentTime(time)
  }

  const addTrack = () => {
    const newTrack: AnimationTrack = {
      id: `track-${Date.now()}`,
      name: `Track ${tracks.length + 1}`,
      target: 'element',
      keyframes: [],
      enabled: true,
      locked: false
    }

    setTracks(prev => [...prev, newTrack])
    timelineEngine.addTrack(timelineId, newTrack)
  }

  const addKeyframe = () => {
    if (!selectedTrack) return

    const newKeyframe: Keyframe = {
      id: `keyframe-${Date.now()}`,
      time: currentTime,
      properties: {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        opacity: 1
      },
      ease: 'power2.out'
    }

    setTracks(prev => prev.map(track => {
      if (track.id === selectedTrack) {
        return {
          ...track,
          keyframes: [...track.keyframes, newKeyframe].sort((a, b) => a.time - b.time)
        }
      }
      return track
    }))
  }

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    // Check if clicking on playhead area
    if (y < 30) {
      const timeScale = canvas.width / duration
      const clickTime = x / timeScale
      handleSeek(Math.max(0, Math.min(duration, clickTime)))
      return
    }

    // Check if clicking on a track
    const trackHeight = 60
    const trackSpacing = 10
    const trackIndex = Math.floor((y - 40) / (trackHeight + trackSpacing))
    
    if (trackIndex >= 0 && trackIndex < tracks.length) {
      setSelectedTrack(tracks[trackIndex].id)
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Timeline Editor</CardTitle>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={handlePlay}>
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          <Button size="sm" onClick={handleStop}>
            <Square className="w-4 h-4" />
          </Button>
          <Button size="sm" onClick={() => handleSeek(0)}>
            <SkipBack className="w-4 h-4" />
          </Button>
          <Button size="sm" onClick={() => handleSeek(duration)}>
            <SkipForward className="w-4 h-4" />
          </Button>
          
          <div className="flex items-center gap-2 ml-4">
            <Label>Time:</Label>
            <span className="text-sm font-mono">{currentTime.toFixed(2)}s</span>
          </div>
          
          <div className="flex items-center gap-2 ml-4">
            <Label>Duration:</Label>
            <Input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-20"
              min="1"
              max="60"
            />
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Timeline Canvas */}
          <canvas
            ref={canvasRef}
            width={800}
            height={Math.max(200, 40 + tracks.length * 70)}
            className="border border-gray-300 cursor-pointer"
            onClick={handleCanvasClick}
          />

          {/* Controls */}
          <div className="flex gap-2">
            <Button onClick={addTrack}>Add Track</Button>
            <Button onClick={addKeyframe} disabled={!selectedTrack}>
              Add Keyframe
            </Button>
          </div>

          {/* Track Properties */}
          {selectedTrack && (
            <Card>
              <CardHeader>
                <CardTitle>Track Properties</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Track Name</Label>
                    <Input
                      value={tracks.find(t => t.id === selectedTrack)?.name || ''}
                      onChange={(e) => {
                        setTracks(prev => prev.map(track => 
                          track.id === selectedTrack 
                            ? { ...track, name: e.target.value }
                            : track
                        ))
                      }}
                    />
                  </div>
                  
                  <div>
                    <Label>Target Element</Label>
                    <Input
                      value={tracks.find(t => t.id === selectedTrack)?.target as string || ''}
                      onChange={(e) => {
                        setTracks(prev => prev.map(track => 
                          track.id === selectedTrack 
                            ? { ...track, target: e.target.value }
                            : track
                        ))
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Easing Functions */}
          <Card>
            <CardHeader>
              <CardTitle>Easing Functions</CardTitle>
            </CardHeader>
            <CardContent>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select easing function" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="linear">Linear</SelectItem>
                  <SelectItem value="power2.out">Power2 Out</SelectItem>
                  <SelectItem value="power2.in">Power2 In</SelectItem>
                  <SelectItem value="power2.inOut">Power2 InOut</SelectItem>
                  <SelectItem value="elastic.out">Elastic Out</SelectItem>
                  <SelectItem value="bounce.out">Bounce Out</SelectItem>
                  <SelectItem value="back.out">Back Out</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  )
}
