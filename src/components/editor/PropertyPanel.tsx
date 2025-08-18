/**
 * Property Panel
 * Modular component for editing component properties with real-time updates
 */

'use client'

import { useState, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'
import type { UIComponentType } from '@/lib/ui-components'
import type { EditorComponent } from '@/stores/editor-store'

// UI Components
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Form Components
import { ColorPicker } from '@/components/form/ColorPicker'
import { AssetPicker } from '@/components/form/AssetPicker'

// Icons
import { Settings, Eye, EyeOff } from 'lucide-react'

interface PropertyPanelProps {
  selectedComponent: EditorComponent | null
  componentTypes: UIComponentType[]
  onPropertyChange: (property: string, value: any) => void
}

export function PropertyPanel({
  selectedComponent,
  componentTypes,
  onPropertyChange
}: PropertyPanelProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['properties']))
  
  // Get component type schema
  const componentType = useMemo(() => {
    if (!selectedComponent) return null
    const typeId = selectedComponent.type.replace('ui-', '')
    return componentTypes.find(type => type.id === typeId)
  }, [selectedComponent, componentTypes])
  
  const toggleSection = useCallback((section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev)
      if (newSet.has(section)) {
        newSet.delete(section)
      } else {
        newSet.add(section)
      }
      return newSet
    })
  }, [])
  
  const handlePropertyChange = useCallback((property: string, value: any) => {
    onPropertyChange(property, value)
  }, [onPropertyChange])
  
  const renderPropertyControl = useCallback((property: string, schema: any, value: any) => {
    const commonProps = {
      id: property,
      value: value ?? '',
      onChange: (newValue: any) => handlePropertyChange(property, newValue)
    }
    
    switch (schema.type) {
      case 'string':
        return (
          <Input
            {...commonProps}
            placeholder={schema.placeholder || `Enter ${schema.label.toLowerCase()}`}
            onChange={(e) => commonProps.onChange(e.target.value)}
          />
        )
      
      case 'number':
        return (
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Slider
                value={[value ?? schema.min ?? 0]}
                onValueChange={([newValue]) => commonProps.onChange(newValue)}
                min={schema.min ?? 0}
                max={schema.max ?? 100}
                step={schema.step ?? 1}
                className="flex-1"
              />
              <Input
                type="number"
                value={value ?? ''}
                onChange={(e) => commonProps.onChange(parseFloat(e.target.value) || 0)}
                className="w-20"
                min={schema.min}
                max={schema.max}
                step={schema.step}
              />
            </div>
          </div>
        )
      
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={value ?? false}
              onCheckedChange={commonProps.onChange}
            />
            <span className="text-sm">{value ? 'Enabled' : 'Disabled'}</span>
          </div>
        )
      
      case 'color':
        return (
          <ColorPicker
            value={value ?? '#000000'}
            onChange={commonProps.onChange}
          />
        )
      
      case 'select':
        return (
          <Select value={value ?? ''} onValueChange={commonProps.onChange}>
            <SelectTrigger>
              <SelectValue placeholder={`Select ${schema.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {schema.options?.map((option: string) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      
      case 'asset':
        return (
          <AssetPicker
            value={value ?? ''}
            onChange={commonProps.onChange}
            accept={schema.accept}
          />
        )
      
      default:
        return (
          <Input
            {...commonProps}
            onChange={(e) => commonProps.onChange(e.target.value)}
          />
        )
    }
  }, [handlePropertyChange])
  
  if (!selectedComponent) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center space-y-2">
          <Settings className="h-8 w-8 mx-auto text-muted-foreground opacity-50" />
          <p className="text-sm text-muted-foreground">No component selected</p>
          <p className="text-xs text-muted-foreground">
            Select a component to edit its properties
          </p>
        </div>
      </div>
    )
  }
  
  if (!componentType) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center space-y-2">
          <Settings className="h-8 w-8 mx-auto text-destructive opacity-50" />
          <p className="text-sm text-destructive">Unknown component type</p>
          <p className="text-xs text-muted-foreground">
            Component type "{selectedComponent.type}" not found
          </p>
        </div>
      </div>
    )
  }
  
  return (
    <ScrollArea className="flex-1">
      <div className="p-3 space-y-4">
        {/* Component Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span>{selectedComponent.name}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePropertyChange('visible', !selectedComponent.visible)}
              >
                {selectedComponent.visible ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="component-name">Name</Label>
              <Input
                id="component-name"
                value={selectedComponent.name}
                onChange={(e) => handlePropertyChange('name', e.target.value)}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="component-x">X Position</Label>
                <Input
                  id="component-x"
                  type="number"
                  value={selectedComponent.position.x}
                  onChange={(e) => handlePropertyChange('position', {
                    ...selectedComponent.position,
                    x: parseFloat(e.target.value) || 0
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="component-y">Y Position</Label>
                <Input
                  id="component-y"
                  type="number"
                  value={selectedComponent.position.y}
                  onChange={(e) => handlePropertyChange('position', {
                    ...selectedComponent.position,
                    y: parseFloat(e.target.value) || 0
                  })}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Component Properties */}
        <Card>
          <CardHeader 
            className="pb-2 cursor-pointer"
            onClick={() => toggleSection('properties')}
          >
            <CardTitle className="text-sm">Properties</CardTitle>
          </CardHeader>
          {expandedSections.has('properties') && (
            <CardContent className="space-y-4">
              {Object.entries(componentType.schema).map(([property, schema]) => {
                const value = selectedComponent.properties[property]
                
                return (
                  <div key={property} className="space-y-2">
                    <Label htmlFor={property} className="text-sm">
                      {schema.label}
                    </Label>
                    {renderPropertyControl(property, schema, value)}
                  </div>
                )
              })}
            </CardContent>
          )}
        </Card>
        
        {/* Transform Properties */}
        <Card>
          <CardHeader 
            className="pb-2 cursor-pointer"
            onClick={() => toggleSection('transform')}
          >
            <CardTitle className="text-sm">Transform</CardTitle>
          </CardHeader>
          {expandedSections.has('transform') && (
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rotation">Rotation</Label>
                <div className="flex items-center space-x-2">
                  <Slider
                    value={[selectedComponent.rotation]}
                    onValueChange={([value]) => handlePropertyChange('rotation', value)}
                    min={0}
                    max={360}
                    step={1}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={selectedComponent.rotation}
                    onChange={(e) => handlePropertyChange('rotation', parseFloat(e.target.value) || 0)}
                    className="w-20"
                    min={0}
                    max={360}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="scale-x">Scale X</Label>
                  <Input
                    id="scale-x"
                    type="number"
                    value={selectedComponent.scale.x}
                    onChange={(e) => handlePropertyChange('scale', {
                      ...selectedComponent.scale,
                      x: parseFloat(e.target.value) || 1
                    })}
                    step={0.1}
                    min={0.1}
                    max={5}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scale-y">Scale Y</Label>
                  <Input
                    id="scale-y"
                    type="number"
                    value={selectedComponent.scale.y}
                    onChange={(e) => handlePropertyChange('scale', {
                      ...selectedComponent.scale,
                      y: parseFloat(e.target.value) || 1
                    })}
                    step={0.1}
                    min={0.1}
                    max={5}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="alpha">Opacity</Label>
                <div className="flex items-center space-x-2">
                  <Slider
                    value={[selectedComponent.alpha]}
                    onValueChange={([value]) => handlePropertyChange('alpha', value)}
                    min={0}
                    max={1}
                    step={0.01}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={selectedComponent.alpha}
                    onChange={(e) => handlePropertyChange('alpha', parseFloat(e.target.value) || 1)}
                    className="w-20"
                    min={0}
                    max={1}
                    step={0.01}
                  />
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </ScrollArea>
  )
}

export default PropertyPanel
