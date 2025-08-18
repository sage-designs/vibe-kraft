/**
 * Navigation Bar Component
 * Provides top-level navigation and editor switching functionality
 */

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useEditorStore, type EditorType } from '@/stores/editor-store'
import { useProjectStore } from '@/stores/project-store'
import { useAIStore } from '@/stores/ai-store'

// UI Components
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

// Icons
import { 
  Sparkles,
  Filter,
  Volume2,
  Layout,
  MousePointer,
  Play,
  Gamepad2,
  Save,
  Download,
  Settings,
  User,
  ChevronDown,
  Zap,
  Cpu
} from 'lucide-react'

const editorConfigs = {
  'visual-effects': {
    icon: Filter,
    label: 'Visual Effects',
    description: 'Apply and customize PixiJS filters',
    color: 'text-purple-500'
  },
  'sound': {
    icon: Volume2,
    label: 'Sound',
    description: 'Audio integration and effects',
    color: 'text-blue-500'
  },
  'layout': {
    icon: Layout,
    label: 'Layout',
    description: 'Responsive layout system',
    color: 'text-orange-500'
  },
  'ui-components': {
    icon: MousePointer,
    label: 'UI Components',
    description: 'Interactive UI elements',
    color: 'text-green-500'
  },
  'animation': {
    icon: Play,
    label: 'Animation',
    description: 'Spine skeletal animation',
    color: 'text-pink-500'
  },
  'game': {
    icon: Gamepad2,
    label: 'Game',
    description: 'Game development tools',
    color: 'text-red-500'
  }
} as const

export function NavigationBar() {
  const router = useRouter()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  
  // Store hooks
  const { currentEditor, setCurrentEditor } = useEditorStore(state => ({
    currentEditor: state.currentEditor,
    setCurrentEditor: state.setCurrentEditor
  }))
  
  const { currentProject, isDirty, isSaving, saveProject } = useProjectStore(state => ({
    currentProject: state.currentProject,
    isDirty: state.isDirty,
    isSaving: state.isSaving,
    saveProject: state.saveProject
  }))
  
  const { status } = useAIStore(state => ({
    status: state.status
  }))
  
  const handleEditorChange = (editorType: EditorType) => {
    setCurrentEditor(editorType)
  }
  
  const handleSave = async () => {
    if (currentProject && isDirty) {
      await saveProject()
    }
  }
  
  const handleExport = () => {
    // This would trigger the export dialog
    console.log('Export project')
  }
  
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center px-4">
        {/* Logo and Project Info */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg vibe-kraft-text-gradient">vibe-kraft</span>
          </div>
          
          <Separator orientation="vertical" className="h-6" />
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium">
              {currentProject?.name || 'Untitled Project'}
            </span>
            {isDirty && (
              <Badge variant="secondary" className="text-xs">
                Unsaved
              </Badge>
            )}
          </div>
        </div>
        
        {/* Editor Tabs */}
        <div className="flex-1 flex justify-center px-8">
          <Tabs value={currentEditor} onValueChange={handleEditorChange as any}>
            <TabsList className="grid grid-cols-6 w-fit">
              {Object.entries(editorConfigs).map(([key, config]) => {
                const Icon = config.icon
                return (
                  <Tooltip key={key}>
                    <TooltipTrigger asChild>
                      <TabsTrigger 
                        value={key}
                        className="flex items-center space-x-2 px-3"
                      >
                        <Icon className={cn("h-4 w-4", config.color)} />
                        <span className="hidden sm:inline">{config.label}</span>
                      </TabsTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-center">
                        <p className="font-medium">{config.label}</p>
                        <p className="text-xs text-muted-foreground">{config.description}</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                )
              })}
            </TabsList>
          </Tabs>
        </div>
        
        {/* Actions and Status */}
        <div className="flex items-center space-x-2">
          {/* AI Status */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center space-x-1 px-2 py-1 rounded-md bg-muted/50">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  status.isConnected ? "bg-green-500" : "bg-red-500"
                )} />
                <span className="text-xs font-medium">AI</span>
                {status.isGenerating && (
                  <div className="w-3 h-3 border border-primary border-t-transparent rounded-full animate-spin" />
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-1">
                <p className="font-medium">AI Service Status</p>
                <p className="text-xs">
                  {status.isConnected ? 'Connected' : 'Disconnected'}
                </p>
                <p className="text-xs">
                  Provider: {status.currentProvider}
                </p>
                {status.isGenerating && (
                  <p className="text-xs text-blue-400">Generating...</p>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
          
          {/* Performance Indicator */}
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center space-x-1 px-2 py-1 rounded-md bg-muted/50">
                <Zap className="w-3 h-3 text-yellow-500" />
                <span className="text-xs font-medium">60</span>
                <span className="text-xs text-muted-foreground">FPS</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-1">
                <p className="font-medium">Performance</p>
                <p className="text-xs">FPS: 60</p>
                <p className="text-xs">Render: 2.1ms</p>
                <p className="text-xs">Memory: 45MB</p>
              </div>
            </TooltipContent>
          </Tooltip>
          
          <Separator orientation="vertical" className="h-6" />
          
          {/* Save Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSave}
                disabled={!isDirty || isSaving}
                className="flex items-center space-x-1"
              >
                <Save className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {isSaving ? 'Saving...' : 'Save'}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Save Project (Ctrl+S)</p>
            </TooltipContent>
          </Tooltip>
          
          {/* Export Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExport}
                className="flex items-center space-x-1"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export Project</p>
            </TooltipContent>
          </Tooltip>
          
          <Separator orientation="vertical" className="h-6" />
          
          {/* User Menu */}
          <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center space-x-1">
                <User className="h-4 w-4" />
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/settings')}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/projects')}>
                Projects
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/templates')}>
                Templates
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/help')}>
                Help & Documentation
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/feedback')}>
                Send Feedback
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

export default NavigationBar
