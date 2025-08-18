/**
 * Animation Editor Component
 * Placeholder for Spine skeletal animation editor
 */

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Play, Sparkles } from 'lucide-react'

export function AnimationEditor() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-full bg-pink-500/10">
              <Play className="h-6 w-6 text-pink-500" />
            </div>
            <div>
              <CardTitle>Animation Editor</CardTitle>
              <CardDescription>
                Spine skeletal animation and timeline control
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Sparkles className="h-3 w-3" />
              <span>Coming Soon</span>
            </Badge>
          </div>
          
          <div className="text-sm text-muted-foreground space-y-2">
            <p>The Animation Editor will include:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>@esotericsoftware/spine-pixi-v8 integration</li>
              <li>Timeline controls and keyframes</li>
              <li>Animation blending and transitions</li>
              <li>Bone manipulation tools</li>
              <li>AI-powered animation generation</li>
            </ul>
          </div>
          
          <div className="text-xs text-muted-foreground text-center">
            Switch to the Visual Effects Editor to see the working implementation.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AnimationEditor
