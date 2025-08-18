'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Sparkles, 
  Gamepad2, 
  Palette, 
  Music, 
  Layers, 
  Filter, 
  Users,
  Code,
  Play,
  Download,
  Github,
  ExternalLink,
  Zap,
  Cpu,
  Smartphone
} from 'lucide-react'

// Dynamically import PixiJS components to avoid SSR issues
const PixiDemo = dynamic(() => import('@/components/pixi/PixiDemo'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-96 bg-muted rounded-lg">
      <div className="flex flex-col items-center space-y-4">
        <div className="loading-spinner w-8 h-8"></div>
        <p className="text-muted-foreground">Loading PixiJS Demo...</p>
      </div>
    </div>
  )
})

const features = [
  {
    icon: Sparkles,
    title: 'AI-Powered Generation',
    description: 'Generate interactive components, games, and experiences using natural language prompts.',
    color: 'text-yellow-500'
  },
  {
    icon: Gamepad2,
    title: 'Game Development',
    description: 'Create 2D games with physics, animations, and interactive gameplay mechanics.',
    color: 'text-green-500'
  },
  {
    icon: Palette,
    title: 'Visual Design',
    description: 'Design stunning graphics with advanced filters, effects, and visual compositions.',
    color: 'text-purple-500'
  },
  {
    icon: Music,
    title: 'Audio Integration',
    description: 'Add immersive sound effects, music, and real-time audio processing.',
    color: 'text-blue-500'
  },
  {
    icon: Layers,
    title: 'Layout System',
    description: 'Build responsive interfaces with CSS Flexbox-style layout controls.',
    color: 'text-orange-500'
  },
  {
    icon: Filter,
    title: 'Visual Effects',
    description: 'Apply 40+ professional filters and post-processing effects in real-time.',
    color: 'text-pink-500'
  }
]

const ecosystemLibraries = [
  {
    name: 'React PixiJS',
    description: 'Declarative React components for PixiJS applications',
    version: 'v1.0.0',
    status: 'stable'
  },
  {
    name: 'PixiJS Sound',
    description: 'Professional audio system with WebAudio filters',
    version: 'v6.0.0',
    status: 'stable'
  },
  {
    name: 'PixiJS Layout',
    description: 'CSS Flexbox-style layout system for 2D graphics',
    version: 'v1.0.0',
    status: 'stable'
  },
  {
    name: 'PixiJS UI',
    description: 'Complete interactive UI component library',
    version: 'v2.2.7',
    status: 'stable'
  },
  {
    name: 'PixiJS Filters',
    description: '40+ GPU-accelerated visual effects and filters',
    version: 'v6.0.0',
    status: 'stable'
  },
  {
    name: 'Spine PixiJS',
    description: 'Professional 2D skeletal animation system',
    version: 'v4.2.0',
    status: 'stable'
  }
]

const stats = [
  { label: 'Components', value: '50+', icon: Layers },
  { label: 'Visual Effects', value: '40+', icon: Filter },
  { label: 'Audio Filters', value: '7', icon: Music },
  { label: 'Performance', value: '60 FPS', icon: Zap }
]

export default function HomePage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="loading-spinner w-8 h-8"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex">
            <a className="mr-6 flex items-center space-x-2" href="/">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="font-bold vibe-kraft-text-gradient">vibe-kraft</span>
            </a>
          </div>
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <nav className="flex items-center space-x-6">
              <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
                Features
              </a>
              <a href="#ecosystem" className="text-sm font-medium hover:text-primary transition-colors">
                Ecosystem
              </a>
              <a href="#demo" className="text-sm font-medium hover:text-primary transition-colors">
                Demo
              </a>
              <a href="/enhanced-editor" className="text-sm font-medium hover:text-primary transition-colors">
                Enhanced Editor
              </a>
              <a href="/interactive-demo" className="text-sm font-medium hover:text-primary transition-colors">
                Interactive Demo
              </a>
            </nav>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <a href="https://github.com/sage-designs/vibe-kraft" target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" />
                </a>
              </Button>
              <Button size="sm" asChild>
                <a href="/editor">
                  Get Started
                </a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8">
              <Badge variant="secondary" className="mb-4">
                <Sparkles className="mr-1 h-3 w-3" />
                AI-Powered Interactive Designer
              </Badge>
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl md:text-7xl">
              Create Stunning{' '}
              <span className="vibe-kraft-text-gradient">Interactive</span>{' '}
              Experiences
            </h1>
            <p className="mb-8 text-lg text-muted-foreground sm:text-xl">
              Build games, interactive components, and multimedia applications with AI assistance. 
              Powered by the complete PixiJS ecosystem for professional-grade results.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" className="text-lg" asChild>
                <a href="/enhanced-editor">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Enhanced Editor
                </a>
              </Button>
              <Button variant="outline" size="lg" className="text-lg" asChild>
                <a href="/editor">
                  <Play className="mr-2 h-5 w-5" />
                  Basic Editor
                </a>
              </Button>
              <Button variant="outline" size="lg" className="text-lg" asChild>
                <a href="/interactive-demo">
                  <Code className="mr-2 h-5 w-5" />
                  Interactive Demo
                </a>
              </Button>
            </div>
          </div>
        </div>
        
        {/* Background gradient */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-vibe-kraft-50 via-background to-pixi-50 opacity-50" />
      </section>

      {/* Stats Section */}
      <section className="py-12 border-y bg-muted/50">
        <div className="container">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-2">
                  <stat.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Powerful Features for Modern Development
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Everything you need to create professional interactive experiences with AI assistance.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Card key={index} className="relative overflow-hidden">
                <CardHeader>
                  <div className="flex items-center space-x-3">
                    <feature.icon className={`h-8 w-8 ${feature.color}`} />
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Ecosystem Section */}
      <section id="ecosystem" className="py-20 bg-muted/50">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Complete PixiJS Ecosystem
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Built on top of the most comprehensive PixiJS library collection for maximum capabilities.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ecosystemLibraries.map((library, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{library.name}</CardTitle>
                    <Badge variant={library.status === 'stable' ? 'default' : 'secondary'}>
                      {library.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">{library.version}</div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{library.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Section */}
      <section id="demo" className="py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              See It In Action
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Experience the power of vibe-kraft with this interactive demo showcasing the PixiJS ecosystem.
            </p>
          </div>
          <div className="mx-auto max-w-4xl">
            <Tabs defaultValue="demo" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="demo">Interactive Demo</TabsTrigger>
                <TabsTrigger value="features">Feature Showcase</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
              </TabsList>
              <TabsContent value="demo" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <PixiDemo />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="features" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="text-center py-12">
                      <Filter className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-semibold mb-2">Feature Showcase</h3>
                      <p className="text-muted-foreground">
                        Explore individual features and capabilities of the PixiJS ecosystem.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="performance" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="grid gap-6 md:grid-cols-3">
                      <div className="text-center">
                        <Cpu className="h-12 w-12 text-primary mx-auto mb-3" />
                        <h4 className="font-semibold">GPU Accelerated</h4>
                        <p className="text-sm text-muted-foreground">
                          Hardware-accelerated rendering for smooth 60 FPS performance
                        </p>
                      </div>
                      <div className="text-center">
                        <Smartphone className="h-12 w-12 text-primary mx-auto mb-3" />
                        <h4 className="font-semibold">Mobile Optimized</h4>
                        <p className="text-sm text-muted-foreground">
                          Responsive design that works perfectly on all devices
                        </p>
                      </div>
                      <div className="text-center">
                        <Zap className="h-12 w-12 text-primary mx-auto mb-3" />
                        <h4 className="font-semibold">Lightning Fast</h4>
                        <p className="text-sm text-muted-foreground">
                          Optimized bundle size and efficient asset loading
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to Start Creating?
            </h2>
            <p className="mt-4 text-lg opacity-90">
              Join the future of interactive development with AI-powered PixiJS tools.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" variant="secondary">
                <Download className="mr-2 h-5 w-5" />
                Download Now
              </Button>
              <Button size="lg" variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary">
                <ExternalLink className="mr-2 h-5 w-5" />
                View on GitHub
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="font-semibold">vibe-kraft</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with ❤️ using Next.js 15, React 19, and the complete PixiJS ecosystem.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
