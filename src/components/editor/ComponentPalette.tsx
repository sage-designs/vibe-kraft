/**
 * Component Palette
 * Modular component for displaying and selecting UI component types
 */

'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { UIComponentType } from '@/lib/ui-components'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

// Icons
import { Search, Plus } from 'lucide-react'

interface ComponentPaletteProps {
  componentTypes: UIComponentType[]
  onComponentDragStart: (componentType: UIComponentType) => void
  selectedType: UIComponentType | null
  onTypeSelect: (componentType: UIComponentType | null) => void
}

export function ComponentPalette({
  componentTypes,
  onComponentDragStart,
  selectedType,
  onTypeSelect
}: ComponentPaletteProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  
  // Get unique categories
  const categories = ['all', ...Array.from(new Set(componentTypes.map(type => type.category)))]
  
  // Filter components
  const filteredComponents = componentTypes.filter(component => {
    const matchesSearch = component.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         component.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || component.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })
  
  const handleDragStart = (event: React.DragEvent, componentType: UIComponentType) => {
    event.dataTransfer.setData('application/json', JSON.stringify(componentType))
    onComponentDragStart(componentType)
  }
  
  const handleComponentClick = (componentType: UIComponentType) => {
    onTypeSelect(selectedType?.id === componentType.id ? null : componentType)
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
      
      {/* Category Filter */}
      <div className="p-3 border-b">
        <div className="flex flex-wrap gap-1">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="capitalize"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>
      
      {/* Component List */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {filteredComponents.map((component) => {
            const Icon = component.icon
            const isSelected = selectedType?.id === component.id
            
            return (
              <Card
                key={component.id}
                className={cn(
                  "cursor-pointer transition-all hover:shadow-md",
                  isSelected && "ring-2 ring-primary"
                )}
                draggable
                onDragStart={(e) => handleDragStart(e, component)}
                onClick={() => handleComponentClick(component)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-md bg-muted">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{component.name}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {component.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      <Badge variant="secondary" className="text-xs capitalize">
                        {component.category}
                      </Badge>
                      <Plus className="h-3 w-3 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          
          {filteredComponents.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No components found</p>
              <p className="text-xs">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </ScrollArea>
      
      {/* Instructions */}
      <div className="p-3 border-t bg-muted/30">
        <p className="text-xs text-muted-foreground text-center">
          Drag components to the canvas or click to select
        </p>
      </div>
    </div>
  )
}

export default ComponentPalette
