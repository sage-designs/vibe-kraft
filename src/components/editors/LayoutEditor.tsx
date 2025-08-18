/**
 * Layout Editor Component
 * Placeholder for CSS Flexbox-style layout system
 */

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Layout, Sparkles } from 'lucide-react'

export function LayoutEditor() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-full bg-orange-500/10">
              <Layout className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <CardTitle>Layout Editor</CardTitle>
              <CardDescription>
                CSS Flexbox-style responsive layout system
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
            <p>The Layout Editor will include:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>@pixi/layout integration</li>
              <li>CSS Flexbox-style properties</li>
              <li>Responsive design tools</li>
              <li>Percentage-based sizing</li>
              <li>AI-powered layout generation</li>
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

export default LayoutEditor
