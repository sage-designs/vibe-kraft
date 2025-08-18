/**
 * Main Application Layout
 * Provides the core layout structure for the vibe-kraft editor system
 */

'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useEditorStore } from '@/stores/editor-store'
import { useAIStore } from '@/stores/ai-store'
import { useProjectStore } from '@/stores/project-store'

// Components
import { NavigationBar } from './NavigationBar'
import { ComponentLibrary } from './ComponentLibrary'
import { EditorWorkspace } from './EditorWorkspace'
import { AIChatPanel } from './AIChatPanel'
import { StatusBar } from './StatusBar'

// UI Components
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable-panels'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

// Icons
import { 
  PanelLeft, 
  PanelRight, 
  MessageSquare, 
  Library, 
  Settings,
  Menu,
  X
} from 'lucide-react'

interface MainLayoutProps {
  children?: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false)
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  // Store hooks
  const currentEditor = useEditorStore(state => state.currentEditor)
  const { chatPanelOpen, toggleChatPanel } = useAIStore(state => ({
    chatPanelOpen: state.chatPanelOpen,
    toggleChatPanel: state.toggleChatPanel
  }))
  const { showComponentLibrary, toggleComponentLibrary } = useProjectStore(state => ({
    showComponentLibrary: state.showComponentLibrary,
    toggleComponentLibrary: state.toggleComponentLibrary
  }))
  
  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case 'b':
            event.preventDefault()
            toggleComponentLibrary()
            break
          case 'k':
            event.preventDefault()
            toggleChatPanel()
            break
          case '\\':
            event.preventDefault()
            setLeftPanelCollapsed(!leftPanelCollapsed)
            break
        }
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [leftPanelCollapsed, toggleComponentLibrary, toggleChatPanel])
  
  return (
    <TooltipProvider>
      <div className="flex flex-col h-screen bg-background">
        {/* Navigation Bar */}
        <NavigationBar />
        
        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="sm" className="absolute top-16 left-4 z-50">
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between p-4 border-b">
                  <h2 className="font-semibold">Components</h2>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ComponentLibrary />
                </div>
              </div>
            </SheetContent>
          </Sheet>
          
          {/* Desktop Layout */}
          <ResizablePanelGroup direction="horizontal" className="hidden md:flex">
            {/* Left Panel - Component Library */}
            <ResizablePanel
              defaultSize={20}
              minSize={15}
              maxSize={35}
              collapsible
              collapsed={leftPanelCollapsed || !showComponentLibrary}
              onCollapse={() => setLeftPanelCollapsed(true)}
              onExpand={() => setLeftPanelCollapsed(false)}
              className={cn(
                "transition-all duration-200",
                (leftPanelCollapsed || !showComponentLibrary) && "min-w-0"
              )}
            >
              <div className="flex flex-col h-full border-r bg-muted/30">
                <div className="flex items-center justify-between p-3 border-b">
                  <h2 className="font-semibold text-sm">Components</h2>
                  <div className="flex items-center space-x-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleComponentLibrary}
                        >
                          <Library className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Toggle Component Library (Ctrl+B)</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
                        >
                          <PanelLeft className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Collapse Panel (Ctrl+\)</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ComponentLibrary />
                </div>
              </div>
            </ResizablePanel>
            
            <ResizableHandle />
            
            {/* Center Panel - Editor Workspace */}
            <ResizablePanel defaultSize={60} minSize={40}>
              <div className="flex flex-col h-full">
                <EditorWorkspace />
              </div>
            </ResizablePanel>
            
            <ResizableHandle />
            
            {/* Right Panel - AI Chat */}
            <ResizablePanel
              defaultSize={20}
              minSize={15}
              maxSize={35}
              collapsible
              collapsed={rightPanelCollapsed || !chatPanelOpen}
              onCollapse={() => setRightPanelCollapsed(true)}
              onExpand={() => setRightPanelCollapsed(false)}
              className={cn(
                "transition-all duration-200",
                (rightPanelCollapsed || !chatPanelOpen) && "min-w-0"
              )}
            >
              <div className="flex flex-col h-full border-l bg-muted/30">
                <div className="flex items-center justify-between p-3 border-b">
                  <h2 className="font-semibold text-sm">AI Assistant</h2>
                  <div className="flex items-center space-x-1">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={toggleChatPanel}
                        >
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Toggle AI Chat (Ctrl+K)</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setRightPanelCollapsed(!rightPanelCollapsed)}
                        >
                          <PanelRight className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Collapse Panel</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden">
                  <AIChatPanel />
                </div>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
          
          {/* Mobile Layout */}
          <div className="flex-1 flex flex-col md:hidden">
            <EditorWorkspace />
          </div>
        </div>
        
        {/* Status Bar */}
        <StatusBar />
        
        {/* Floating Action Buttons for Mobile */}
        <div className="fixed bottom-4 right-4 flex flex-col space-y-2 md:hidden">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant={chatPanelOpen ? "default" : "outline"}
                onClick={toggleChatPanel}
                className="rounded-full w-12 h-12"
              >
                <MessageSquare className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>AI Assistant</p>
            </TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="rounded-full w-12 h-12"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Settings</p>
            </TooltipContent>
          </Tooltip>
        </div>
        
        {/* Mobile AI Chat Panel */}
        {chatPanelOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
            <div className="absolute inset-x-4 top-20 bottom-4 bg-background border rounded-lg shadow-lg">
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="font-semibold">AI Assistant</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleChatPanel}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-hidden">
                <AIChatPanel />
              </div>
            </div>
          </div>
        )}
        
        {/* Custom children content */}
        {children}
      </div>
    </TooltipProvider>
  )
}

export default MainLayout
