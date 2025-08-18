/**
 * Context Menu Component
 * Modular right-click context menu system
 */

'use client'

import { useState, useCallback, useEffect } from 'react'
import { cn } from '@/lib/utils'

// UI Components
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

// Icons
import { 
  Copy, 
  Trash2, 
  Edit, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock,
  Move,
  RotateCcw,
  Layers,
  ArrowUp,
  ArrowDown,
  ArrowUpToLine,
  ArrowDownToLine
} from 'lucide-react'

export interface ContextMenuItem {
  id: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  shortcut?: string
  disabled?: boolean
  danger?: boolean
  separator?: boolean
  submenu?: ContextMenuItem[]
  onClick?: () => void
}

interface ContextMenuProps {
  items: ContextMenuItem[]
  position: { x: number; y: number } | null
  onClose: () => void
  className?: string
}

export function ContextMenu({
  items,
  position,
  onClose,
  className
}: ContextMenuProps) {
  const [submenuOpen, setSubmenuOpen] = useState<string | null>(null)
  
  // Close menu on escape key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (!target.closest('[data-context-menu]')) {
        onClose()
      }
    }
    
    if (position) {
      document.addEventListener('keydown', handleKeyDown)
      document.addEventListener('mousedown', handleClickOutside)
    }
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [position, onClose])
  
  const handleItemClick = useCallback((item: ContextMenuItem) => {
    if (item.disabled) return
    
    if (item.submenu) {
      setSubmenuOpen(submenuOpen === item.id ? null : item.id)
    } else {
      item.onClick?.()
      onClose()
    }
  }, [submenuOpen, onClose])
  
  if (!position) return null
  
  return (
    <div
      data-context-menu
      className={cn(
        "fixed z-50 min-w-48 rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
        className
      )}
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(0, 0)'
      }}
    >
      {items.map((item, index) => {
        if (item.separator) {
          return <Separator key={`separator-${index}`} className="my-1" />
        }
        
        const Icon = item.icon
        const hasSubmenu = item.submenu && item.submenu.length > 0
        const isSubmenuOpen = submenuOpen === item.id
        
        return (
          <div key={item.id} className="relative">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "w-full justify-start h-8 px-2 py-1.5 text-sm font-normal",
                item.disabled && "opacity-50 cursor-not-allowed",
                item.danger && "text-destructive hover:text-destructive",
                hasSubmenu && "pr-6"
              )}
              onClick={() => handleItemClick(item)}
              disabled={item.disabled}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center space-x-2">
                  {Icon && <Icon className="w-4 h-4" />}
                  <span>{item.label}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  {item.shortcut && (
                    <Badge variant="secondary" className="text-xs px-1 py-0">
                      {item.shortcut}
                    </Badge>
                  )}
                  {hasSubmenu && (
                    <ArrowUp className={cn(
                      "w-3 h-3 transition-transform",
                      isSubmenuOpen ? "rotate-0" : "rotate-90"
                    )} />
                  )}
                </div>
              </div>
            </Button>
            
            {/* Submenu */}
            {hasSubmenu && isSubmenuOpen && (
              <div className="absolute left-full top-0 ml-1 min-w-48 rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
                {item.submenu!.map((subItem, subIndex) => {
                  if (subItem.separator) {
                    return <Separator key={`sub-separator-${subIndex}`} className="my-1" />
                  }
                  
                  const SubIcon = subItem.icon
                  
                  return (
                    <Button
                      key={subItem.id}
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "w-full justify-start h-8 px-2 py-1.5 text-sm font-normal",
                        subItem.disabled && "opacity-50 cursor-not-allowed",
                        subItem.danger && "text-destructive hover:text-destructive"
                      )}
                      onClick={() => {
                        if (!subItem.disabled) {
                          subItem.onClick?.()
                          onClose()
                        }
                      }}
                      disabled={subItem.disabled}
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-2">
                          {SubIcon && <SubIcon className="w-4 h-4" />}
                          <span>{subItem.label}</span>
                        </div>
                        
                        {subItem.shortcut && (
                          <Badge variant="secondary" className="text-xs px-1 py-0">
                            {subItem.shortcut}
                          </Badge>
                        )}
                      </div>
                    </Button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// Hook for using context menu
export function useContextMenu() {
  const [contextMenu, setContextMenu] = useState<{
    position: { x: number; y: number }
    items: ContextMenuItem[]
  } | null>(null)
  
  const showContextMenu = useCallback((
    event: React.MouseEvent,
    items: ContextMenuItem[]
  ) => {
    event.preventDefault()
    event.stopPropagation()
    
    setContextMenu({
      position: { x: event.clientX, y: event.clientY },
      items
    })
  }, [])
  
  const hideContextMenu = useCallback(() => {
    setContextMenu(null)
  }, [])
  
  return {
    contextMenu,
    showContextMenu,
    hideContextMenu
  }
}

// Common context menu items for components
export const createComponentContextMenu = (
  component: any,
  callbacks: {
    onEdit?: () => void
    onDuplicate?: () => void
    onDelete?: () => void
    onToggleVisibility?: () => void
    onToggleLock?: () => void
    onBringToFront?: () => void
    onSendToBack?: () => void
    onMoveUp?: () => void
    onMoveDown?: () => void
  }
): ContextMenuItem[] => [
  {
    id: 'edit',
    label: 'Edit',
    icon: Edit,
    shortcut: 'Enter',
    onClick: callbacks.onEdit
  },
  {
    id: 'duplicate',
    label: 'Duplicate',
    icon: Copy,
    shortcut: 'Ctrl+D',
    onClick: callbacks.onDuplicate
  },
  { id: 'separator-1', separator: true },
  {
    id: 'visibility',
    label: component?.visible ? 'Hide' : 'Show',
    icon: component?.visible ? EyeOff : Eye,
    shortcut: 'Ctrl+H',
    onClick: callbacks.onToggleVisibility
  },
  {
    id: 'lock',
    label: component?.locked ? 'Unlock' : 'Lock',
    icon: component?.locked ? Unlock : Lock,
    shortcut: 'Ctrl+L',
    onClick: callbacks.onToggleLock
  },
  { id: 'separator-2', separator: true },
  {
    id: 'arrange',
    label: 'Arrange',
    icon: Layers,
    submenu: [
      {
        id: 'bring-to-front',
        label: 'Bring to Front',
        icon: ArrowUpToLine,
        shortcut: 'Ctrl+]',
        onClick: callbacks.onBringToFront
      },
      {
        id: 'send-to-back',
        label: 'Send to Back',
        icon: ArrowDownToLine,
        shortcut: 'Ctrl+[',
        onClick: callbacks.onSendToBack
      },
      { id: 'separator-arrange', separator: true },
      {
        id: 'move-up',
        label: 'Move Up',
        icon: ArrowUp,
        shortcut: 'Ctrl+↑',
        onClick: callbacks.onMoveUp
      },
      {
        id: 'move-down',
        label: 'Move Down',
        icon: ArrowDown,
        shortcut: 'Ctrl+↓',
        onClick: callbacks.onMoveDown
      }
    ]
  },
  { id: 'separator-3', separator: true },
  {
    id: 'delete',
    label: 'Delete',
    icon: Trash2,
    shortcut: 'Del',
    danger: true,
    onClick: callbacks.onDelete
  }
]

export default ContextMenu
