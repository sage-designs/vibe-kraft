/**
 * Icon Picker Component
 * Modular icon picker with categorized icon libraries
 */

'use client'

import { useState, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Icons from Lucide React
import * as LucideIcons from 'lucide-react'
import { Search, Star, Grid3X3 } from 'lucide-react'

interface IconPickerProps {
  value: string
  onChange: (iconName: string) => void
  disabled?: boolean
  size?: number
  className?: string
}

// Icon categories
const ICON_CATEGORIES = {
  popular: [
    'Heart', 'Star', 'Home', 'User', 'Settings', 'Search', 'Plus', 'Minus', 'X', 'Check',
    'ChevronLeft', 'ChevronRight', 'ChevronUp', 'ChevronDown', 'ArrowLeft', 'ArrowRight',
    'Mail', 'Phone', 'Calendar', 'Clock', 'Download', 'Upload', 'Edit', 'Trash2'
  ],
  interface: [
    'Menu', 'MoreHorizontal', 'MoreVertical', 'Grid3X3', 'List', 'Filter', 'Sort',
    'Maximize', 'Minimize', 'Copy', 'Clipboard', 'Eye', 'EyeOff', 'Lock', 'Unlock',
    'Refresh', 'RotateCcw', 'RotateCw', 'ZoomIn', 'ZoomOut', 'Move', 'Resize'
  ],
  communication: [
    'Mail', 'MessageSquare', 'MessageCircle', 'Phone', 'PhoneCall', 'Video',
    'Mic', 'MicOff', 'Volume2', 'VolumeX', 'Bell', 'BellOff', 'Share', 'Send'
  ],
  media: [
    'Play', 'Pause', 'Square', 'SkipBack', 'SkipForward', 'Rewind', 'FastForward',
    'Volume', 'Volume1', 'Volume2', 'VolumeX', 'Music', 'Image', 'Video', 'Camera',
    'Mic', 'Headphones', 'Speaker', 'Radio'
  ],
  files: [
    'File', 'FileText', 'Folder', 'FolderOpen', 'Download', 'Upload', 'Save',
    'Archive', 'Paperclip', 'Link', 'ExternalLink', 'Database', 'HardDrive'
  ],
  arrows: [
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUpLeft', 'ArrowUpRight',
    'ArrowDownLeft', 'ArrowDownRight', 'ChevronUp', 'ChevronDown', 'ChevronLeft',
    'ChevronRight', 'ChevronsUp', 'ChevronsDown', 'ChevronsLeft', 'ChevronsRight'
  ],
  social: [
    'Heart', 'ThumbsUp', 'ThumbsDown', 'Star', 'Bookmark', 'Share2', 'Users',
    'UserPlus', 'UserMinus', 'UserCheck', 'MessageSquare', 'AtSign', 'Hash'
  ],
  business: [
    'Briefcase', 'Building', 'Calendar', 'Clock', 'DollarSign', 'CreditCard',
    'ShoppingCart', 'Package', 'Truck', 'BarChart', 'PieChart', 'TrendingUp',
    'TrendingDown', 'Target', 'Award', 'Trophy'
  ],
  development: [
    'Code', 'Terminal', 'GitBranch', 'GitCommit', 'GitMerge', 'Github', 'Database',
    'Server', 'Cpu', 'HardDrive', 'Wifi', 'WifiOff', 'Bug', 'Zap', 'Activity'
  ]
}

export function IconPicker({
  value,
  onChange,
  disabled = false,
  size = 20,
  className
}: IconPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('popular')
  
  // Get all available icons from Lucide
  const allIcons = useMemo(() => {
    return Object.keys(LucideIcons).filter(name => 
      name !== 'default' && 
      name !== 'createLucideIcon' &&
      typeof LucideIcons[name as keyof typeof LucideIcons] === 'function'
    )
  }, [])
  
  // Get icons for current category
  const categoryIcons = useMemo(() => {
    if (selectedCategory === 'all') {
      return allIcons
    }
    return ICON_CATEGORIES[selectedCategory as keyof typeof ICON_CATEGORIES] || []
  }, [selectedCategory, allIcons])
  
  // Filter icons by search query
  const filteredIcons = useMemo(() => {
    if (!searchQuery) return categoryIcons
    
    return categoryIcons.filter(iconName =>
      iconName.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [categoryIcons, searchQuery])
  
  // Get selected icon component
  const SelectedIcon = useMemo(() => {
    if (!value) return null
    return LucideIcons[value as keyof typeof LucideIcons] as React.ComponentType<{ className?: string }>
  }, [value])
  
  const handleIconSelect = useCallback((iconName: string) => {
    onChange(iconName)
    setIsOpen(false)
  }, [onChange])
  
  const renderIcon = useCallback((iconName: string) => {
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons] as React.ComponentType<{ className?: string }>
    if (!IconComponent) return null
    
    return <IconComponent className={`w-${Math.floor(size/4)} h-${Math.floor(size/4)}`} />
  }, [size])
  
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className="flex items-center space-x-2 px-3"
          >
            {SelectedIcon ? (
              <SelectedIcon className={`w-${Math.floor(size/4)} h-${Math.floor(size/4)}`} />
            ) : (
              <Grid3X3 className="w-4 h-4" />
            )}
            <span>{value || 'Select Icon'}</span>
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Select Icon</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search icons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            
            {/* Categories */}
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
              <TabsList className="grid grid-cols-5 lg:grid-cols-10 w-full">
                <TabsTrigger value="popular" className="text-xs">Popular</TabsTrigger>
                <TabsTrigger value="interface" className="text-xs">Interface</TabsTrigger>
                <TabsTrigger value="communication" className="text-xs">Comm</TabsTrigger>
                <TabsTrigger value="media" className="text-xs">Media</TabsTrigger>
                <TabsTrigger value="files" className="text-xs">Files</TabsTrigger>
                <TabsTrigger value="arrows" className="text-xs">Arrows</TabsTrigger>
                <TabsTrigger value="social" className="text-xs">Social</TabsTrigger>
                <TabsTrigger value="business" className="text-xs">Business</TabsTrigger>
                <TabsTrigger value="development" className="text-xs">Dev</TabsTrigger>
                <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
              </TabsList>
              
              {/* Icon Grid */}
              <div className="mt-4">
                <ScrollArea className="h-96">
                  <div className="grid grid-cols-8 lg:grid-cols-12 gap-2 p-1">
                    {filteredIcons.map((iconName) => {
                      const isSelected = iconName === value
                      
                      return (
                        <Button
                          key={iconName}
                          variant={isSelected ? 'default' : 'outline'}
                          size="sm"
                          className={cn(
                            "aspect-square p-2 flex flex-col items-center justify-center space-y-1",
                            isSelected && "ring-2 ring-primary"
                          )}
                          onClick={() => handleIconSelect(iconName)}
                          title={iconName}
                        >
                          {renderIcon(iconName)}
                        </Button>
                      )
                    })}
                    
                    {filteredIcons.length === 0 && (
                      <div className="col-span-full text-center py-8 text-muted-foreground">
                        <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No icons found</p>
                        <p className="text-xs">Try adjusting your search</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </Tabs>
            
            {/* Selected Icon Info */}
            {value && (
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center space-x-3">
                  {SelectedIcon && <SelectedIcon className="w-6 h-6" />}
                  <div>
                    <p className="font-medium text-sm">{value}</p>
                    <p className="text-xs text-muted-foreground">
                      Category: {Object.entries(ICON_CATEGORIES).find(([_, icons]) => 
                        icons.includes(value)
                      )?.[0] || 'Other'}
                    </p>
                  </div>
                </div>
                
                <Badge variant="outline" className="text-xs">
                  Lucide React
                </Badge>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default IconPicker
