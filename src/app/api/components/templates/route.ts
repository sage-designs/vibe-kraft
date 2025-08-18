/**
 * Component Templates API Route
 * Handles saving and loading of component templates
 */

import { NextRequest, NextResponse } from 'next/server'

interface ComponentTemplate {
  id: string
  name: string
  description: string
  category: string
  type: string
  properties: Record<string, any>
  preview?: string
  tags: string[]
  createdBy: 'user' | 'ai'
  isPublic: boolean
  rating: number
  downloads: number
  createdAt: string
  updatedAt: string
  code?: string
  dependencies?: string[]
}

// Mock templates database
const mockTemplates: ComponentTemplate[] = [
  {
    id: 'template_glow_button',
    name: 'Glow Button',
    description: 'Interactive button with customizable glow effect',
    category: 'ui-components',
    type: 'button',
    properties: {
      text: 'Glow Button',
      width: 150,
      height: 45,
      backgroundColor: '#007bff',
      textColor: '#ffffff',
      glowColor: '#007bff',
      glowIntensity: 0.8,
      borderRadius: 8,
      fontSize: 16,
      fontFamily: 'Inter'
    },
    preview: '/api/placeholder/150/45',
    tags: ['button', 'glow', 'interactive', 'ui'],
    createdBy: 'ai',
    isPublic: true,
    rating: 4.8,
    downloads: 1250,
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    code: `
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface GlowButtonProps {
  text: string
  width: number
  height: number
  backgroundColor: string
  textColor: string
  glowColor: string
  glowIntensity: number
  borderRadius: number
  fontSize: number
  fontFamily: string
  onClick?: () => void
  className?: string
}

export function GlowButton({
  text,
  width,
  height,
  backgroundColor,
  textColor,
  glowColor,
  glowIntensity,
  borderRadius,
  fontSize,
  fontFamily,
  onClick,
  className
}: GlowButtonProps) {
  return (
    <Button
      onClick={onClick}
      className={cn(
        "transition-all duration-300 hover:scale-105",
        className
      )}
      style={{
        width: \`\${width}px\`,
        height: \`\${height}px\`,
        backgroundColor,
        color: textColor,
        borderRadius: \`\${borderRadius}px\`,
        fontSize: \`\${fontSize}px\`,
        fontFamily,
        boxShadow: \`0 0 \${20 * glowIntensity}px \${glowColor}40\`,
        border: \`1px solid \${glowColor}60\`
      }}
    >
      {text}
    </Button>
  )
}
    `,
    dependencies: ['@/components/ui/button', '@/lib/utils']
  },
  {
    id: 'template_particle_bg',
    name: 'Particle Background',
    description: 'Animated particle background effect',
    category: 'visual-effects',
    type: 'background',
    properties: {
      particleCount: 50,
      particleSize: 2,
      particleColor: '#ffffff',
      speed: 1,
      opacity: 0.6,
      connections: true,
      connectionDistance: 100
    },
    preview: '/api/placeholder/300/200',
    tags: ['particles', 'background', 'animation', 'effects'],
    createdBy: 'ai',
    isPublic: true,
    rating: 4.6,
    downloads: 890,
    createdAt: '2024-01-10T14:30:00Z',
    updatedAt: '2024-01-10T14:30:00Z'
  },
  {
    id: 'template_audio_visualizer',
    name: 'Audio Visualizer',
    description: 'Real-time audio frequency visualization',
    category: 'sound',
    type: 'visualizer',
    properties: {
      barCount: 64,
      barWidth: 4,
      barSpacing: 2,
      barColor: '#00ff88',
      backgroundColor: '#000000',
      smoothing: 0.8,
      sensitivity: 1.2
    },
    preview: '/api/placeholder/400/150',
    tags: ['audio', 'visualizer', 'realtime', 'frequency'],
    createdBy: 'user',
    isPublic: true,
    rating: 4.9,
    downloads: 2100,
    createdAt: '2024-01-08T09:15:00Z',
    updatedAt: '2024-01-12T16:45:00Z'
  }
]

// GET - Fetch component templates
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const search = searchParams.get('search')
    const createdBy = searchParams.get('createdBy')
    const tags = searchParams.get('tags')?.split(',')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    let filteredTemplates = [...mockTemplates]
    
    // Filter by category
    if (category && category !== 'all') {
      filteredTemplates = filteredTemplates.filter(template => 
        template.category === category
      )
    }
    
    // Filter by search query
    if (search) {
      const searchLower = search.toLowerCase()
      filteredTemplates = filteredTemplates.filter(template =>
        template.name.toLowerCase().includes(searchLower) ||
        template.description.toLowerCase().includes(searchLower) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchLower))
      )
    }
    
    // Filter by creator
    if (createdBy) {
      filteredTemplates = filteredTemplates.filter(template =>
        template.createdBy === createdBy
      )
    }
    
    // Filter by tags
    if (tags && tags.length > 0) {
      filteredTemplates = filteredTemplates.filter(template =>
        tags.some(tag => template.tags.includes(tag))
      )
    }
    
    // Sort templates
    filteredTemplates.sort((a, b) => {
      let aValue: any = a[sortBy as keyof ComponentTemplate]
      let bValue: any = b[sortBy as keyof ComponentTemplate]
      
      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aValue = new Date(aValue).getTime()
        bValue = new Date(bValue).getTime()
      }
      
      if (sortOrder === 'desc') {
        return bValue > aValue ? 1 : -1
      } else {
        return aValue > bValue ? 1 : -1
      }
    })
    
    // Apply pagination
    const paginatedTemplates = filteredTemplates.slice(offset, offset + limit)
    
    // Get categories for filtering
    const categories = Array.from(new Set(mockTemplates.map(t => t.category)))
    const allTags = Array.from(new Set(mockTemplates.flatMap(t => t.tags)))
    
    return NextResponse.json({
      templates: paginatedTemplates,
      total: filteredTemplates.length,
      categories,
      tags: allTags,
      limit,
      offset
    })
    
  } catch (error) {
    console.error('Error fetching templates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    )
  }
}

// POST - Save new component template
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['name', 'description', 'category', 'type', 'properties']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }
    
    // Create new template
    const newTemplate: ComponentTemplate = {
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: body.name,
      description: body.description,
      category: body.category,
      type: body.type,
      properties: body.properties,
      preview: body.preview,
      tags: body.tags || [],
      createdBy: body.createdBy || 'user',
      isPublic: body.isPublic || false,
      rating: 0,
      downloads: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      code: body.code,
      dependencies: body.dependencies || []
    }
    
    // In a real app, you would save to a database
    mockTemplates.push(newTemplate)
    
    return NextResponse.json({
      success: true,
      template: newTemplate
    })
    
  } catch (error) {
    console.error('Error saving template:', error)
    return NextResponse.json(
      { error: 'Failed to save template' },
      { status: 500 }
    )
  }
}

// PUT - Update existing template
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updates } = body
    
    if (!id) {
      return NextResponse.json(
        { error: 'Template ID is required' },
        { status: 400 }
      )
    }
    
    // Find template
    const templateIndex = mockTemplates.findIndex(t => t.id === id)
    if (templateIndex === -1) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }
    
    // Update template
    mockTemplates[templateIndex] = {
      ...mockTemplates[templateIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    }
    
    return NextResponse.json({
      success: true,
      template: mockTemplates[templateIndex]
    })
    
  } catch (error) {
    console.error('Error updating template:', error)
    return NextResponse.json(
      { error: 'Failed to update template' },
      { status: 500 }
    )
  }
}

// DELETE - Delete template
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: 'Template ID is required' },
        { status: 400 }
      )
    }
    
    // Find and remove template
    const templateIndex = mockTemplates.findIndex(t => t.id === id)
    if (templateIndex === -1) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      )
    }
    
    mockTemplates.splice(templateIndex, 1)
    
    return NextResponse.json({
      success: true,
      message: 'Template deleted successfully'
    })
    
  } catch (error) {
    console.error('Error deleting template:', error)
    return NextResponse.json(
      { error: 'Failed to delete template' },
      { status: 500 }
    )
  }
}
