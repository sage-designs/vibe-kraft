/**
 * Progress Indicator Component
 * Modular progress indicators for AI generation and asset loading
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

// UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

// Icons
import { 
  Loader2, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  X,
  Pause,
  Play,
  RotateCcw
} from 'lucide-react'

export type ProgressStatus = 'idle' | 'running' | 'success' | 'error' | 'paused' | 'cancelled'

export interface ProgressStep {
  id: string
  label: string
  status: ProgressStatus
  progress?: number
  error?: string
  duration?: number
}

export interface ProgressIndicatorProps {
  title: string
  description?: string
  steps: ProgressStep[]
  currentStep?: string
  overallProgress?: number
  status: ProgressStatus
  showSteps?: boolean
  showCancel?: boolean
  showPause?: boolean
  showRetry?: boolean
  onCancel?: () => void
  onPause?: () => void
  onResume?: () => void
  onRetry?: () => void
  className?: string
}

export function ProgressIndicator({
  title,
  description,
  steps,
  currentStep,
  overallProgress,
  status,
  showSteps = true,
  showCancel = true,
  showPause = false,
  showRetry = true,
  onCancel,
  onPause,
  onResume,
  onRetry,
  className
}: ProgressIndicatorProps) {
  const [elapsedTime, setElapsedTime] = useState(0)
  const [startTime] = useState(Date.now())
  
  // Update elapsed time
  useEffect(() => {
    if (status === 'running') {
      const interval = setInterval(() => {
        setElapsedTime(Date.now() - startTime)
      }, 1000)
      
      return () => clearInterval(interval)
    }
  }, [status, startTime])
  
  const formatTime = useCallback((ms: number) => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    
    if (minutes > 0) {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
    }
    return `${remainingSeconds}s`
  }, [])
  
  const getStatusIcon = useCallback((stepStatus: ProgressStatus) => {
    switch (stepStatus) {
      case 'running':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />
      case 'paused':
        return <Pause className="w-4 h-4 text-yellow-500" />
      case 'cancelled':
        return <X className="w-4 h-4 text-gray-500" />
      default:
        return <div className="w-4 h-4 rounded-full border-2 border-gray-300" />
    }
  }, [])
  
  const getStatusColor = useCallback((stepStatus: ProgressStatus) => {
    switch (stepStatus) {
      case 'running':
        return 'text-blue-600'
      case 'success':
        return 'text-green-600'
      case 'error':
        return 'text-red-600'
      case 'paused':
        return 'text-yellow-600'
      case 'cancelled':
        return 'text-gray-600'
      default:
        return 'text-gray-500'
    }
  }, [])
  
  const completedSteps = steps.filter(step => step.status === 'success').length
  const totalSteps = steps.length
  const calculatedProgress = overallProgress ?? (totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0)
  
  return (
    <Card className={cn("w-full max-w-md", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getStatusIcon(status)}
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          
          <Badge 
            variant={status === 'error' ? 'destructive' : status === 'success' ? 'default' : 'secondary'}
            className="capitalize"
          >
            {status}
          </Badge>
        </div>
        
        {description && (
          <CardDescription>{description}</CardDescription>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Progress</span>
            <span className={getStatusColor(status)}>
              {Math.round(calculatedProgress)}%
            </span>
          </div>
          <Progress value={calculatedProgress} className="h-2" />
        </div>
        
        {/* Time and Stats */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Elapsed: {formatTime(elapsedTime)}</span>
          <span>{completedSteps} of {totalSteps} steps</span>
        </div>
        
        {/* Steps */}
        {showSteps && steps.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Steps</h4>
            <div className="space-y-1">
              {steps.map((step) => {
                const isCurrentStep = currentStep === step.id
                
                return (
                  <div
                    key={step.id}
                    className={cn(
                      "flex items-center space-x-3 p-2 rounded-md transition-colors",
                      isCurrentStep && "bg-muted"
                    )}
                  >
                    {getStatusIcon(step.status)}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={cn(
                          "text-sm font-medium truncate",
                          getStatusColor(step.status)
                        )}>
                          {step.label}
                        </span>
                        
                        {step.progress !== undefined && (
                          <span className="text-xs text-muted-foreground ml-2">
                            {Math.round(step.progress)}%
                          </span>
                        )}
                      </div>
                      
                      {step.error && (
                        <p className="text-xs text-red-600 mt-1">{step.error}</p>
                      )}
                      
                      {step.progress !== undefined && step.status === 'running' && (
                        <Progress value={step.progress} className="h-1 mt-1" />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
        
        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-2">
            {showPause && status === 'running' && onPause && (
              <Button variant="outline" size="sm" onClick={onPause}>
                <Pause className="w-4 h-4 mr-1" />
                Pause
              </Button>
            )}
            
            {showPause && status === 'paused' && onResume && (
              <Button variant="outline" size="sm" onClick={onResume}>
                <Play className="w-4 h-4 mr-1" />
                Resume
              </Button>
            )}
            
            {showRetry && status === 'error' && onRetry && (
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RotateCcw className="w-4 h-4 mr-1" />
                Retry
              </Button>
            )}
          </div>
          
          {showCancel && (status === 'running' || status === 'paused') && onCancel && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              <X className="w-4 h-4 mr-1" />
              Cancel
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Simple progress bar component
export function SimpleProgress({
  value,
  max = 100,
  label,
  showPercentage = true,
  className
}: {
  value: number
  max?: number
  label?: string
  showPercentage?: boolean
  className?: string
}) {
  const percentage = Math.round((value / max) * 100)
  
  return (
    <div className={cn("space-y-2", className)}>
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-sm">
          {label && <span className="font-medium">{label}</span>}
          {showPercentage && <span className="text-muted-foreground">{percentage}%</span>}
        </div>
      )}
      <Progress value={percentage} className="h-2" />
    </div>
  )
}

// Circular progress component
export function CircularProgress({
  value,
  max = 100,
  size = 40,
  strokeWidth = 4,
  className
}: {
  value: number
  max?: number
  size?: number
  strokeWidth?: number
  className?: string
}) {
  const percentage = (value / max) * 100
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const strokeDasharray = circumference
  const strokeDashoffset = circumference - (percentage / 100) * circumference
  
  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-muted"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          className="text-primary transition-all duration-300 ease-in-out"
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-xs font-medium">
        {Math.round(percentage)}%
      </span>
    </div>
  )
}

export default ProgressIndicator
