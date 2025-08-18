/**
 * Asset Upload API Route
 * Handles file uploads and asset processing
 */

import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// Supported file types
const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
const SUPPORTED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4']
const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg']
const SUPPORTED_DOCUMENT_TYPES = ['application/json', 'text/plain', 'text/csv']

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads')

interface AssetMetadata {
  id: string
  name: string
  originalName: string
  type: string
  size: number
  mimeType: string
  url: string
  thumbnailUrl?: string
  dimensions?: { width: number; height: number }
  duration?: number
  status: 'processing' | 'ready' | 'error'
  createdAt: string
  updatedAt: string
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      )
    }
    
    // Ensure upload directory exists
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true })
    }
    
    const uploadedAssets: AssetMetadata[] = []
    const errors: string[] = []
    
    for (const file of files) {
      try {
        // Validate file
        const validation = validateFile(file)
        if (!validation.valid) {
          errors.push(`${file.name}: ${validation.error}`)
          continue
        }
        
        // Generate unique filename
        const timestamp = Date.now()
        const randomId = Math.random().toString(36).substring(2, 15)
        const fileExtension = file.name.split('.').pop()
        const fileName = `${timestamp}_${randomId}.${fileExtension}`
        const filePath = join(UPLOAD_DIR, fileName)
        
        // Save file
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        await writeFile(filePath, buffer)
        
        // Create asset metadata
        const asset: AssetMetadata = {
          id: `asset_${randomId}`,
          name: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
          originalName: file.name,
          type: getAssetType(file.type),
          size: file.size,
          mimeType: file.type,
          url: `/uploads/${fileName}`,
          status: 'ready',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        
        // Process asset based on type
        if (asset.type === 'image') {
          asset.dimensions = await getImageDimensions(buffer)
          asset.thumbnailUrl = await generateThumbnail(filePath, fileName)
        } else if (asset.type === 'audio' || asset.type === 'video') {
          asset.duration = await getMediaDuration(filePath)
        }
        
        uploadedAssets.push(asset)
        
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error)
        errors.push(`${file.name}: Processing failed`)
      }
    }
    
    return NextResponse.json({
      success: true,
      assets: uploadedAssets,
      errors: errors.length > 0 ? errors : undefined
    })
    
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    )
  }
}

function validateFile(file: File): { valid: boolean; error?: string } {
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File too large (max 10MB)' }
  }
  
  // Check file type
  const allSupportedTypes = [
    ...SUPPORTED_IMAGE_TYPES,
    ...SUPPORTED_AUDIO_TYPES,
    ...SUPPORTED_VIDEO_TYPES,
    ...SUPPORTED_DOCUMENT_TYPES
  ]
  
  if (!allSupportedTypes.includes(file.type)) {
    return { valid: false, error: 'Unsupported file type' }
  }
  
  return { valid: true }
}

function getAssetType(mimeType: string): string {
  if (SUPPORTED_IMAGE_TYPES.includes(mimeType)) return 'image'
  if (SUPPORTED_AUDIO_TYPES.includes(mimeType)) return 'audio'
  if (SUPPORTED_VIDEO_TYPES.includes(mimeType)) return 'video'
  if (SUPPORTED_DOCUMENT_TYPES.includes(mimeType)) return 'document'
  return 'unknown'
}

async function getImageDimensions(buffer: Buffer): Promise<{ width: number; height: number } | undefined> {
  try {
    // This is a simplified implementation
    // In a real app, you'd use a library like 'sharp' or 'jimp'
    return { width: 800, height: 600 } // Placeholder
  } catch (error) {
    console.error('Error getting image dimensions:', error)
    return undefined
  }
}

async function generateThumbnail(filePath: string, fileName: string): Promise<string | undefined> {
  try {
    // This is a simplified implementation
    // In a real app, you'd generate actual thumbnails using 'sharp' or similar
    const thumbnailName = `thumb_${fileName}`
    return `/uploads/${thumbnailName}`
  } catch (error) {
    console.error('Error generating thumbnail:', error)
    return undefined
  }
}

async function getMediaDuration(filePath: string): Promise<number | undefined> {
  try {
    // This is a simplified implementation
    // In a real app, you'd use 'ffprobe' or similar to get actual duration
    return 120 // Placeholder: 2 minutes
  } catch (error) {
    console.error('Error getting media duration:', error)
    return undefined
  }
}

// GET endpoint to list assets
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const search = searchParams.get('search')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    
    // This is a simplified implementation
    // In a real app, you'd query a database
    const mockAssets: AssetMetadata[] = [
      {
        id: 'asset_demo1',
        name: 'Sample Image',
        originalName: 'sample.jpg',
        type: 'image',
        size: 1024000,
        mimeType: 'image/jpeg',
        url: '/api/placeholder/400/300',
        thumbnailUrl: '/api/placeholder/100/75',
        dimensions: { width: 400, height: 300 },
        status: 'ready',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'asset_demo2',
        name: 'Background Music',
        originalName: 'background.mp3',
        type: 'audio',
        size: 2048000,
        mimeType: 'audio/mpeg',
        url: '/uploads/background.mp3',
        duration: 180,
        status: 'ready',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
    
    let filteredAssets = mockAssets
    
    // Filter by type
    if (type && type !== 'all') {
      filteredAssets = filteredAssets.filter(asset => asset.type === type)
    }
    
    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase()
      filteredAssets = filteredAssets.filter(asset =>
        asset.name.toLowerCase().includes(searchLower) ||
        asset.originalName.toLowerCase().includes(searchLower)
      )
    }
    
    // Apply pagination
    const paginatedAssets = filteredAssets.slice(offset, offset + limit)
    
    return NextResponse.json({
      assets: paginatedAssets,
      total: filteredAssets.length,
      limit,
      offset
    })
    
  } catch (error) {
    console.error('Error fetching assets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch assets' },
      { status: 500 }
    )
  }
}
