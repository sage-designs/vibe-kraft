/**
 * Interactive Template Examples
 * Pre-built templates demonstrating advanced interactive capabilities
 */

export interface InteractiveTemplate {
  id: string
  name: string
  description: string
  category: 'hero' | 'product' | 'storytelling' | 'dashboard' | 'game'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  tags: string[]
  thumbnail: string
  components: any[]
  animations: any[]
  effects: any[]
  interactions: any[]
  media: any[]
  performance: any
  code: {
    html: string
    css: string
    javascript: string
  }
}

export const INTERACTIVE_TEMPLATES: InteractiveTemplate[] = [
  {
    id: 'hero-particles',
    name: 'Hero Section with Particles',
    description: 'Stunning hero section with animated particle background and smooth scroll effects',
    category: 'hero',
    difficulty: 'intermediate',
    tags: ['particles', 'scroll', 'hero', 'animation'],
    thumbnail: '/templates/hero-particles.jpg',
    components: [
      {
        id: 'hero-container',
        type: 'ui-container',
        name: 'Hero Container',
        position: { x: 0, y: 0 },
        properties: {
          width: 1024,
          height: 600,
          backgroundColor: 0x000011,
          hasAnimation: true,
          hasParticles: true
        }
      },
      {
        id: 'hero-title',
        type: 'ui-text',
        name: 'Hero Title',
        position: { x: 512, y: 200 },
        properties: {
          text: 'Welcome to the Future',
          fontSize: 48,
          fontFamily: 'Arial Black',
          fill: 0xffffff,
          anchor: { x: 0.5, y: 0.5 },
          hasAnimation: true
        }
      },
      {
        id: 'hero-subtitle',
        type: 'ui-text',
        name: 'Hero Subtitle',
        position: { x: 512, y: 280 },
        properties: {
          text: 'Experience next-generation interactive design',
          fontSize: 24,
          fontFamily: 'Arial',
          fill: 0xcccccc,
          anchor: { x: 0.5, y: 0.5 },
          hasAnimation: true
        }
      },
      {
        id: 'hero-button',
        type: 'ui-button',
        name: 'CTA Button',
        position: { x: 512, y: 380 },
        properties: {
          text: 'Get Started',
          width: 200,
          height: 60,
          backgroundColor: 0x0066ff,
          textColor: 0xffffff,
          hasAnimation: true,
          hasEffects: true
        }
      }
    ],
    animations: [
      {
        id: 'title-entrance',
        target: 'hero-title',
        type: 'fadeInUp',
        duration: 1000,
        delay: 500,
        easing: 'power2.out'
      },
      {
        id: 'subtitle-entrance',
        target: 'hero-subtitle',
        type: 'fadeInUp',
        duration: 1000,
        delay: 800,
        easing: 'power2.out'
      },
      {
        id: 'button-entrance',
        target: 'hero-button',
        type: 'fadeInUp',
        duration: 1000,
        delay: 1100,
        easing: 'power2.out'
      },
      {
        id: 'button-hover',
        target: 'hero-button',
        type: 'scale',
        trigger: 'hover',
        scale: 1.05,
        duration: 200,
        easing: 'power2.out'
      }
    ],
    effects: [
      {
        id: 'particle-system',
        type: 'particles',
        target: 'hero-container',
        config: {
          count: 100,
          color: 0x0066ff,
          size: 2,
          speed: 0.5,
          direction: 'up',
          opacity: 0.6
        }
      },
      {
        id: 'button-glow',
        type: 'glow',
        target: 'hero-button',
        config: {
          color: 0x0066ff,
          intensity: 0.5,
          radius: 10
        }
      }
    ],
    interactions: [
      {
        id: 'scroll-parallax',
        type: 'scroll',
        targets: ['hero-title', 'hero-subtitle'],
        config: {
          parallaxSpeed: 0.5,
          fadeOut: true
        }
      },
      {
        id: 'button-click',
        type: 'click',
        target: 'hero-button',
        action: 'navigate',
        config: {
          url: '#next-section',
          smooth: true
        }
      }
    ],
    media: [],
    performance: {
      objectPooling: true,
      lodEnabled: true,
      textureAtlas: false
    },
    code: {
      html: `<div class="hero-section">
  <div class="hero-content">
    <h1 class="hero-title">Welcome to the Future</h1>
    <p class="hero-subtitle">Experience next-generation interactive design</p>
    <button class="hero-button">Get Started</button>
  </div>
  <canvas id="particle-canvas"></canvas>
</div>`,
      css: `.hero-section {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #000011 0%, #000033 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.hero-content {
  text-align: center;
  z-index: 2;
}

.hero-title {
  font-size: 3rem;
  font-weight: 900;
  color: white;
  margin-bottom: 1rem;
  opacity: 0;
  transform: translateY(30px);
}

.hero-subtitle {
  font-size: 1.5rem;
  color: #cccccc;
  margin-bottom: 2rem;
  opacity: 0;
  transform: translateY(30px);
}

.hero-button {
  padding: 1rem 2rem;
  font-size: 1.1rem;
  background: #0066ff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  opacity: 0;
  transform: translateY(30px);
}

.hero-button:hover {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(0, 102, 255, 0.5);
}

#particle-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}`,
      javascript: `// Hero Section with Particles
import { gsap } from 'gsap'
import { ParticleSystem } from './particle-system'

class HeroSection {
  constructor() {
    this.init()
  }

  init() {
    this.setupAnimations()
    this.setupParticles()
    this.setupInteractions()
  }

  setupAnimations() {
    const tl = gsap.timeline({ delay: 0.5 })
    
    tl.to('.hero-title', {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power2.out'
    })
    .to('.hero-subtitle', {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power2.out'
    }, '-=0.7')
    .to('.hero-button', {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power2.out'
    }, '-=0.7')
  }

  setupParticles() {
    const canvas = document.getElementById('particle-canvas')
    const particleSystem = new ParticleSystem(canvas, {
      count: 100,
      color: '#0066ff',
      size: 2,
      speed: 0.5
    })
    
    particleSystem.start()
  }

  setupInteractions() {
    const button = document.querySelector('.hero-button')
    button.addEventListener('click', () => {
      gsap.to(window, {
        scrollTo: '#next-section',
        duration: 1,
        ease: 'power2.inOut'
      })
    })
  }
}

new HeroSection()`
    }
  },

  {
    id: 'product-3d',
    name: '3D Product Showcase',
    description: 'Interactive 3D product viewer with realistic lighting and smooth animations',
    category: 'product',
    difficulty: 'advanced',
    tags: ['3d', 'product', 'webgl', 'interaction'],
    thumbnail: '/templates/product-3d.jpg',
    components: [
      {
        id: 'product-container',
        type: 'ui-container',
        name: 'Product Container',
        position: { x: 0, y: 0 },
        properties: {
          width: 800,
          height: 600,
          backgroundColor: 0xf5f5f5,
          hasEffects: true
        }
      },
      {
        id: 'product-info',
        type: 'ui-panel',
        name: 'Product Info',
        position: { x: 600, y: 50 },
        properties: {
          width: 180,
          height: 500,
          backgroundColor: 0xffffff,
          hasAnimation: true
        }
      }
    ],
    animations: [
      {
        id: 'product-rotation',
        target: 'product-model',
        type: 'rotate',
        axis: 'y',
        speed: 0.01,
        continuous: true
      },
      {
        id: 'info-slide',
        target: 'product-info',
        type: 'slideInRight',
        duration: 800,
        delay: 500,
        easing: 'power2.out'
      }
    ],
    effects: [
      {
        id: 'environment-lighting',
        type: 'environmentMap',
        config: {
          preset: 'studio',
          intensity: 1.0
        }
      },
      {
        id: 'shadows',
        type: 'shadows',
        config: {
          quality: 'high',
          softness: 0.5
        }
      }
    ],
    interactions: [
      {
        id: 'orbit-controls',
        type: 'orbit',
        target: 'product-model',
        config: {
          enableZoom: true,
          enablePan: false,
          autoRotate: true,
          autoRotateSpeed: 2
        }
      },
      {
        id: 'material-switcher',
        type: 'click',
        targets: ['.material-option'],
        action: 'changeMaterial'
      }
    ],
    media: [
      {
        type: 'model',
        url: '/models/product.gltf',
        format: 'gltf'
      }
    ],
    performance: {
      objectPooling: false,
      lodEnabled: true,
      textureAtlas: true
    },
    code: {
      html: `<div class="product-showcase">
  <div class="product-viewer">
    <canvas id="product-canvas"></canvas>
  </div>
  <div class="product-info">
    <h2>Premium Product</h2>
    <p>Experience our latest innovation in 3D</p>
    <div class="material-options">
      <button class="material-option" data-material="metal">Metal</button>
      <button class="material-option" data-material="wood">Wood</button>
      <button class="material-option" data-material="plastic">Plastic</button>
    </div>
  </div>
</div>`,
      css: `.product-showcase {
  display: flex;
  width: 100%;
  height: 600px;
  background: #f5f5f5;
}

.product-viewer {
  flex: 1;
  position: relative;
}

#product-canvas {
  width: 100%;
  height: 100%;
}

.product-info {
  width: 300px;
  padding: 2rem;
  background: white;
  box-shadow: -2px 0 10px rgba(0,0,0,0.1);
}

.material-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: 2rem;
}

.material-option {
  padding: 0.75rem;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.material-option:hover {
  background: #f0f0f0;
  transform: translateX(5px);
}`,
      javascript: `// 3D Product Showcase
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'

class ProductShowcase {
  constructor() {
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(75, 800/600, 0.1, 1000)
    this.renderer = new THREE.WebGLRenderer({ 
      canvas: document.getElementById('product-canvas'),
      antialias: true 
    })
    
    this.init()
  }

  init() {
    this.setupRenderer()
    this.setupLighting()
    this.setupControls()
    this.loadModel()
    this.setupMaterialSwitcher()
    this.animate()
  }

  setupRenderer() {
    this.renderer.setSize(800, 600)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(10, 10, 5)
    directionalLight.castShadow = true
    this.scene.add(directionalLight)
  }

  setupControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.autoRotate = true
    this.controls.autoRotateSpeed = 2
  }

  loadModel() {
    const loader = new GLTFLoader()
    loader.load('/models/product.gltf', (gltf) => {
      this.model = gltf.scene
      this.scene.add(this.model)
      
      // Position camera
      this.camera.position.set(0, 0, 5)
    })
  }

  setupMaterialSwitcher() {
    document.querySelectorAll('.material-option').forEach(button => {
      button.addEventListener('click', (e) => {
        const material = e.target.dataset.material
        this.changeMaterial(material)
      })
    })
  }

  changeMaterial(materialType) {
    if (!this.model) return

    const materials = {
      metal: new THREE.MeshStandardMaterial({ 
        color: 0x888888, 
        metalness: 0.9, 
        roughness: 0.1 
      }),
      wood: new THREE.MeshStandardMaterial({ 
        color: 0x8B4513, 
        metalness: 0.0, 
        roughness: 0.8 
      }),
      plastic: new THREE.MeshStandardMaterial({ 
        color: 0xff6b6b, 
        metalness: 0.1, 
        roughness: 0.6 
      })
    }

    this.model.traverse((child) => {
      if (child.isMesh) {
        child.material = materials[materialType]
      }
    })
  }

  animate() {
    requestAnimationFrame(() => this.animate())
    
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }
}

new ProductShowcase()`
    }
  }
]

export function getTemplateById(id: string): InteractiveTemplate | undefined {
  return INTERACTIVE_TEMPLATES.find(template => template.id === id)
}

export function getTemplatesByCategory(category: string): InteractiveTemplate[] {
  return INTERACTIVE_TEMPLATES.filter(template => template.category === category)
}

export function getTemplatesByDifficulty(difficulty: string): InteractiveTemplate[] {
  return INTERACTIVE_TEMPLATES.filter(template => template.difficulty === difficulty)
}
