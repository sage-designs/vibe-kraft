/**
 * Editor Workspace Component
 * Main workspace area that displays the current editor
 */

'use client'

import { useEditorStore } from '@/stores/editor-store'
import { cn } from '@/lib/utils'

// Editor Components (will be created)
import { VisualEffectsEditor } from '@/components/editors/VisualEffectsEditor'
import { SoundEditor } from '@/components/editors/SoundEditor'
import { LayoutEditor } from '@/components/editors/LayoutEditor'
import { UIComponentsEditor } from '@/components/editors/UIComponentsEditor'
import { AnimationEditor } from '@/components/editors/AnimationEditor'
import { GameEditor } from '@/components/editors/GameEditor'

// UI Components
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

// Icons
import { 
  Filter,
  Volume2,
  Layout,
  MousePointer,
  Play,
  Gamepad2,
  Sparkles
} from 'lucide-react'

const editorComponents = {
  'visual-effects': VisualEffectsEditor,
  'sound': SoundEditor,
  'layout': LayoutEditor,
  'ui-components': UIComponentsEditor,
  'animation': AnimationEditor,
  'game': GameEditor
}

const editorInfo = {
  'visual-effects': {
    icon: Filter,
    title: 'Visual Effects Editor',
    description: 'Apply and customize PixiJS filters and visual effects',
    color: 'text-purple-500'
  },
  'sound': {
    icon: Volume2,
    title: 'Sound Editor',
    description: 'Audio integration with real-time effects and processing',
    color: 'text-blue-500'
  },
  'layout': {
    icon: Layout,
    title: 'Layout Editor',
    description: 'CSS Flexbox-style responsive layout system',
    color: 'text-orange-500'
  },
  'ui-components': {
    icon: MousePointer,
    title: 'UI Components Editor',
    description: 'Interactive UI elements and components',
    color: 'text-green-500'
  },
  'animation': {
    icon: Play,
    title: 'Animation Editor',
    description: 'Spine skeletal animation and timeline control',
    color: 'text-pink-500'
  },
  'game': {
    icon: Gamepad2,
    title: 'Game Editor',
    description: 'Complete game development environment',
    color: 'text-red-500'
  }
}

// Placeholder component for editors that aren't implemented yet
function PlaceholderEditor({ editorType }: { editorType: string }) {
  const info = editorInfo[editorType as keyof typeof editorInfo]
  const Icon = info.icon
  
  return (
    <div className="flex-1 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="p-4 rounded-full bg-muted">
                <Icon className={cn("h-8 w-8", info.color)} />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">{info.title}</h3>
              <p className="text-sm text-muted-foreground">
                {info.description}
              </p>
            </div>
            
            <div className="flex justify-center">
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Sparkles className="h-3 w-3" />
                <span>Coming Soon</span>
              </Badge>
            </div>
            
            <div className="text-xs text-muted-foreground">
              This editor is currently under development. 
              The Visual Effects Editor is available as a proof of concept.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function EditorWorkspace() {
  const currentEditor = useEditorStore(state => state.currentEditor)
  
  // Get the appropriate editor component
  const EditorComponent = editorComponents[currentEditor]
  
  return (
    <div className="flex flex-col h-full bg-background">
      {/* Editor Header */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center space-x-3">
          {(() => {
            const info = editorInfo[currentEditor]
            const Icon = info.icon
            return (
              <>
                <Icon className={cn("h-5 w-5", info.color)} />
                <div>
                  <h2 className="font-semibold text-sm">{info.title}</h2>
                  <p className="text-xs text-muted-foreground">{info.description}</p>
                </div>
              </>
            )
          })()}
        </div>
        
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-xs">
            {currentEditor.replace('-', ' ').toUpperCase()}
          </Badge>
        </div>
      </div>
      
      {/* Editor Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {EditorComponent ? (
          <EditorComponent />
        ) : (
          <PlaceholderEditor editorType={currentEditor} />
        )}
      </div>
    </div>
  )
}

export default EditorWorkspace
