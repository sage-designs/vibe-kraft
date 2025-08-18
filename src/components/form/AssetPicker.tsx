/**
 * Asset Picker Component
 * Modular asset picker with thumbnail previews and search
 */

'use client'

import { useState, useCallback, useMemo } from 'react'
import { useProjectStore } from '@/stores/project-store'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Icons
import { 
  Image, 
  Upload, 
  Search, 
  X, 
  File, 
  Music, 
  Video, 
  FileText,
  Folder
} from 'lucide-react'

interface AssetPickerProps {
  value: string
  onChange: (assetId: string) => void
  accept?: string
  disabled?: boolean
  className?: string
}

export function AssetPicker({
  value,
  onChange,
  accept = '*/*',
  disabled = false,
  className
}: AssetPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  
  // Get assets from project store
  const { 
    assets, 
    assetCategories, 
    uploadAsset, 
    searchAssets,
    getAssetsByType 
  } = useProjectStore()
  
  // Convert assets Map to array
  const assetsArray = useMemo(() => Array.from(assets.values()), [assets])
  
  // Get asset categories
  const categories = useMemo(() => {
    const cats = ['all', ...Array.from(assetCategories.keys())]
    return cats
  }, [assetCategories])
  
  // Filter assets based on accept prop
  const acceptedTypes = useMemo(() => {
    if (accept === '*/*') return null
    
    const types = accept.split(',').map(type => type.trim())
    return types.map(type => {
      if (type.startsWith('.')) return type.slice(1)
      if (type.includes('/')) return type.split('/')[0]
      return type
    })
  }, [accept])
  
  // Filter assets
  const filteredAssets = useMemo(() => {
    let filtered = assetsArray
    
    // Filter by search query
    if (searchQuery) {
      filtered = searchAssets(searchQuery)
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      const categoryAssets = assetCategories.get(selectedCategory) || []
      filtered = filtered.filter(asset => categoryAssets.includes(asset.id))
    }
    
    // Filter by accepted types
    if (acceptedTypes) {
      filtered = filtered.filter(asset => {
        return acceptedTypes.some(type => 
          asset.type === type || 
          asset.name.toLowerCase().endsWith(`.${type}`)
        )
      })
    }
    
    return filtered
  }, [assetsArray, searchQuery, selectedCategory, acceptedTypes, searchAssets, assetCategories])
  
  // Get selected asset
  const selectedAsset = useMemo(() => {
    return assets.get(value)
  }, [assets, value])
  
  const handleAssetSelect = useCallback((assetId: string) => {
    onChange(assetId)
    setIsOpen(false)
  }, [onChange])
  
  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return
    
    try {
      for (const file of Array.from(files)) {
        await uploadAsset(file)
      }
    } catch (error) {
      console.error('Failed to upload assets:', error)
    }
    
    // Reset input
    event.target.value = ''
  }, [uploadAsset])
  
  const getAssetIcon = useCallback((asset: any) => {
    switch (asset.type) {
      case 'image': return Image
      case 'audio': return Music
      case 'video': return Video
      case 'json': return FileText
      default: return File
    }
  }, [])
  
  const formatFileSize = useCallback((bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }, [])
  
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className="flex-1 justify-start"
          >
            {selectedAsset ? (
              <div className="flex items-center space-x-2">
                {selectedAsset.type === 'image' && selectedAsset.url ? (
                  <img 
                    src={selectedAsset.url} 
                    alt={selectedAsset.name}
                    className="w-6 h-6 object-cover rounded"
                  />
                ) : (
                  (() => {
                    const Icon = getAssetIcon(selectedAsset)
                    return <Icon className="w-4 h-4" />
                  })()
                )}
                <span className="truncate">{selectedAsset.name}</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Folder className="w-4 h-4" />
                <span>Select Asset</span>
              </div>
            )}
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Select Asset</DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="browse" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="browse">Browse Assets</TabsTrigger>
              <TabsTrigger value="upload">Upload New</TabsTrigger>
            </TabsList>
            
            <TabsContent value="browse" className="flex-1 flex flex-col space-y-4">
              {/* Search and Filters */}
              <div className="flex space-x-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search assets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                
                <div className="flex space-x-2">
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
              
              {/* Asset Grid */}
              <ScrollArea className="flex-1">
                <div className="grid grid-cols-4 gap-4 p-1">
                  {filteredAssets.map((asset) => {
                    const Icon = getAssetIcon(asset)
                    const isSelected = asset.id === value
                    
                    return (
                      <div
                        key={asset.id}
                        className={cn(
                          "group relative border rounded-lg p-3 cursor-pointer transition-all hover:shadow-md",
                          isSelected && "ring-2 ring-primary"
                        )}
                        onClick={() => handleAssetSelect(asset.id)}
                      >
                        {/* Thumbnail */}
                        <div className="aspect-square mb-2 bg-muted rounded flex items-center justify-center overflow-hidden">
                          {asset.type === 'image' && asset.url ? (
                            <img 
                              src={asset.url} 
                              alt={asset.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Icon className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>
                        
                        {/* Asset Info */}
                        <div className="space-y-1">
                          <p className="text-sm font-medium truncate" title={asset.name}>
                            {asset.name}
                          </p>
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary" className="text-xs">
                              {asset.type}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatFileSize(asset.size)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Status Indicator */}
                        {asset.status !== 'ready' && (
                          <div className="absolute top-2 right-2">
                            <Badge 
                              variant={asset.status === 'error' ? 'destructive' : 'secondary'}
                              className="text-xs"
                            >
                              {asset.status}
                            </Badge>
                          </div>
                        )}
                      </div>
                    )
                  })}
                  
                  {filteredAssets.length === 0 && (
                    <div className="col-span-4 text-center py-8 text-muted-foreground">
                      <Folder className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No assets found</p>
                      <p className="text-xs">Try adjusting your search or upload new assets</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
            
            <TabsContent value="upload" className="flex-1 flex flex-col space-y-4">
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="p-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">Upload Assets</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Drag and drop files here or click to browse
                    </p>
                    
                    <input
                      type="file"
                      multiple
                      accept={accept}
                      onChange={handleFileUpload}
                      className="hidden"
                      id="asset-upload"
                    />
                    <Label htmlFor="asset-upload">
                      <Button variant="outline" className="cursor-pointer">
                        Choose Files
                      </Button>
                    </Label>
                  </div>
                  
                  {accept !== '*/*' && (
                    <p className="text-xs text-muted-foreground">
                      Accepted formats: {accept}
                    </p>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
      
      {selectedAsset && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onChange('')}
          disabled={disabled}
          className="px-2"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}

export default AssetPicker
