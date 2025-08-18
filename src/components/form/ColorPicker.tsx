/**
 * Color Picker Component
 * Modular color picker with palette support and multiple input formats
 */

'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Icons
import { Palette, Pipette } from 'lucide-react'

interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  disabled?: boolean
  showAlpha?: boolean
  presets?: string[]
  className?: string
}

// Default color presets
const DEFAULT_PRESETS = [
  '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff',
  '#800000', '#008000', '#000080', '#808000', '#800080', '#008080', '#c0c0c0', '#808080',
  '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dda0dd', '#98d8c8', '#f7dc6f'
]

export function ColorPicker({
  value,
  onChange,
  disabled = false,
  showAlpha = false,
  presets = DEFAULT_PRESETS,
  className
}: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState(value)
  const [hsl, setHsl] = useState({ h: 0, s: 0, l: 0, a: 1 })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  // Convert hex to HSL
  const hexToHsl = useCallback((hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255
    const g = parseInt(hex.slice(3, 5), 16) / 255
    const b = parseInt(hex.slice(5, 7), 16) / 255
    
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    let h = 0, s = 0, l = (max + min) / 2
    
    if (max !== min) {
      const d = max - min
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break
        case g: h = (b - r) / d + 2; break
        case b: h = (r - g) / d + 4; break
      }
      h /= 6
    }
    
    return { h: h * 360, s: s * 100, l: l * 100, a: 1 }
  }, [])
  
  // Convert HSL to hex
  const hslToHex = useCallback((h: number, s: number, l: number) => {
    h /= 360
    s /= 100
    l /= 100
    
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }
    
    let r, g, b
    
    if (s === 0) {
      r = g = b = l
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s
      const p = 2 * l - q
      r = hue2rgb(p, q, h + 1/3)
      g = hue2rgb(p, q, h)
      b = hue2rgb(p, q, h - 1/3)
    }
    
    const toHex = (c: number) => {
      const hex = Math.round(c * 255).toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }
    
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  }, [])
  
  // Update HSL when value changes
  useEffect(() => {
    if (value && value.match(/^#[0-9A-F]{6}$/i)) {
      setHsl(hexToHsl(value))
      setInputValue(value)
    }
  }, [value, hexToHsl])
  
  // Draw color picker canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    const width = canvas.width
    const height = canvas.height
    
    // Draw saturation/lightness gradient
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        const s = (x / width) * 100
        const l = ((height - y) / height) * 100
        const color = hslToHex(hsl.h, s, l)
        
        ctx.fillStyle = color
        ctx.fillRect(x, y, 1, 1)
      }
    }
  }, [hsl.h, hslToHex])
  
  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    
    const s = (x / canvas.width) * 100
    const l = ((canvas.height - y) / canvas.height) * 100
    
    const newHsl = { ...hsl, s, l }
    setHsl(newHsl)
    
    const newColor = hslToHex(newHsl.h, newHsl.s, newHsl.l)
    setInputValue(newColor)
    onChange(newColor)
  }, [hsl, hslToHex, onChange])
  
  const handleHueChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const h = parseFloat(event.target.value)
    const newHsl = { ...hsl, h }
    setHsl(newHsl)
    
    const newColor = hslToHex(newHsl.h, newHsl.s, newHsl.l)
    setInputValue(newColor)
    onChange(newColor)
  }, [hsl, hslToHex, onChange])
  
  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value
    setInputValue(newValue)
    
    if (newValue.match(/^#[0-9A-F]{6}$/i)) {
      setHsl(hexToHsl(newValue))
      onChange(newValue)
    }
  }, [hexToHsl, onChange])
  
  const handlePresetClick = useCallback((color: string) => {
    setInputValue(color)
    setHsl(hexToHsl(color))
    onChange(color)
    setIsOpen(false)
  }, [hexToHsl, onChange])
  
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className="w-12 h-8 p-1 border-2"
            style={{ backgroundColor: value }}
          >
            <div 
              className="w-full h-full rounded-sm border"
              style={{ backgroundColor: value }}
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <Tabs defaultValue="picker" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="picker">Picker</TabsTrigger>
              <TabsTrigger value="presets">Presets</TabsTrigger>
            </TabsList>
            
            <TabsContent value="picker" className="space-y-4">
              {/* Color Canvas */}
              <div className="space-y-2">
                <Label>Color</Label>
                <canvas
                  ref={canvasRef}
                  width={256}
                  height={128}
                  className="w-full h-32 border rounded cursor-crosshair"
                  onClick={handleCanvasClick}
                />
              </div>
              
              {/* Hue Slider */}
              <div className="space-y-2">
                <Label>Hue</Label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={hsl.h}
                  onChange={handleHueChange}
                  className="w-full h-4 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)'
                  }}
                />
              </div>
              
              {/* Alpha Slider (if enabled) */}
              {showAlpha && (
                <div className="space-y-2">
                  <Label>Alpha</Label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={hsl.a}
                    onChange={(e) => {
                      const a = parseFloat(e.target.value)
                      setHsl({ ...hsl, a })
                    }}
                    className="w-full h-4 rounded-lg appearance-none cursor-pointer bg-gradient-to-r from-transparent to-current"
                  />
                </div>
              )}
              
              {/* HSL Values */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">H</Label>
                  <Input
                    type="number"
                    value={Math.round(hsl.h)}
                    onChange={(e) => {
                      const h = parseFloat(e.target.value) || 0
                      const newHsl = { ...hsl, h }
                      setHsl(newHsl)
                      const newColor = hslToHex(newHsl.h, newHsl.s, newHsl.l)
                      setInputValue(newColor)
                      onChange(newColor)
                    }}
                    min={0}
                    max={360}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">S</Label>
                  <Input
                    type="number"
                    value={Math.round(hsl.s)}
                    onChange={(e) => {
                      const s = parseFloat(e.target.value) || 0
                      const newHsl = { ...hsl, s }
                      setHsl(newHsl)
                      const newColor = hslToHex(newHsl.h, newHsl.s, newHsl.l)
                      setInputValue(newColor)
                      onChange(newColor)
                    }}
                    min={0}
                    max={100}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">L</Label>
                  <Input
                    type="number"
                    value={Math.round(hsl.l)}
                    onChange={(e) => {
                      const l = parseFloat(e.target.value) || 0
                      const newHsl = { ...hsl, l }
                      setHsl(newHsl)
                      const newColor = hslToHex(newHsl.h, newHsl.s, newHsl.l)
                      setInputValue(newColor)
                      onChange(newColor)
                    }}
                    min={0}
                    max={100}
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="presets" className="space-y-4">
              <div className="grid grid-cols-8 gap-2">
                {presets.map((color, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="w-8 h-8 p-0 border-2"
                    style={{ backgroundColor: color }}
                    onClick={() => handlePresetClick(color)}
                  >
                    <div 
                      className="w-full h-full rounded-sm"
                      style={{ backgroundColor: color }}
                    />
                  </Button>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </PopoverContent>
      </Popover>
      
      <Input
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        disabled={disabled}
        placeholder="#000000"
        className="flex-1 font-mono text-sm"
        pattern="^#[0-9A-Fa-f]{6}$"
      />
    </div>
  )
}

export default ColorPicker
