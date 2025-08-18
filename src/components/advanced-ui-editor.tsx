'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Sparkles, 
  Layers, 
  Zap, 
  Video, 
  Gauge, 
  Palette,
  Play,
  Save,
  Download,
  Settings
} from 'lucide-react'

// Import our advanced components
import { TimelineEditor } from './advanced-animation/timeline-editor'
import { ParticleSystemEditor } from './advanced-animation/particle-system-editor'
import { ThreeEffectsStudio } from './effects/three-effects-studio'
import { InteractiveTemplateGallery } from './templates/interactive-template-gallery'

// Import our systems
import { timelineEngine } from '@/lib/animation/timeline-engine'
import { OptimizationManager } from '@/lib/performance/optimization-manager'
import { MediaIntegrationSystem } from '@/lib/media/media-integration'

interface AdvancedUIEditorProps {
  className?: string
}

interface ProjectConfig {
  id: string
  name: string
  description: string
  animations: any[]
  effects: any[]
  interactions: any[]
  media: any[]
  performance: any
  template?: any
}

export function AdvancedUIEditor({ className }: AdvancedUIEditorProps) {
  const [activeTab, setActiveTab] = useState('timeline')
  const [project, setProject] = useState<ProjectConfig>({
    id: `project-${Date.now()}`,
    name: 'Untitled Project',
    description: 'Advanced interactive experience',
    animations: [],
    effects: [],
    interactions: [],
    media: [],
    performance: {}
  })

  const [isPlaying, setIsPlaying] = useState(false)
  const [optimizationManager] = useState(() => new OptimizationManager(200)) // 200MB memory limit
  const [performanceMetrics, setPerformanceMetrics] = useState({
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    drawCalls: 0,
    triangles: 0,
    activeObjects: 0,
    pooledObjects: 0
  })

  // Performance monitoring
  useEffect(() => {
    const interval = setInterval(() => {
      optimizationManager.update()
      const metrics = optimizationManager.getPerformanceMetrics()
      setPerformanceMetrics(metrics)
    }, 1000)

    return () => clearInterval(interval)
  }, [optimizationManager])

  const handleTemplateSelect = (template: any) => {
    setProject(prev => ({
      ...prev,
      template,
      animations: template.config.animations || [],
      effects: template.config.effects || [],
      interactions: template.config.interactions || [],
      media: template.config.media || []
    }))
    setActiveTab('timeline')
  }

  const handleSaveProject = () => {
    const projectData = JSON.stringify(project, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(projectData)
    
    const exportFileDefaultName = `${project.name.replace(/\s+/g, '-').toLowerCase()}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const handleExportProject = () => {
    // Export as production-ready code
    const exportData = {
      html: generateHTML(),
      css: generateCSS(),
      javascript: generateJavaScript(),
      config: project
    }

    const dataStr = JSON.stringify(exportData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `${project.name.replace(/\s+/g, '-').toLowerCase()}-export.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const generateHTML = () => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${project.name}</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div id="app">
        <!-- Generated content will be inserted here -->
    </div>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r150/three.min.js"></script>
    <script src="app.js"></script>
</body>
</html>`
  }

  const generateCSS = () => {
    return `/* Generated CSS for ${project.name} */
body {
    margin: 0;
    padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: #000;
    color: #fff;
    overflow-x: hidden;
}

#app {
    width: 100vw;
    height: 100vh;
    position: relative;
}

/* Animation classes */
.fade-in {
    opacity: 0;
    animation: fadeIn 1s ease-out forwards;
}

@keyframes fadeIn {
    to { opacity: 1; }
}

/* Responsive design */
@media (max-width: 768px) {
    /* Mobile optimizations */
}`
  }

  const generateJavaScript = () => {
    return `// Generated JavaScript for ${project.name}
class AdvancedExperience {
    constructor() {
        this.init();
    }

    init() {
        this.setupAnimations();
        this.setupEffects();
        this.setupInteractions();
        this.setupMedia();
        this.start();
    }

    setupAnimations() {
        // Timeline animations
        ${project.animations.map(anim => 
          `gsap.${anim.type}("${anim.target || '.element'}", ${JSON.stringify(anim)});`
        ).join('\n        ')}
    }

    setupEffects() {
        // Visual effects
        ${project.effects.map(effect => 
          `// ${effect.type} effect configuration`
        ).join('\n        ')}
    }

    setupInteractions() {
        // Interactive elements
        ${project.interactions.map(interaction => 
          `// ${interaction.type} interaction`
        ).join('\n        ')}
    }

    setupMedia() {
        // Media integration
        ${project.media.map(media => 
          `// ${media.type} media setup`
        ).join('\n        ')}
    }

    start() {
        console.log('Advanced experience started');
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new AdvancedExperience();
});`
  }

  const getPerformanceColor = (value: number, threshold: number) => {
    if (value < threshold * 0.7) return 'text-green-500'
    if (value < threshold) return 'text-yellow-500'
    return 'text-red-500'
  }

  return (
    <div className={`w-full h-full ${className}`}>
      {/* Header */}
      <div className="border-b bg-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Advanced UI Components Editor</h1>
            <p className="text-gray-600">Create award-winning interactive experiences</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Performance Indicators */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Gauge className="w-4 h-4" />
                <span className={getPerformanceColor(performanceMetrics.fps, 60)}>
                  {performanceMetrics.fps} FPS
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Layers className="w-4 h-4" />
                <span>{performanceMetrics.activeObjects} Objects</span>
              </div>
            </div>
            
            <Button variant="outline" onClick={handleSaveProject}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button onClick={handleExportProject}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="templates" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Templates
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Timeline
            </TabsTrigger>
            <TabsTrigger value="particles" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Particles
            </TabsTrigger>
            <TabsTrigger value="effects" className="flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Effects
            </TabsTrigger>
            <TabsTrigger value="media" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              Media
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <Gauge className="w-4 h-4" />
              Performance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="templates" className="mt-6">
            <InteractiveTemplateGallery onTemplateSelect={handleTemplateSelect} />
          </TabsContent>

          <TabsContent value="timeline" className="mt-6">
            <TimelineEditor />
          </TabsContent>

          <TabsContent value="particles" className="mt-6">
            <ParticleSystemEditor />
          </TabsContent>

          <TabsContent value="effects" className="mt-6">
            <ThreeEffectsStudio />
          </TabsContent>

          <TabsContent value="media" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Media Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="p-4 text-center">
                    <Video className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                    <h3 className="font-semibold">Video Textures</h3>
                    <p className="text-sm text-gray-600">Map videos to 3D objects</p>
                  </Card>
                  <Card className="p-4 text-center">
                    <Zap className="w-8 h-8 mx-auto mb-2 text-green-500" />
                    <h3 className="font-semibold">Audio Reactive</h3>
                    <p className="text-sm text-gray-600">Sync visuals to audio</p>
                  </Card>
                  <Card className="p-4 text-center">
                    <Layers className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                    <h3 className="font-semibold">Image Masking</h3>
                    <p className="text-sm text-gray-600">Advanced compositing</p>
                  </Card>
                  <Card className="p-4 text-center">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                    <h3 className="font-semibold">SVG Animation</h3>
                    <p className="text-sm text-gray-600">Vector graphics motion</p>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Frame Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    <span className={getPerformanceColor(performanceMetrics.fps, 60)}>
                      {performanceMetrics.fps}
                    </span>
                    <span className="text-sm text-gray-500 ml-1">FPS</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Memory Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    <span className={getPerformanceColor(performanceMetrics.memoryUsage, 100)}>
                      {performanceMetrics.memoryUsage.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-500 ml-1">MB</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Draw Calls</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    <span className={getPerformanceColor(performanceMetrics.drawCalls, 100)}>
                      {performanceMetrics.drawCalls}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Active Objects</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    <span>{performanceMetrics.activeObjects}</span>
                    <span className="text-sm text-gray-500 ml-1">/ {performanceMetrics.pooledObjects} pooled</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Optimization Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">Object Pooling</h4>
                    <Badge variant="outline" className="text-green-600">Enabled</Badge>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Texture Atlasing</h4>
                    <Badge variant="outline" className="text-green-600">Enabled</Badge>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">LOD System</h4>
                    <Badge variant="outline" className="text-green-600">Enabled</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
