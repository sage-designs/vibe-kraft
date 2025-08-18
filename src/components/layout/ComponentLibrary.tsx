/**
 * Component Library Panel
 * Displays available components, templates, and assets
 */

'use client'

import { useState } from 'react'
import { useProjectStore } from '@/stores/project-store'
import { useEditorStore } from '@/stores/editor-store'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

// Icons
import { 
  Search, 
  Plus, 
  Star, 
  Download, 
  Image, 
  Music, 
  FileText,
  Sparkles,
  Filter,
  Volume2,
  Layout,
  MousePointer,
  Play,
  Gamepad2
} from 'lucide-react'

const mockTemplates = [
  {
    id: '1',
    name: 'Glow Button',
    category: 'ui-components',
    description: 'Interactive button with glow effect',
    preview: '/api/placeholder/120/80',
    tags: ['button', 'glow', 'interactive'],
    createdBy: 'ai' as const,
    rating: 4.8
  },
  {
    id: '2',
    name: 'Particle System',
    category: 'visual-effects',
    description: 'Customizable particle effect system',
    preview: '/api/placeholder/120/80',
    tags: ['particles', 'effects', 'animation'],
    createdBy: 'user' as const,
    rating: 4.5
  },
  {
    id: '3',
    name: 'Audio Visualizer',
    category: 'sound',
    description: 'Real-time audio visualization',
    preview: '/api/placeholder/120/80',
    tags: ['audio', 'visualizer', 'realtime'],
    createdBy: 'ai' as const,
    rating: 4.9
  }
]

const mockAssets = [
  {
    id: '1',
    name: 'background.jpg',
    type: 'image' as const,
    size: 1024000,
    preview: '/api/placeholder/60/60'
  },
  {
    id: '2',
    name: 'click.wav',
    type: 'audio' as const,
    size: 45000,
    preview: null
  },
  {
    id: '3',
    name: 'config.json',
    type: 'json' as const,
    size: 2048,
    preview: null
  }
]

const categoryIcons = {
  'visual-effects': Filter,
  'sound': Volume2,
  'layout': Layout,
  'ui-components': MousePointer,
  'animation': Play,
  'game': Gamepad2
}

export function ComponentLibrary() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  
  const currentEditor = useEditorStore(state => state.currentEditor)
  const addComponent = useEditorStore(state => state.addComponent)
  
  const handleAddTemplate = (template: typeof mockTemplates[0]) => {
    const componentId = addComponent({
      type: template.category,
      name: template.name,
      pixiObject: null,
      properties: {},
      position: { x: 100, y: 100 },
      rotation: 0,
      scale: { x: 1, y: 1 },
      alpha: 1,
      visible: true,
      locked: false,
      children: []
    })
    
    console.log('Added template:', template.name, 'as component:', componentId)
  }
  
  const filteredTemplates = mockTemplates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })
  
  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'image': return Image
      case 'audio': return Music
      case 'json': return FileText
      default: return FileText
    }
  }
  
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
  
  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-3 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>
      
      {/* Tabs */}
      <Tabs defaultValue="templates" className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2 mx-3 mt-3">
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="assets">Assets</TabsTrigger>
        </TabsList>
        
        {/* Templates Tab */}
        <TabsContent value="templates" className="flex-1 flex flex-col mt-0">
          {/* Category Filter */}
          <div className="p-3 border-b">
            <div className="flex flex-wrap gap-1">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('all')}
              >
                All
              </Button>
              {Object.entries(categoryIcons).map(([category, Icon]) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="flex items-center space-x-1"
                >
                  <Icon className="h-3 w-3" />
                  <span className="hidden sm:inline capitalize">
                    {category.replace('-', ' ')}
                  </span>
                </Button>
              ))}
            </div>
          </div>
          
          {/* Templates List */}
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-3">
              {filteredTemplates.map((template) => {
                const CategoryIcon = categoryIcons[template.category as keyof typeof categoryIcons]
                
                return (
                  <Card key={template.id} className="group hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                          <CardTitle className="text-sm">{template.name}</CardTitle>
                          {template.createdBy === 'ai' && (
                            <Sparkles className="h-3 w-3 text-yellow-500" />
                          )}
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          <span className="text-xs text-muted-foreground">
                            {template.rating}
                          </span>
                        </div>
                      </div>
                      <CardDescription className="text-xs">
                        {template.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex flex-wrap gap-1 mb-3">
                        {template.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          onClick={() => handleAddTemplate(template)}
                          className="flex-1"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
              
              {filteredTemplates.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Filter className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No templates found</p>
                  <p className="text-xs">Try adjusting your search or filters</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
        
        {/* Assets Tab */}
        <TabsContent value="assets" className="flex-1 flex flex-col mt-0">
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-2">
              {mockAssets.map((asset) => {
                const AssetIcon = getAssetIcon(asset.type)
                
                return (
                  <div
                    key={asset.id}
                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer group"
                  >
                    <div className="flex-shrink-0">
                      {asset.preview ? (
                        <img
                          src={asset.preview}
                          alt={asset.name}
                          className="w-10 h-10 rounded object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                          <AssetIcon className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{asset.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(asset.size)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                )
              })}
              
              {mockAssets.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Image className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No assets found</p>
                  <p className="text-xs">Upload assets to get started</p>
                </div>
              )}
            </div>
          </ScrollArea>
          
          {/* Upload Button */}
          <div className="p-3 border-t">
            <Button className="w-full" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Upload Assets
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default ComponentLibrary
