/**
 * AI Code Validation API Route
 * Handles validation of generated component code
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import * as ts from 'typescript'

// Request validation schema
const validateRequestSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  language: z.enum(['tsx', 'jsx', 'ts', 'js']).default('tsx'),
  componentType: z.string().optional(),
  strict: z.boolean().optional().default(true)
})

type ValidateRequest = z.infer<typeof validateRequestSchema>

// Validation result types
interface ValidationError {
  line: number
  column: number
  message: string
  severity: 'error' | 'warning' | 'info'
  code?: string
}

interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
  warnings: ValidationError[]
  suggestions: string[]
  metadata: {
    linesOfCode: number
    complexity: number
    dependencies: string[]
    exports: string[]
  }
}

interface ValidateResponse {
  success: boolean
  data?: ValidationResult
  error?: string
}

export async function POST(request: NextRequest): Promise<NextResponse<ValidateResponse>> {
  try {
    const body = await request.json()
    
    // Validate request
    const validatedData = validateRequestSchema.parse(body)
    const { code, language, componentType, strict } = validatedData
    
    // Perform validation
    const validationResult = await validateCode(code, language, strict)
    
    // Add additional checks
    const pixiValidation = validatePixiJSUsage(code)
    const reactValidation = validateReactPatterns(code)
    const securityValidation = validateSecurity(code)
    
    // Combine all validation results
    const combinedResult: ValidationResult = {
      isValid: validationResult.isValid && pixiValidation.isValid && reactValidation.isValid && securityValidation.isValid,
      errors: [
        ...validationResult.errors,
        ...pixiValidation.errors,
        ...reactValidation.errors,
        ...securityValidation.errors
      ],
      warnings: [
        ...validationResult.warnings,
        ...pixiValidation.warnings,
        ...reactValidation.warnings,
        ...securityValidation.warnings
      ],
      suggestions: [
        ...validationResult.suggestions,
        ...pixiValidation.suggestions,
        ...reactValidation.suggestions,
        ...securityValidation.suggestions
      ],
      metadata: {
        ...validationResult.metadata,
        dependencies: extractDependencies(code),
        exports: extractExports(code)
      }
    }
    
    return NextResponse.json({
      success: true,
      data: combinedResult
    })
    
  } catch (error) {
    console.error('Code validation error:', error)
    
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

async function validateCode(code: string, language: string, strict: boolean): Promise<ValidationResult> {
  const errors: ValidationError[] = []
  const warnings: ValidationError[] = []
  const suggestions: string[] = []
  
  try {
    // TypeScript compilation options
    const compilerOptions: ts.CompilerOptions = {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
      lib: ['ES2020', 'DOM'],
      allowJs: true,
      allowSyntheticDefaultImports: true,
      esModuleInterop: true,
      isolatedModules: true,
      jsx: ts.JsxEmit.ReactJSX,
      moduleResolution: ts.ModuleResolutionKind.NodeJs,
      noEmit: true,
      strict: strict,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true
    }
    
    // Create TypeScript program
    const fileName = `temp.${language}`
    const sourceFile = ts.createSourceFile(fileName, code, ts.ScriptTarget.ES2020, true)
    
    // Create program
    const program = ts.createProgram([fileName], compilerOptions, {
      getSourceFile: (name) => name === fileName ? sourceFile : undefined,
      writeFile: () => {},
      getCurrentDirectory: () => '',
      getDirectories: () => [],
      fileExists: () => true,
      readFile: () => '',
      getCanonicalFileName: (fileName) => fileName,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => '\n'
    })
    
    // Get diagnostics
    const diagnostics = ts.getPreEmitDiagnostics(program)
    
    // Convert diagnostics to our format
    for (const diagnostic of diagnostics) {
      if (diagnostic.file && diagnostic.start !== undefined) {
        const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start)
        const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')
        
        const validationError: ValidationError = {
          line: line + 1,
          column: character + 1,
          message,
          severity: diagnostic.category === ts.DiagnosticCategory.Error ? 'error' : 
                   diagnostic.category === ts.DiagnosticCategory.Warning ? 'warning' : 'info',
          code: `TS${diagnostic.code}`
        }
        
        if (validationError.severity === 'error') {
          errors.push(validationError)
        } else if (validationError.severity === 'warning') {
          warnings.push(validationError)
        }
      }
    }
    
    // Calculate code metrics
    const linesOfCode = code.split('\n').filter(line => line.trim().length > 0).length
    const complexity = calculateComplexity(sourceFile)
    
    // Add suggestions based on analysis
    if (linesOfCode > 100) {
      suggestions.push('Consider breaking this component into smaller, more focused components')
    }
    
    if (complexity > 10) {
      suggestions.push('Consider reducing cyclomatic complexity by extracting helper functions')
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
      metadata: {
        linesOfCode,
        complexity,
        dependencies: [],
        exports: []
      }
    }
    
  } catch (error) {
    return {
      isValid: false,
      errors: [{
        line: 1,
        column: 1,
        message: `Compilation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        severity: 'error'
      }],
      warnings: [],
      suggestions: [],
      metadata: {
        linesOfCode: 0,
        complexity: 0,
        dependencies: [],
        exports: []
      }
    }
  }
}

function validatePixiJSUsage(code: string): Partial<ValidationResult> {
  const errors: ValidationError[] = []
  const warnings: ValidationError[] = []
  const suggestions: string[] = []
  
  // Check for proper PixiJS imports
  const pixiImports = [
    '@pixi/react',
    '@pixi/sound',
    '@pixi/layout',
    '@pixi/ui',
    'pixi-filters',
    '@esotericsoftware/spine-pixi-v8',
    'pixi.js'
  ]
  
  const hasPixiImports = pixiImports.some(lib => code.includes(lib))
  
  if (!hasPixiImports) {
    warnings.push({
      line: 1,
      column: 1,
      message: 'No PixiJS imports detected. Consider using PixiJS libraries for interactive graphics.',
      severity: 'warning'
    })
  }
  
  // Check for common PixiJS patterns
  if (code.includes('Application') && !code.includes('await app.init')) {
    suggestions.push('Consider using async/await pattern for PixiJS Application initialization')
  }
  
  if (code.includes('Graphics') && !code.includes('.clear()')) {
    suggestions.push('Remember to clear graphics before redrawing to prevent memory leaks')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    suggestions
  }
}

function validateReactPatterns(code: string): Partial<ValidationResult> {
  const errors: ValidationError[] = []
  const warnings: ValidationError[] = []
  const suggestions: string[] = []
  
  // Check for React imports
  if (!code.includes('import') || (!code.includes('react') && !code.includes('React'))) {
    errors.push({
      line: 1,
      column: 1,
      message: 'Missing React import',
      severity: 'error'
    })
  }
  
  // Check for functional component pattern
  if (!code.includes('function ') && !code.includes('const ') && !code.includes('=>')) {
    warnings.push({
      line: 1,
      column: 1,
      message: 'No function component detected',
      severity: 'warning'
    })
  }
  
  // Check for proper exports
  if (!code.includes('export')) {
    errors.push({
      line: 1,
      column: 1,
      message: 'Component must be exported',
      severity: 'error'
    })
  }
  
  // Suggest improvements
  if (code.includes('useState') && !code.includes('useCallback')) {
    suggestions.push('Consider using useCallback for event handlers to optimize performance')
  }
  
  if (code.includes('useEffect') && !code.includes('[]')) {
    suggestions.push('Consider adding dependency array to useEffect to prevent unnecessary re-runs')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    suggestions
  }
}

function validateSecurity(code: string): Partial<ValidationResult> {
  const errors: ValidationError[] = []
  const warnings: ValidationError[] = []
  const suggestions: string[] = []
  
  // Check for dangerous patterns
  const dangerousPatterns = [
    'eval(',
    'Function(',
    'innerHTML',
    'dangerouslySetInnerHTML',
    'document.write'
  ]
  
  for (const pattern of dangerousPatterns) {
    if (code.includes(pattern)) {
      warnings.push({
        line: 1,
        column: 1,
        message: `Potentially dangerous pattern detected: ${pattern}`,
        severity: 'warning'
      })
    }
  }
  
  // Check for external URLs without validation
  if (code.includes('http://') || code.includes('https://')) {
    suggestions.push('Validate external URLs and consider using HTTPS only')
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    suggestions
  }
}

function calculateComplexity(sourceFile: ts.SourceFile): number {
  let complexity = 1 // Base complexity
  
  function visit(node: ts.Node) {
    switch (node.kind) {
      case ts.SyntaxKind.IfStatement:
      case ts.SyntaxKind.WhileStatement:
      case ts.SyntaxKind.ForStatement:
      case ts.SyntaxKind.ForInStatement:
      case ts.SyntaxKind.ForOfStatement:
      case ts.SyntaxKind.DoStatement:
      case ts.SyntaxKind.SwitchStatement:
      case ts.SyntaxKind.CatchClause:
      case ts.SyntaxKind.ConditionalExpression:
        complexity++
        break
    }
    
    ts.forEachChild(node, visit)
  }
  
  visit(sourceFile)
  return complexity
}

function extractDependencies(code: string): string[] {
  const dependencies: string[] = []
  const importRegex = /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g
  let match
  
  while ((match = importRegex.exec(code)) !== null) {
    dependencies.push(match[1])
  }
  
  return [...new Set(dependencies)] // Remove duplicates
}

function extractExports(code: string): string[] {
  const exports: string[] = []
  
  // Named exports
  const namedExportRegex = /export\s+(?:const|function|class)\s+(\w+)/g
  let match
  
  while ((match = namedExportRegex.exec(code)) !== null) {
    exports.push(match[1])
  }
  
  // Default exports
  if (code.includes('export default')) {
    exports.push('default')
  }
  
  return exports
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
