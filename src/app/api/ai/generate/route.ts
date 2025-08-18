/**
 * AI Component Generation API Route
 * Handles requests for AI-powered component generation
 */

import { NextRequest, NextResponse } from 'next/server'
import { ai } from '@/lib/ai'
import { z } from 'zod'

// Request validation schema
const generateRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
  componentType: z.string().optional().default('component'),
  editorType: z.enum(['visual-effects', 'sound', 'layout', 'ui-components', 'animation', 'game']).optional(),
  context: z.object({
    selectedComponents: z.array(z.any()).optional(),
    canvasSize: z.object({
      width: z.number(),
      height: z.number()
    }).optional(),
    availableAssets: z.array(z.string()).optional()
  }).optional(),
  options: z.object({
    temperature: z.number().min(0).max(2).optional().default(0.7),
    maxTokens: z.number().min(100).max(8000).optional().default(4000),
    includeComments: z.boolean().optional().default(true),
    includeTypes: z.boolean().optional().default(true)
  }).optional().default({})
})

type GenerateRequest = z.infer<typeof generateRequestSchema>

// Response type
interface GenerateResponse {
  success: boolean
  data?: {
    id: string
    code: string
    language: string
    componentType: string
    metadata: {
      tokens: number
      processingTime: number
      model: string
    }
  }
  error?: string
}

export async function POST(request: NextRequest): Promise<NextResponse<GenerateResponse>> {
  try {
    const body = await request.json()
    
    // Validate request
    const validatedData = generateRequestSchema.parse(body)
    const { prompt, componentType, editorType, context, options } = validatedData
    
    const startTime = Date.now()
    
    // Build system prompt based on editor type
    const systemPrompt = buildSystemPrompt(editorType, componentType)
    
    // Build user prompt with context
    const userPrompt = buildUserPrompt(prompt, context, options)
    
    // Generate component using AI service
    const response = await ai.generateText({
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: userPrompt
        }
      ],
      model: 'gpt-4',
      temperature: options.temperature,
      maxOutputTokens: options.maxTokens
    })
    
    // Extract code from response
    const extractedCode = extractCodeFromResponse(response.text)
    
    // Generate unique ID for this generation
    const generationId = `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const processingTime = Date.now() - startTime
    
    return NextResponse.json({
      success: true,
      data: {
        id: generationId,
        code: extractedCode,
        language: 'tsx',
        componentType,
        metadata: {
          tokens: response.usage?.totalTokens || 0,
          processingTime,
          model: 'gpt-4'
        }
      }
    })
    
  } catch (error) {
    console.error('AI generation error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        error: `Validation error: ${error.errors.map(e => e.message).join(', ')}`
      }, { status: 400 })
    }
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error'
    }, { status: 500 })
  }
}

function buildSystemPrompt(editorType?: string, componentType?: string): string {
  const basePrompt = `You are an expert React and PixiJS developer creating components for the vibe-kraft AI-powered interactive designer system.

Core Requirements:
- Generate TypeScript React functional components
- Use appropriate PixiJS ecosystem libraries
- Follow modern React patterns (hooks, functional components)
- Include proper error handling and type safety
- Make components reusable and configurable
- Add JSDoc comments for documentation

Available Libraries:
- @pixi/react: Declarative React components for PixiJS
- @pixi/sound: Professional audio system with WebAudio filters
- @pixi/layout: CSS Flexbox-style layout system
- @pixi/ui: Interactive UI component library
- pixi-filters: 40+ GPU-accelerated visual effects
- @esotericsoftware/spine-pixi-v8: Professional skeletal animation
- pixi.js: Core PixiJS library

Code Style:
- Use TypeScript with strict typing
- Follow React functional component patterns
- Use proper imports and exports
- Include prop interfaces
- Add error boundaries where appropriate`

  const editorSpecificPrompts = {
    'visual-effects': `
Focus on Visual Effects:
- Use pixi-filters for advanced visual effects (BloomFilter, GlowFilter, etc.)
- Create components that can be applied to other PixiJS objects
- Include real-time parameter controls
- Optimize for 60 FPS performance`,

    'sound': `
Focus on Audio Integration:
- Use @pixi/sound for audio functionality
- Include WebAudio filters and effects
- Support audio visualization and real-time processing
- Handle audio loading and playback states`,

    'layout': `
Focus on Layout Systems:
- Use @pixi/layout for responsive layouts
- Implement CSS Flexbox-style properties
- Support percentage-based sizing
- Create adaptive designs for different screen sizes`,

    'ui-components': `
Focus on Interactive UI:
- Use @pixi/ui for interactive components
- Include proper event handling
- Support customizable styling
- Implement accessibility features`,

    'animation': `
Focus on Animation:
- Use Spine skeletal animation system
- Include timeline controls and state management
- Support animation blending and transitions
- Optimize for smooth playback`,

    'game': `
Focus on Game Development:
- Include game loop integration
- Support physics and collision detection
- Implement input handling
- Create reusable game mechanics`
  }

  const editorPrompt = editorType ? editorSpecificPrompts[editorType as keyof typeof editorSpecificPrompts] : ''
  
  return `${basePrompt}${editorPrompt}

Generate clean, production-ready code without explanations or markdown formatting.`
}

function buildUserPrompt(
  prompt: string, 
  context?: GenerateRequest['context'], 
  options?: GenerateRequest['options']
): string {
  let userPrompt = `Create a React component based on this request:\n\n"${prompt}"\n\n`
  
  if (context) {
    userPrompt += 'Context:\n'
    
    if (context.selectedComponents && context.selectedComponents.length > 0) {
      userPrompt += `- Selected Components: ${JSON.stringify(context.selectedComponents, null, 2)}\n`
    }
    
    if (context.canvasSize) {
      userPrompt += `- Canvas Size: ${context.canvasSize.width}x${context.canvasSize.height}\n`
    }
    
    if (context.availableAssets && context.availableAssets.length > 0) {
      userPrompt += `- Available Assets: ${context.availableAssets.join(', ')}\n`
    }
    
    userPrompt += '\n'
  }
  
  userPrompt += 'Requirements:\n'
  userPrompt += '- Return only the component code\n'
  userPrompt += '- Use TypeScript with proper interfaces\n'
  userPrompt += '- Include proper imports\n'
  userPrompt += '- Make the component configurable with props\n'
  
  if (options?.includeComments) {
    userPrompt += '- Include JSDoc comments\n'
  }
  
  if (options?.includeTypes) {
    userPrompt += '- Define proper TypeScript interfaces\n'
  }
  
  return userPrompt
}

function extractCodeFromResponse(response: string): string {
  // Remove any markdown code block syntax
  let code = response.trim()
  
  // Remove code block markers
  code = code.replace(/^```(?:tsx?|jsx?|typescript|javascript)?\n?/, '')
  code = code.replace(/\n?```$/, '')
  
  // Remove any leading/trailing explanatory text
  const lines = code.split('\n')
  let startIndex = 0
  let endIndex = lines.length - 1
  
  // Find the start of actual code (import statements or component definition)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (line.startsWith('import ') || line.startsWith('export ') || line.includes('function ') || line.includes('const ')) {
      startIndex = i
      break
    }
  }
  
  // Find the end of actual code
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim()
    if (line.endsWith('}') || line.endsWith(';') || line.endsWith('>')) {
      endIndex = i
      break
    }
  }
  
  return lines.slice(startIndex, endIndex + 1).join('\n')
}

// Handle OPTIONS for CORS
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
