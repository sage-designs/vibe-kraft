'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Search, Play, Download, Eye, Star, Filter } from 'lucide-react'
import { INTERACTIVE_TEMPLATES, type InteractiveTemplate } from '@/lib/templates/interactive-templates'

// Use the InteractiveTemplate interface from the templates library
type Template = InteractiveTemplate & {
  rating: number
  downloads: number
  features: string[]
  author: string
  createdAt: string
}

// Convert INTERACTIVE_TEMPLATES to include additional metadata
const sampleTemplates: Template[] = INTERACTIVE_TEMPLATES.map(template => ({
  ...template,
  rating: 4.5 + Math.random() * 0.5, // Random rating between 4.5-5.0
  downloads: Math.floor(Math.random() * 2000) + 500, // Random downloads 500-2500
  features: [
    ...(template.animations.length > 0 ? ['Timeline Animations'] : []),
    ...(template.effects.length > 0 ? ['Visual Effects'] : []),
    ...(template.interactions.length > 0 ? ['Interactive Elements'] : []),
    ...(template.media.length > 0 ? ['Media Integration'] : []),
    'Responsive Design',
    'Performance Optimized'
  ],
  author: 'VibeKraft Team',
  createdAt: '2024-01-15'
}))

// Add some additional sample templates for variety
const additionalTemplates: Template[] = [
  {
    id: 'portfolio-hero',
    name: 'Interactive Portfolio Hero',
    description: 'Stunning hero section with particle background and smooth scroll animations',
    category: 'hero',
    difficulty: 'intermediate',
    tags: ['particles', 'scroll-trigger', 'hero', 'portfolio'],
    thumbnail: '/templates/portfolio-hero.jpg',
    components: [],
    animations: [],
    effects: [],
    interactions: [],
    media: [],
    performance: {},
    code: { html: '', css: '', javascript: '' },
    rating: 4.8,
    downloads: 1250,
    features: ['Particle System', 'Scroll Animations', 'Responsive Design', 'WebGL Effects'],
    author: 'VibeKraft Team',
    createdAt: '2024-01-15'
  },
  {
    id: 'product-showcase',
    name: '3D Product Showcase',
    description: 'Interactive 3D product viewer with realistic lighting and materials',
    category: 'product',
    difficulty: 'advanced',
    tags: ['3d', 'product', 'webgl', 'lighting'],
    thumbnail: '/templates/product-showcase.jpg',
    rating: 4.9,
    downloads: 890,
    features: ['3D Rendering', 'Interactive Controls', 'Material Editor', 'Lighting System'],
    author: 'ThreeJS Master',
    createdAt: '2024-01-10',
    config: {
      animations: [
        { type: 'rotate', axis: 'y', speed: 0.01 },
        { type: 'float', amplitude: 0.1, frequency: 2 }
      ],
      effects: [
        { type: 'environmentMap', preset: 'studio' },
        { type: 'shadows', quality: 'high' }
      ],
      interactions: [
        { type: 'orbit', enabled: true },
        { type: 'zoom', min: 0.5, max: 3 }
      ],
      media: [
        { type: 'model', format: 'gltf', url: '/models/product.gltf' }
      ]
    }
  },
  {
    id: 'story-scroll',
    name: 'Scroll-Driven Storytelling',
    description: 'Immersive narrative experience with scroll-triggered animations',
    category: 'storytelling',
    difficulty: 'intermediate',
    tags: ['scroll', 'narrative', 'timeline', 'gsap'],
    thumbnail: '/templates/story-scroll.jpg',
    rating: 4.7,
    downloads: 2100,
    features: ['Scroll Timeline', 'Scene Transitions', 'Audio Integration', 'Mobile Optimized'],
    author: 'Story Designer',
    createdAt: '2024-01-08',
    config: {
      animations: [
        { type: 'scrollTimeline', scenes: 5, duration: 'auto' },
        { type: 'morphing', targets: '.story-shapes' }
      ],
      effects: [
        { type: 'parallax', layers: 3 },
        { type: 'colorGrading', preset: 'cinematic' }
      ],
      interactions: [
        { type: 'scrollTrigger', pin: true },
        { type: 'waypoints', threshold: 0.5 }
      ],
      media: [
        { type: 'audio', url: '/audio/ambient.mp3', autoplay: false }
      ]
    }
  },
  {
    id: 'data-viz',
    name: 'Real-time Data Visualization',
    description: 'Dynamic charts and graphs with real-time data updates',
    category: 'dashboard',
    difficulty: 'advanced',
    tags: ['data', 'charts', 'realtime', 'webgl'],
    thumbnail: '/templates/data-viz.jpg',
    rating: 4.6,
    downloads: 750,
    features: ['Real-time Updates', 'Interactive Charts', 'Data Binding', 'Export Options'],
    author: 'DataViz Pro',
    createdAt: '2024-01-05'
  },
  {
    id: 'game-ui',
    name: 'Game-like Interface',
    description: 'Interactive UI with game-inspired animations and effects',
    category: 'game',
    difficulty: 'intermediate',
    tags: ['game', 'ui', 'interactive', 'effects'],
    thumbnail: '/templates/game-ui.jpg',
    rating: 4.5,
    downloads: 1800,
    features: ['Game Animations', 'Sound Effects', 'State Management', 'Touch Controls'],
    author: 'GameDev Studio',
    createdAt: '2024-01-03'
  }
]

interface TemplateGalleryProps {
  onTemplateSelect?: (template: Template) => void
  className?: string
}

export function InteractiveTemplateGallery({ onTemplateSelect, className }: TemplateGalleryProps) {
  const allTemplates = [...sampleTemplates, ...additionalTemplates]
  const [templates, setTemplates] = useState<Template[]>(allTemplates)
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>(allTemplates)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('rating')

  // Filter and sort templates
  useEffect(() => {
    let filtered = templates.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      
      const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory
      const matchesDifficulty = selectedDifficulty === 'all' || template.difficulty === selectedDifficulty

      return matchesSearch && matchesCategory && matchesDifficulty
    })

    // Sort templates
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating
        case 'downloads':
          return b.downloads - a.downloads
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'name':
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

    setFilteredTemplates(filtered)
  }, [templates, searchQuery, selectedCategory, selectedDifficulty, sortBy])

  const handleTemplatePreview = (template: Template) => {
    // Open preview modal or navigate to preview page
    console.log('Preview template:', template.id)
  }

  const handleTemplateDownload = (template: Template) => {
    // Download template configuration
    const templateConfig = {
      components: template.components,
      animations: template.animations,
      effects: template.effects,
      interactions: template.interactions,
      media: template.media,
      performance: template.performance,
      code: template.code
    }

    const dataStr = JSON.stringify(templateConfig, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)

    const exportFileDefaultName = `${template.id}-config.json`

    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const handleTemplateUse = (template: Template) => {
    onTemplateSelect?.(template)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800'
      case 'intermediate': return 'bg-yellow-100 text-yellow-800'
      case 'advanced': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'portfolio': return '👤'
      case 'product': return '📦'
      case 'storytelling': return '📖'
      case 'game': return '🎮'
      case 'visualization': return '📊'
      default: return '✨'
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Interactive Template Gallery</CardTitle>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="portfolio">Portfolio</SelectItem>
              <SelectItem value="product">Product</SelectItem>
              <SelectItem value="storytelling">Storytelling</SelectItem>
              <SelectItem value="game">Game</SelectItem>
              <SelectItem value="visualization">Visualization</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="beginner">Beginner</SelectItem>
              <SelectItem value="intermediate">Intermediate</SelectItem>
              <SelectItem value="advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">Rating</SelectItem>
              <SelectItem value="downloads">Downloads</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="name">Name</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <Card key={template.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <div className="w-full h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <span className="text-6xl">{getCategoryIcon(template.category)}</span>
                </div>
                <div className="absolute top-2 right-2 flex gap-1">
                  <Badge className={getDifficultyColor(template.difficulty)}>
                    {template.difficulty}
                  </Badge>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-lg">{template.name}</h3>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">{template.rating}</span>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {template.description}
                </p>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {template.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {template.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{template.tags.length - 3}
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>By {template.author}</span>
                  <span>{template.downloads} downloads</span>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleTemplatePreview(template)}
                    className="flex-1"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => handleTemplateUse(template)}
                    className="flex-1"
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Use
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleTemplateDownload(template)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {filteredTemplates.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">No templates found</div>
            <div className="text-gray-500 text-sm">
              Try adjusting your search criteria or filters
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
