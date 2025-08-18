/**
 * UI Component Type Definitions
 * Modular component type system for the UI Components Editor
 */

import { 
  Square,
  Circle,
  Type,
  Image,
  Sliders,
  ToggleLeft,
  CheckSquare,
  MousePointer
} from 'lucide-react'

export interface UIComponentType {
  id: string
  name: string
  category: 'basic' | 'input' | 'display' | 'layout'
  icon: React.ComponentType<{ className?: string }>
  description: string
  defaultProps: Record<string, any>
  schema: Record<string, PropertySchema>
}

export interface PropertySchema {
  type: 'string' | 'number' | 'boolean' | 'color' | 'select' | 'asset'
  label: string
  min?: number
  max?: number
  step?: number
  options?: string[]
  accept?: string
}

// Available UI component types
export const UI_COMPONENT_TYPES: UIComponentType[] = [
  {
    id: 'button',
    name: 'Button',
    category: 'basic',
    icon: Square,
    description: 'Interactive button with customizable styling',
    defaultProps: {
      text: 'Button',
      width: 120,
      height: 40,
      backgroundColor: '#007bff',
      textColor: '#ffffff',
      borderRadius: 4,
      fontSize: 14,
      fontFamily: 'Arial',
      enabled: true
    },
    schema: {
      text: { type: 'string', label: 'Text' },
      width: { type: 'number', label: 'Width', min: 50, max: 500 },
      height: { type: 'number', label: 'Height', min: 20, max: 200 },
      backgroundColor: { type: 'color', label: 'Background Color' },
      textColor: { type: 'color', label: 'Text Color' },
      borderRadius: { type: 'number', label: 'Border Radius', min: 0, max: 50 },
      fontSize: { type: 'number', label: 'Font Size', min: 8, max: 48 },
      fontFamily: { 
        type: 'select', 
        label: 'Font Family', 
        options: ['Arial', 'Helvetica', 'Times New Roman', 'Courier'] 
      },
      enabled: { type: 'boolean', label: 'Enabled' }
    }
  },
  {
    id: 'slider',
    name: 'Slider',
    category: 'input',
    icon: Sliders,
    description: 'Range input slider with customizable appearance',
    defaultProps: {
      min: 0,
      max: 100,
      value: 50,
      width: 200,
      height: 20,
      trackColor: '#e0e0e0',
      fillColor: '#007bff',
      thumbColor: '#ffffff',
      thumbSize: 16,
      enabled: true
    },
    schema: {
      min: { type: 'number', label: 'Minimum Value' },
      max: { type: 'number', label: 'Maximum Value' },
      value: { type: 'number', label: 'Current Value' },
      width: { type: 'number', label: 'Width', min: 100, max: 400 },
      height: { type: 'number', label: 'Height', min: 10, max: 50 },
      trackColor: { type: 'color', label: 'Track Color' },
      fillColor: { type: 'color', label: 'Fill Color' },
      thumbColor: { type: 'color', label: 'Thumb Color' },
      thumbSize: { type: 'number', label: 'Thumb Size', min: 8, max: 32 },
      enabled: { type: 'boolean', label: 'Enabled' }
    }
  },
  {
    id: 'textInput',
    name: 'Text Input',
    category: 'input',
    icon: Type,
    description: 'Text input field with validation',
    defaultProps: {
      placeholder: 'Enter text...',
      text: '',
      width: 200,
      height: 32,
      backgroundColor: '#ffffff',
      textColor: '#000000',
      borderColor: '#cccccc',
      borderWidth: 1,
      borderRadius: 4,
      fontSize: 14,
      fontFamily: 'Arial',
      maxLength: 100,
      enabled: true
    },
    schema: {
      placeholder: { type: 'string', label: 'Placeholder' },
      text: { type: 'string', label: 'Text' },
      width: { type: 'number', label: 'Width', min: 100, max: 400 },
      height: { type: 'number', label: 'Height', min: 20, max: 100 },
      backgroundColor: { type: 'color', label: 'Background Color' },
      textColor: { type: 'color', label: 'Text Color' },
      borderColor: { type: 'color', label: 'Border Color' },
      borderWidth: { type: 'number', label: 'Border Width', min: 0, max: 10 },
      borderRadius: { type: 'number', label: 'Border Radius', min: 0, max: 20 },
      fontSize: { type: 'number', label: 'Font Size', min: 8, max: 32 },
      fontFamily: { 
        type: 'select', 
        label: 'Font Family', 
        options: ['Arial', 'Helvetica', 'Times New Roman', 'Courier'] 
      },
      maxLength: { type: 'number', label: 'Max Length', min: 1, max: 1000 },
      enabled: { type: 'boolean', label: 'Enabled' }
    }
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    category: 'input',
    icon: CheckSquare,
    description: 'Checkbox input with label',
    defaultProps: {
      checked: false,
      label: 'Checkbox',
      size: 16,
      checkColor: '#007bff',
      backgroundColor: '#ffffff',
      borderColor: '#cccccc',
      textColor: '#000000',
      fontSize: 14,
      fontFamily: 'Arial',
      enabled: true
    },
    schema: {
      checked: { type: 'boolean', label: 'Checked' },
      label: { type: 'string', label: 'Label' },
      size: { type: 'number', label: 'Size', min: 12, max: 32 },
      checkColor: { type: 'color', label: 'Check Color' },
      backgroundColor: { type: 'color', label: 'Background Color' },
      borderColor: { type: 'color', label: 'Border Color' },
      textColor: { type: 'color', label: 'Text Color' },
      fontSize: { type: 'number', label: 'Font Size', min: 8, max: 24 },
      fontFamily: { 
        type: 'select', 
        label: 'Font Family', 
        options: ['Arial', 'Helvetica', 'Times New Roman', 'Courier'] 
      },
      enabled: { type: 'boolean', label: 'Enabled' }
    }
  },
  {
    id: 'panel',
    name: 'Panel',
    category: 'layout',
    icon: Square,
    description: 'Container panel for grouping components',
    defaultProps: {
      width: 300,
      height: 200,
      backgroundColor: '#f8f9fa',
      borderColor: '#dee2e6',
      borderWidth: 1,
      borderRadius: 8,
      padding: 16,
      title: 'Panel',
      showTitle: true
    },
    schema: {
      width: { type: 'number', label: 'Width', min: 100, max: 800 },
      height: { type: 'number', label: 'Height', min: 100, max: 600 },
      backgroundColor: { type: 'color', label: 'Background Color' },
      borderColor: { type: 'color', label: 'Border Color' },
      borderWidth: { type: 'number', label: 'Border Width', min: 0, max: 10 },
      borderRadius: { type: 'number', label: 'Border Radius', min: 0, max: 50 },
      padding: { type: 'number', label: 'Padding', min: 0, max: 50 },
      title: { type: 'string', label: 'Title' },
      showTitle: { type: 'boolean', label: 'Show Title' }
    }
  },
  {
    id: 'image',
    name: 'Image',
    category: 'display',
    icon: Image,
    description: 'Image display component',
    defaultProps: {
      src: '',
      width: 200,
      height: 150,
      borderRadius: 0,
      opacity: 1,
      fit: 'cover'
    },
    schema: {
      src: { type: 'asset', label: 'Image Source', accept: 'image/*' },
      width: { type: 'number', label: 'Width', min: 50, max: 800 },
      height: { type: 'number', label: 'Height', min: 50, max: 600 },
      borderRadius: { type: 'number', label: 'Border Radius', min: 0, max: 100 },
      opacity: { type: 'number', label: 'Opacity', min: 0, max: 1, step: 0.1 },
      fit: { 
        type: 'select', 
        label: 'Fit', 
        options: ['cover', 'contain', 'fill', 'none'] 
      }
    }
  }
]

// Helper functions
export function getComponentTypeById(id: string): UIComponentType | undefined {
  return UI_COMPONENT_TYPES.find(type => type.id === id)
}

export function getComponentTypesByCategory(category: UIComponentType['category']): UIComponentType[] {
  return UI_COMPONENT_TYPES.filter(type => type.category === category)
}

export function validateComponentProperty(
  componentType: UIComponentType, 
  property: string, 
  value: any
): { isValid: boolean; error?: string } {
  const schema = componentType.schema[property]
  if (!schema) {
    return { isValid: false, error: 'Property not found in schema' }
  }

  switch (schema.type) {
    case 'number':
      if (typeof value !== 'number' || isNaN(value)) {
        return { isValid: false, error: 'Value must be a number' }
      }
      if (schema.min !== undefined && value < schema.min) {
        return { isValid: false, error: `Value must be at least ${schema.min}` }
      }
      if (schema.max !== undefined && value > schema.max) {
        return { isValid: false, error: `Value must be at most ${schema.max}` }
      }
      break
    
    case 'string':
      if (typeof value !== 'string') {
        return { isValid: false, error: 'Value must be a string' }
      }
      break
    
    case 'boolean':
      if (typeof value !== 'boolean') {
        return { isValid: false, error: 'Value must be a boolean' }
      }
      break
    
    case 'color':
      if (typeof value !== 'string' || !/^#[0-9A-F]{6}$/i.test(value)) {
        return { isValid: false, error: 'Value must be a valid hex color' }
      }
      break
    
    case 'select':
      if (!schema.options?.includes(value)) {
        return { isValid: false, error: 'Value must be one of the allowed options' }
      }
      break
  }

  return { isValid: true }
}
