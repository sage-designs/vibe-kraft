/**
 * Advanced WebGL Shader Effects Library
 * Provides blur, glow, distortion, color filters, and post-processing effects
 */

export interface ShaderConfig {
  name: string
  vertexShader: string
  fragmentShader: string
  uniforms: Record<string, any>
}

export interface EffectConfig {
  id: string
  type: string
  enabled: boolean
  intensity: number
  parameters: Record<string, any>
}

// Vertex shader template
const defaultVertexShader = `
  attribute vec2 aVertexPosition;
  attribute vec2 aTextureCoord;
  
  uniform mat3 projectionMatrix;
  
  varying vec2 vTextureCoord;
  
  void main(void) {
    gl_Position = vec4((projectionMatrix * vec3(aVertexPosition, 1.0)).xy, 0.0, 1.0);
    vTextureCoord = aTextureCoord;
  }
`

// Shader library with various effects
export const ShaderLibrary = {
  // Blur effects
  gaussianBlur: {
    name: 'gaussianBlur',
    vertexShader: defaultVertexShader,
    fragmentShader: `
      precision mediump float;
      
      varying vec2 vTextureCoord;
      uniform sampler2D uSampler;
      uniform vec2 uBlurDirection;
      uniform float uBlurRadius;
      
      void main(void) {
        vec4 color = vec4(0.0);
        vec2 blur = uBlurDirection * uBlurRadius;
        
        color += texture2D(uSampler, vTextureCoord - 4.0 * blur) * 0.0162162162;
        color += texture2D(uSampler, vTextureCoord - 3.0 * blur) * 0.0540540541;
        color += texture2D(uSampler, vTextureCoord - 2.0 * blur) * 0.1216216216;
        color += texture2D(uSampler, vTextureCoord - 1.0 * blur) * 0.1945945946;
        color += texture2D(uSampler, vTextureCoord) * 0.2270270270;
        color += texture2D(uSampler, vTextureCoord + 1.0 * blur) * 0.1945945946;
        color += texture2D(uSampler, vTextureCoord + 2.0 * blur) * 0.1216216216;
        color += texture2D(uSampler, vTextureCoord + 3.0 * blur) * 0.0540540541;
        color += texture2D(uSampler, vTextureCoord + 4.0 * blur) * 0.0162162162;
        
        gl_FragColor = color;
      }
    `,
    uniforms: {
      uBlurDirection: [1.0, 0.0],
      uBlurRadius: 0.005
    }
  },

  // Glow effect
  glow: {
    name: 'glow',
    vertexShader: defaultVertexShader,
    fragmentShader: `
      precision mediump float;
      
      varying vec2 vTextureCoord;
      uniform sampler2D uSampler;
      uniform float uGlowIntensity;
      uniform vec3 uGlowColor;
      uniform float uGlowRadius;
      
      void main(void) {
        vec4 originalColor = texture2D(uSampler, vTextureCoord);
        vec4 glowColor = vec4(0.0);
        
        float samples = 16.0;
        float step = (uGlowRadius * 2.0) / samples;
        
        for (float i = -uGlowRadius; i <= uGlowRadius; i += step) {
          for (float j = -uGlowRadius; j <= uGlowRadius; j += step) {
            vec2 offset = vec2(i, j) / 512.0;
            vec4 sampleColor = texture2D(uSampler, vTextureCoord + offset);
            float distance = length(offset);
            float weight = exp(-distance * distance / (uGlowRadius * uGlowRadius));
            glowColor += sampleColor * weight;
          }
        }
        
        glowColor = glowColor / (samples * samples);
        glowColor.rgb *= uGlowColor * uGlowIntensity;
        
        gl_FragColor = originalColor + glowColor;
      }
    `,
    uniforms: {
      uGlowIntensity: 1.0,
      uGlowColor: [1.0, 1.0, 1.0],
      uGlowRadius: 5.0
    }
  },

  // Distortion effects
  waveDistortion: {
    name: 'waveDistortion',
    vertexShader: defaultVertexShader,
    fragmentShader: `
      precision mediump float;
      
      varying vec2 vTextureCoord;
      uniform sampler2D uSampler;
      uniform float uTime;
      uniform float uAmplitude;
      uniform float uFrequency;
      uniform float uSpeed;
      
      void main(void) {
        vec2 coord = vTextureCoord;
        
        float wave = sin(coord.y * uFrequency + uTime * uSpeed) * uAmplitude;
        coord.x += wave;
        
        gl_FragColor = texture2D(uSampler, coord);
      }
    `,
    uniforms: {
      uTime: 0.0,
      uAmplitude: 0.01,
      uFrequency: 10.0,
      uSpeed: 2.0
    }
  },

  // Color filters
  colorMatrix: {
    name: 'colorMatrix',
    vertexShader: defaultVertexShader,
    fragmentShader: `
      precision mediump float;
      
      varying vec2 vTextureCoord;
      uniform sampler2D uSampler;
      uniform mat4 uColorMatrix;
      
      void main(void) {
        vec4 color = texture2D(uSampler, vTextureCoord);
        gl_FragColor = uColorMatrix * color;
      }
    `,
    uniforms: {
      uColorMatrix: [
        1.0, 0.0, 0.0, 0.0,
        0.0, 1.0, 0.0, 0.0,
        0.0, 0.0, 1.0, 0.0,
        0.0, 0.0, 0.0, 1.0
      ]
    }
  },

  // Chromatic aberration
  chromaticAberration: {
    name: 'chromaticAberration',
    vertexShader: defaultVertexShader,
    fragmentShader: `
      precision mediump float;
      
      varying vec2 vTextureCoord;
      uniform sampler2D uSampler;
      uniform float uAberrationAmount;
      
      void main(void) {
        vec2 coord = vTextureCoord;
        vec2 center = vec2(0.5, 0.5);
        vec2 direction = normalize(coord - center);
        float distance = length(coord - center);
        
        vec2 redOffset = direction * uAberrationAmount * distance;
        vec2 greenOffset = direction * uAberrationAmount * distance * 0.5;
        vec2 blueOffset = direction * uAberrationAmount * distance * -0.5;
        
        float red = texture2D(uSampler, coord + redOffset).r;
        float green = texture2D(uSampler, coord + greenOffset).g;
        float blue = texture2D(uSampler, coord + blueOffset).b;
        float alpha = texture2D(uSampler, coord).a;
        
        gl_FragColor = vec4(red, green, blue, alpha);
      }
    `,
    uniforms: {
      uAberrationAmount: 0.005
    }
  },

  // Film grain
  filmGrain: {
    name: 'filmGrain',
    vertexShader: defaultVertexShader,
    fragmentShader: `
      precision mediump float;
      
      varying vec2 vTextureCoord;
      uniform sampler2D uSampler;
      uniform float uTime;
      uniform float uGrainAmount;
      uniform float uGrainSize;
      
      float random(vec2 co) {
        return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
      }
      
      void main(void) {
        vec4 color = texture2D(uSampler, vTextureCoord);
        
        vec2 grainCoord = vTextureCoord * uGrainSize;
        float grain = random(grainCoord + uTime) * 2.0 - 1.0;
        
        color.rgb += grain * uGrainAmount;
        
        gl_FragColor = color;
      }
    `,
    uniforms: {
      uTime: 0.0,
      uGrainAmount: 0.1,
      uGrainSize: 100.0
    }
  },

  // Vignette
  vignette: {
    name: 'vignette',
    vertexShader: defaultVertexShader,
    fragmentShader: `
      precision mediump float;
      
      varying vec2 vTextureCoord;
      uniform sampler2D uSampler;
      uniform float uVignetteIntensity;
      uniform float uVignetteRadius;
      uniform float uVignetteSmoothness;
      
      void main(void) {
        vec4 color = texture2D(uSampler, vTextureCoord);
        
        vec2 center = vec2(0.5, 0.5);
        float distance = length(vTextureCoord - center);
        
        float vignette = smoothstep(uVignetteRadius, uVignetteRadius - uVignetteSmoothness, distance);
        vignette = mix(1.0 - uVignetteIntensity, 1.0, vignette);
        
        color.rgb *= vignette;
        
        gl_FragColor = color;
      }
    `,
    uniforms: {
      uVignetteIntensity: 0.5,
      uVignetteRadius: 0.8,
      uVignetteSmoothness: 0.3
    }
  }
}

export class ShaderEffectsManager {
  private gl: WebGLRenderingContext
  private canvas: HTMLCanvasElement
  private programs: Map<string, WebGLProgram> = new Map()
  private framebuffers: WebGLFramebuffer[] = []
  private textures: WebGLTexture[] = []
  private effects: Map<string, EffectConfig> = new Map()
  private currentTime: number = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) {
      throw new Error('WebGL not supported')
    }
    this.gl = gl as WebGLRenderingContext
    this.setupFramebuffers()
  }

  private setupFramebuffers(): void {
    const gl = this.gl
    
    // Create framebuffers for ping-pong rendering
    for (let i = 0; i < 2; i++) {
      const framebuffer = gl.createFramebuffer()
      const texture = gl.createTexture()
      
      if (!framebuffer || !texture) {
        throw new Error('Failed to create framebuffer or texture')
      }

      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.canvas.width, this.canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)

      this.framebuffers.push(framebuffer)
      this.textures.push(texture)
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  compileShader(source: string, type: number): WebGLShader {
    const gl = this.gl
    const shader = gl.createShader(type)
    
    if (!shader) {
      throw new Error('Failed to create shader')
    }

    gl.shaderSource(shader, source)
    gl.compileShader(shader)

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      throw new Error(`Shader compilation error: ${error}`)
    }

    return shader
  }

  createProgram(config: ShaderConfig): WebGLProgram {
    const gl = this.gl
    const vertexShader = this.compileShader(config.vertexShader, gl.VERTEX_SHADER)
    const fragmentShader = this.compileShader(config.fragmentShader, gl.FRAGMENT_SHADER)
    
    const program = gl.createProgram()
    if (!program) {
      throw new Error('Failed to create program')
    }

    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const error = gl.getProgramInfoLog(program)
      gl.deleteProgram(program)
      throw new Error(`Program linking error: ${error}`)
    }

    this.programs.set(config.name, program)
    return program
  }

  addEffect(config: EffectConfig): void {
    this.effects.set(config.id, config)
    
    // Create shader program if not exists
    const shaderConfig = ShaderLibrary[config.type as keyof typeof ShaderLibrary]
    if (shaderConfig && !this.programs.has(shaderConfig.name)) {
      this.createProgram(shaderConfig)
    }
  }

  removeEffect(id: string): void {
    this.effects.delete(id)
  }

  updateEffect(id: string, parameters: Record<string, any>): void {
    const effect = this.effects.get(id)
    if (effect) {
      effect.parameters = { ...effect.parameters, ...parameters }
    }
  }

  render(inputTexture: WebGLTexture): void {
    const gl = this.gl
    let currentTexture = inputTexture
    let framebufferIndex = 0

    // Apply effects in sequence
    this.effects.forEach(effect => {
      if (!effect.enabled) return

      const shaderConfig = ShaderLibrary[effect.type as keyof typeof ShaderLibrary]
      if (!shaderConfig) return

      const program = this.programs.get(shaderConfig.name)
      if (!program) return

      // Bind framebuffer for output
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers[framebufferIndex])
      gl.viewport(0, 0, this.canvas.width, this.canvas.height)

      // Use shader program
      gl.useProgram(program)

      // Bind input texture
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, currentTexture)
      gl.uniform1i(gl.getUniformLocation(program, 'uSampler'), 0)

      // Set uniforms
      this.setUniforms(program, shaderConfig.uniforms, effect.parameters)

      // Render quad
      this.renderQuad(program)

      // Swap textures
      currentTexture = this.textures[framebufferIndex]
      framebufferIndex = 1 - framebufferIndex
    })

    // Final render to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    
    // Simple copy shader for final output
    // Implementation would continue here...
  }

  private setUniforms(program: WebGLProgram, defaultUniforms: Record<string, any>, effectParameters: Record<string, any>): void {
    const gl = this.gl
    const uniforms = { ...defaultUniforms, ...effectParameters }

    Object.entries(uniforms).forEach(([name, value]) => {
      const location = gl.getUniformLocation(program, name)
      if (!location) return

      if (Array.isArray(value)) {
        switch (value.length) {
          case 2:
            gl.uniform2fv(location, value)
            break
          case 3:
            gl.uniform3fv(location, value)
            break
          case 4:
            gl.uniform4fv(location, value)
            break
          case 16:
            gl.uniformMatrix4fv(location, false, value)
            break
        }
      } else if (typeof value === 'number') {
        gl.uniform1f(location, value)
      }
    })

    // Update time uniform
    const timeLocation = gl.getUniformLocation(program, 'uTime')
    if (timeLocation) {
      gl.uniform1f(timeLocation, this.currentTime)
    }
  }

  private renderQuad(program: WebGLProgram): void {
    const gl = this.gl
    
    // Create quad vertices
    const vertices = new Float32Array([
      -1, -1, 0, 0,
       1, -1, 1, 0,
      -1,  1, 0, 1,
       1,  1, 1, 1
    ])

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)

    const positionLocation = gl.getAttribLocation(program, 'aVertexPosition')
    const texCoordLocation = gl.getAttribLocation(program, 'aTextureCoord')

    gl.enableVertexAttribArray(positionLocation)
    gl.enableVertexAttribArray(texCoordLocation)

    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 16, 0)
    gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 16, 8)

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    gl.deleteBuffer(buffer)
  }

  update(deltaTime: number): void {
    this.currentTime += deltaTime
  }

  resize(width: number, height: number): void {
    this.canvas.width = width
    this.canvas.height = height

    // Recreate framebuffer textures with new size
    const gl = this.gl
    this.textures.forEach(texture => {
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    })
  }

  getEffectsList(): EffectConfig[] {
    return Array.from(this.effects.values())
  }

  setEffectEnabled(id: string, enabled: boolean): void {
    const effect = this.effects.get(id)
    if (effect) {
      effect.enabled = enabled
    }
  }

  setEffectIntensity(id: string, intensity: number): void {
    const effect = this.effects.get(id)
    if (effect) {
      effect.intensity = Math.max(0, Math.min(1, intensity))
    }
  }

  destroy(): void {
    const gl = this.gl

    this.programs.forEach(program => gl.deleteProgram(program))
    this.framebuffers.forEach(fb => gl.deleteFramebuffer(fb))
    this.textures.forEach(texture => gl.deleteTexture(texture))

    this.programs.clear()
    this.effects.clear()
  }
}
