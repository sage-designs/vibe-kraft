/**
 * User Preferences API Route
 * Handles user settings and preferences storage
 */

import { NextRequest, NextResponse } from 'next/server'

interface UserPreferences {
  id: string
  userId: string
  editor: {
    theme: 'light' | 'dark' | 'system'
    fontSize: number
    fontFamily: string
    showGrid: boolean
    showRulers: boolean
    showBounds: boolean
    snapToGrid: boolean
    gridSize: number
    autoSave: boolean
    autoSaveInterval: number
  }
  ai: {
    provider: string
    model: string
    temperature: number
    maxTokens: number
    enableSuggestions: boolean
    enableAutoComplete: boolean
  }
  canvas: {
    backgroundColor: string
    width: number
    height: number
    zoom: number
    quality: 'low' | 'medium' | 'high'
    antialiasing: boolean
  }
  shortcuts: Record<string, string>
  panels: {
    componentLibrary: { visible: boolean; width: number }
    propertyPanel: { visible: boolean; width: number }
    aiChat: { visible: boolean; width: number }
    statusBar: { visible: boolean }
  }
  notifications: {
    enabled: boolean
    sound: boolean
    desktop: boolean
    email: boolean
  }
  privacy: {
    analytics: boolean
    crashReports: boolean
    usageData: boolean
  }
  createdAt: string
  updatedAt: string
}

// Default preferences
const defaultPreferences: Omit<UserPreferences, 'id' | 'userId' | 'createdAt' | 'updatedAt'> = {
  editor: {
    theme: 'system',
    fontSize: 14,
    fontFamily: 'Inter',
    showGrid: true,
    showRulers: false,
    showBounds: false,
    snapToGrid: true,
    gridSize: 20,
    autoSave: true,
    autoSaveInterval: 30000 // 30 seconds
  },
  ai: {
    provider: 'openai',
    model: 'gpt-4',
    temperature: 0.7,
    maxTokens: 4000,
    enableSuggestions: true,
    enableAutoComplete: true
  },
  canvas: {
    backgroundColor: '#f8f9fa',
    width: 800,
    height: 600,
    zoom: 1,
    quality: 'high',
    antialiasing: true
  },
  shortcuts: {
    'save': 'Ctrl+S',
    'undo': 'Ctrl+Z',
    'redo': 'Ctrl+Y',
    'copy': 'Ctrl+C',
    'paste': 'Ctrl+V',
    'delete': 'Delete',
    'selectAll': 'Ctrl+A',
    'duplicate': 'Ctrl+D',
    'group': 'Ctrl+G',
    'ungroup': 'Ctrl+Shift+G',
    'toggleGrid': 'Ctrl+G',
    'toggleRulers': 'Ctrl+R',
    'zoomIn': 'Ctrl+=',
    'zoomOut': 'Ctrl+-',
    'resetZoom': 'Ctrl+0'
  },
  panels: {
    componentLibrary: { visible: true, width: 300 },
    propertyPanel: { visible: true, width: 320 },
    aiChat: { visible: true, width: 400 },
    statusBar: { visible: true }
  },
  notifications: {
    enabled: true,
    sound: true,
    desktop: false,
    email: false
  },
  privacy: {
    analytics: true,
    crashReports: true,
    usageData: true
  }
}

// Mock user preferences storage
const userPreferencesStore = new Map<string, UserPreferences>()

// GET - Fetch user preferences
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'default'
    
    // Get preferences from store or create default
    let preferences = userPreferencesStore.get(userId)
    
    if (!preferences) {
      preferences = {
        id: `pref_${Date.now()}`,
        userId,
        ...defaultPreferences,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      userPreferencesStore.set(userId, preferences)
    }
    
    return NextResponse.json({
      success: true,
      preferences
    })
    
  } catch (error) {
    console.error('Error fetching preferences:', error)
    return NextResponse.json(
      { error: 'Failed to fetch preferences' },
      { status: 500 }
    )
  }
}

// POST/PUT - Save user preferences
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId = 'default', preferences: newPreferences } = body
    
    if (!newPreferences) {
      return NextResponse.json(
        { error: 'Preferences data is required' },
        { status: 400 }
      )
    }
    
    // Get existing preferences or create new
    let preferences = userPreferencesStore.get(userId)
    
    if (preferences) {
      // Update existing preferences
      preferences = {
        ...preferences,
        ...newPreferences,
        updatedAt: new Date().toISOString()
      }
    } else {
      // Create new preferences
      preferences = {
        id: `pref_${Date.now()}`,
        userId,
        ...defaultPreferences,
        ...newPreferences,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    }
    
    userPreferencesStore.set(userId, preferences)
    
    return NextResponse.json({
      success: true,
      preferences
    })
    
  } catch (error) {
    console.error('Error saving preferences:', error)
    return NextResponse.json(
      { error: 'Failed to save preferences' },
      { status: 500 }
    )
  }
}

// PATCH - Update specific preference sections
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId = 'default', section, data } = body
    
    if (!section || !data) {
      return NextResponse.json(
        { error: 'Section and data are required' },
        { status: 400 }
      )
    }
    
    // Get existing preferences
    let preferences = userPreferencesStore.get(userId)
    
    if (!preferences) {
      return NextResponse.json(
        { error: 'User preferences not found' },
        { status: 404 }
      )
    }
    
    // Update specific section
    preferences = {
      ...preferences,
      [section]: {
        ...preferences[section as keyof UserPreferences],
        ...data
      },
      updatedAt: new Date().toISOString()
    }
    
    userPreferencesStore.set(userId, preferences)
    
    return NextResponse.json({
      success: true,
      preferences
    })
    
  } catch (error) {
    console.error('Error updating preferences:', error)
    return NextResponse.json(
      { error: 'Failed to update preferences' },
      { status: 500 }
    )
  }
}

// DELETE - Reset preferences to default
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'default'
    const section = searchParams.get('section')
    
    let preferences = userPreferencesStore.get(userId)
    
    if (!preferences) {
      return NextResponse.json(
        { error: 'User preferences not found' },
        { status: 404 }
      )
    }
    
    if (section) {
      // Reset specific section to default
      preferences = {
        ...preferences,
        [section]: defaultPreferences[section as keyof typeof defaultPreferences],
        updatedAt: new Date().toISOString()
      }
    } else {
      // Reset all preferences to default
      preferences = {
        id: preferences.id,
        userId: preferences.userId,
        ...defaultPreferences,
        createdAt: preferences.createdAt,
        updatedAt: new Date().toISOString()
      }
    }
    
    userPreferencesStore.set(userId, preferences)
    
    return NextResponse.json({
      success: true,
      preferences,
      message: section ? `${section} preferences reset` : 'All preferences reset'
    })
    
  } catch (error) {
    console.error('Error resetting preferences:', error)
    return NextResponse.json(
      { error: 'Failed to reset preferences' },
      { status: 500 }
    )
  }
}
