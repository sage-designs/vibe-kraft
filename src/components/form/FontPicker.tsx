/**
 * Font Picker Component
 * Modular font picker with preview rendering
 */

'use client'

import { useState, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Icons
import { Type, Search, Star } from 'lucide-react'

interface FontPickerProps {
  value: string
  onChange: (font: string) => void
  disabled?: boolean
  previewText?: string
  className?: string
}

// Font categories
const FONT_CATEGORIES = {
  system: {
    name: 'System Fonts',
    fonts: [
      { name: 'Arial', family: 'Arial, sans-serif', category: 'Sans Serif' },
      { name: 'Helvetica', family: 'Helvetica, Arial, sans-serif', category: 'Sans Serif' },
      { name: 'Times New Roman', family: 'Times New Roman, serif', category: 'Serif' },
      { name: 'Georgia', family: 'Georgia, serif', category: 'Serif' },
      { name: 'Courier New', family: 'Courier New, monospace', category: 'Monospace' },
      { name: 'Verdana', family: 'Verdana, sans-serif', category: 'Sans Serif' },
      { name: 'Trebuchet MS', family: 'Trebuchet MS, sans-serif', category: 'Sans Serif' },
      { name: 'Impact', family: 'Impact, sans-serif', category: 'Display' },
      { name: 'Comic Sans MS', family: 'Comic Sans MS, cursive', category: 'Cursive' }
    ]
  },
  google: {
    name: 'Google Fonts',
    fonts: [
      { name: 'Inter', family: 'Inter, sans-serif', category: 'Sans Serif', url: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap' },
      { name: 'Roboto', family: 'Roboto, sans-serif', category: 'Sans Serif', url: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap' },
      { name: 'Open Sans', family: 'Open Sans, sans-serif', category: 'Sans Serif', url: 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap' },
      { name: 'Lato', family: 'Lato, sans-serif', category: 'Sans Serif', url: 'https://fonts.googleapis.com/css2?family=Lato:wght@400;700&display=swap' },
      { name: 'Montserrat', family: 'Montserrat, sans-serif', category: 'Sans Serif', url: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap' },
      { name: 'Poppins', family: 'Poppins, sans-serif', category: 'Sans Serif', url: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap' },
      { name: 'Source Sans Pro', family: 'Source Sans Pro, sans-serif', category: 'Sans Serif', url: 'https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@400;600;700&display=swap' },
      { name: 'Playfair Display', family: 'Playfair Display, serif', category: 'Serif', url: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&display=swap' },
      { name: 'Merriweather', family: 'Merriweather, serif', category: 'Serif', url: 'https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap' },
      { name: 'Fira Code', family: 'Fira Code, monospace', category: 'Monospace', url: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500&display=swap' }
    ]
  }
}

// Popular fonts for quick access
const POPULAR_FONTS = [
  'Inter',
  'Roboto',
  'Arial',
  'Helvetica',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Poppins'
]

export function FontPicker({
  value,
  onChange,
  disabled = false,
  previewText = 'The quick brown fox jumps over the lazy dog',
  className
}: FontPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set())
  
  // Combine all fonts
  const allFonts = useMemo(() => {
    return [
      ...FONT_CATEGORIES.system.fonts,
      ...FONT_CATEGORIES.google.fonts
    ]
  }, [])
  
  // Filter fonts
  const filteredFonts = useMemo(() => {
    let filtered = allFonts
    
    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(font =>
        font.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        font.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(font => font.category === selectedCategory)
    }
    
    return filtered
  }, [allFonts, searchQuery, selectedCategory])
  
  // Get unique categories
  const categories = useMemo(() => {
    const cats = ['all', ...Array.from(new Set(allFonts.map(font => font.category)))]
    return cats
  }, [allFonts])
  
  // Get selected font
  const selectedFont = useMemo(() => {
    return allFonts.find(font => font.name === value || font.family === value)
  }, [allFonts, value])
  
  // Load Google Font
  const loadGoogleFont = useCallback((font: any) => {
    if (!font.url || loadedFonts.has(font.name)) return
    
    const link = document.createElement('link')
    link.href = font.url
    link.rel = 'stylesheet'
    document.head.appendChild(link)
    
    setLoadedFonts(prev => new Set(prev).add(font.name))
  }, [loadedFonts])
  
  const handleFontSelect = useCallback((font: any) => {
    // Load Google Font if needed
    if (font.url) {
      loadGoogleFont(font)
    }
    
    onChange(font.name)
    setIsOpen(false)
  }, [onChange, loadGoogleFont])
  
  const handleCustomFontInput = useCallback((fontFamily: string) => {
    onChange(fontFamily)
    setIsOpen(false)
  }, [onChange])
  
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className="flex-1 justify-start font-normal"
          >
            <Type className="w-4 h-4 mr-2" />
            <span style={{ fontFamily: selectedFont?.family || value }}>
              {selectedFont?.name || value || 'Select Font'}
            </span>
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-96 p-0">
          <Tabs defaultValue="browse" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="browse">Browse</TabsTrigger>
              <TabsTrigger value="popular">Popular</TabsTrigger>
              <TabsTrigger value="custom">Custom</TabsTrigger>
            </TabsList>
            
            <TabsContent value="browse" className="space-y-4 p-4">
              {/* Search and Filters */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search fonts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                
                <div className="flex flex-wrap gap-1">
                  {categories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className="text-xs capitalize"
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Font List */}
              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {filteredFonts.map((font) => {
                    const isSelected = font.name === value || font.family === value
                    
                    return (
                      <div
                        key={font.name}
                        className={cn(
                          "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50",
                          isSelected && "bg-primary/10 border-primary"
                        )}
                        onClick={() => handleFontSelect(font)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-sm">{font.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {font.category}
                            </Badge>
                            {font.url && (
                              <Badge variant="outline" className="text-xs">
                                Google
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div 
                          className="text-sm text-muted-foreground"
                          style={{ fontFamily: font.family }}
                        >
                          {previewText}
                        </div>
                      </div>
                    )
                  })}
                  
                  {filteredFonts.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Type className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No fonts found</p>
                      <p className="text-xs">Try adjusting your search</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="popular" className="space-y-4 p-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2 mb-3">
                  <Star className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">Popular Fonts</span>
                </div>
                
                {POPULAR_FONTS.map((fontName) => {
                  const font = allFonts.find(f => f.name === fontName)
                  if (!font) return null
                  
                  const isSelected = font.name === value || font.family === value
                  
                  return (
                    <div
                      key={font.name}
                      className={cn(
                        "p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50",
                        isSelected && "bg-primary/10 border-primary"
                      )}
                      onClick={() => handleFontSelect(font)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{font.name}</span>
                        <Badge variant="secondary" className="text-xs">
                          {font.category}
                        </Badge>
                      </div>
                      
                      <div 
                        className="text-sm text-muted-foreground"
                        style={{ fontFamily: font.family }}
                      >
                        {previewText}
                      </div>
                    </div>
                  )
                })}
              </div>
            </TabsContent>
            
            <TabsContent value="custom" className="space-y-4 p-4">
              <div className="space-y-3">
                <Label>Custom Font Family</Label>
                <Input
                  placeholder="e.g., 'Custom Font', sans-serif"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      const target = e.target as HTMLInputElement
                      handleCustomFontInput(target.value)
                    }
                  }}
                />
                <p className="text-xs text-muted-foreground">
                  Enter a custom font family name. Press Enter to apply.
                </p>
                
                {/* Preview */}
                <div className="p-3 border rounded-lg">
                  <Label className="text-xs text-muted-foreground">Preview</Label>
                  <div 
                    className="text-sm mt-1"
                    style={{ fontFamily: value }}
                  >
                    {previewText}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default FontPicker
