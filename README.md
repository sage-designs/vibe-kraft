# vibe-kraft

**AI-Powered PixiJS Interactive Designer System**

Create stunning interactive experiences, games, and multimedia applications with AI assistance. Built on the complete PixiJS ecosystem with Next.js 15, React 19, and TypeScript.

## 🚀 Features

- **AI-Powered Generation** - Generate interactive components and games using natural language
- **Complete PixiJS Ecosystem** - React PixiJS, Sound, Layout, UI, Filters, and Spine integration
- **Modern Stack** - Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Professional Tools** - Visual effects, audio processing, skeletal animation, and responsive layouts
- **Performance Optimized** - GPU-accelerated rendering with 60 FPS performance
- **Developer Experience** - Hot reload, TypeScript support, comprehensive documentation

## 🛠️ Tech Stack

### Core Framework
- **Next.js 15** - React framework with App Router
- **React 19** - Latest React with concurrent features
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful and accessible UI components

### PixiJS Ecosystem
- **PixiJS v8** - 2D WebGL/WebGPU rendering engine
- **@pixi/react** - Declarative React components for PixiJS
- **@pixi/sound** - Professional audio system with WebAudio filters
- **@pixi/layout** - CSS Flexbox-style layout system
- **@pixi/ui** - Complete interactive UI component library
- **pixi-filters** - 40+ GPU-accelerated visual effects
- **@esotericsoftware/spine-pixi-v8** - Professional skeletal animation

### Development Tools
- **ESLint** - Code linting and quality
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Jest** - Testing framework
- **Storybook** - Component development

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm 8+ or yarn 1.22+

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/sage-designs/vibe-kraft.git
   cd vibe-kraft
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
vibe-kraft/
├── docs/                    # Comprehensive PixiJS ecosystem documentation
│   ├── react-pixijs/       # React PixiJS documentation
│   ├── pixijs-sound/       # Sound library documentation
│   ├── pixijs-layout/      # Layout system documentation
│   ├── pixijs-ui/          # UI components documentation
│   ├── pixijs-filters/     # Visual effects documentation
│   ├── spine-pixijs/       # Skeletal animation documentation
│   ├── research-summary.md # Key findings and recommendations
│   ├── integration-guide.md # Cross-library integration patterns
│   └── api-quick-reference.md # Essential APIs reference
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── globals.css     # Global styles with shadcn/ui
│   │   ├── layout.tsx      # Root layout component
│   │   └── page.tsx        # Home page
│   ├── components/         # React components
│   │   ├── ui/             # shadcn/ui components
│   │   └── pixi/           # PixiJS-specific components
│   ├── lib/                # Utility libraries
│   │   ├── utils.ts        # General utilities
│   │   └── pixi-setup.ts   # PixiJS ecosystem setup
│   ├── types/              # TypeScript type definitions
│   │   └── pixi.ts         # PixiJS-related types
│   ├── hooks/              # Custom React hooks
│   ├── stores/             # State management
│   └── utils/              # Utility functions
├── public/                 # Static assets
│   └── assets/             # PixiJS assets (images, audio, spine)
├── package.json            # Dependencies and scripts
├── next.config.js          # Next.js configuration
├── tailwind.config.ts      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
└── components.json         # shadcn/ui configuration
```

## 🎮 Usage Examples

### Basic PixiJS Component

```tsx
import { Application, Container, Graphics } from '@pixi/react'

export function BasicExample() {
  return (
    <Application width={800} height={600} backgroundColor={0x1099bb}>
      <Container>
        <Graphics
          draw={(graphics) => {
            graphics.clear()
            graphics.setFillStyle({ color: 'red' })
            graphics.rect(100, 100, 200, 150)
            graphics.fill()
          }}
        />
      </Container>
    </Application>
  )
}
```

### Interactive UI Components

```tsx
import { Button, Slider } from '@pixi/ui'
import { ComponentFactory } from '@/lib/pixi-setup'

export function InteractiveExample() {
  const button = ComponentFactory.createButton(
    'Click Me!',
    { width: 120, height: 40 },
    () => console.log('Button clicked!')
  )

  const slider = ComponentFactory.createSlider(
    0, 100, 50, 200, 20,
    (value) => console.log('Slider value:', value)
  )

  return (
    <Application width={800} height={600}>
      <Container>
        {/* Add button and slider to stage */}
      </Container>
    </Application>
  )
}
```

### Visual Effects

```tsx
import { BloomFilter, GlowFilter } from 'pixi-filters'
import { FilterManager } from '@/lib/pixi-setup'

export function EffectsExample() {
  const filterManager = FilterManager.getInstance()

  const bloom = filterManager.createFilter('bloom', {
    blur: 2,
    strength: 1.5,
    threshold: 0.5
  })

  const glow = filterManager.createFilter('glow', {
    distance: 15,
    outerStrength: 2,
    color: 0x00ff99
  })

  return (
    <Application width={800} height={600}>
      <Container filters={[bloom, glow]}>
        {/* Your content here */}
      </Container>
    </Application>
  )
}
```

## 🎵 Audio Integration

```tsx
import { sound, Sound } from '@pixi/sound'
import { initializeSound } from '@/lib/pixi-setup'

// Initialize sound system
initializeSound()

// Load and play audio
sound.add('music', '/assets/audio/background.mp3')
sound.play('music', { loop: true, volume: 0.5 })

// Apply audio filters
import { ReverbFilter, EqualizerFilter } from '@pixi/sound'

const reverb = new ReverbFilter()
const eq = new EqualizerFilter()

sound.filtersAll = [reverb, eq]
```

## 🦴 Skeletal Animation

```tsx
import { Spine } from '@esotericsoftware/spine-pixi-v8'
import { AssetManager } from '@/lib/pixi-setup'

export async function SpineExample() {
  const assetManager = AssetManager.getInstance()

  // Load Spine assets
  await assetManager.loadSpineAssets(
    'character',
    '/assets/spine/character.skel',
    '/assets/spine/character.atlas'
  )

  // Create Spine character
  const character = assetManager.createSpine(
    'character-skeleton',
    'character-atlas'
  )

  // Play animation
  character.state.setAnimation(0, 'walk', true)

  return (
    <Application width={800} height={600}>
      <Container>
        {/* Add character to stage */}
      </Container>
    </Application>
  )
}
```

## 📚 Documentation

Comprehensive documentation is available in the `/docs` directory:

- **[Research Summary](docs/research-summary.md)** - Key findings and architectural recommendations
- **[Integration Guide](docs/integration-guide.md)** - Cross-library integration patterns
- **[API Quick Reference](docs/api-quick-reference.md)** - Essential APIs for rapid development
- **[React PixiJS](docs/react-pixijs/)** - Declarative React components
- **[PixiJS Sound](docs/pixijs-sound/)** - Audio system documentation
- **[PixiJS Layout](docs/pixijs-layout/)** - Layout system guide
- **[PixiJS UI](docs/pixijs-ui/)** - UI components reference
- **[PixiJS Filters](docs/pixijs-filters/)** - Visual effects documentation
- **[Spine PixiJS](docs/spine-pixijs/)** - Skeletal animation guide

## 🚀 Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run type-check   # Run TypeScript type checking

# Testing
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode

# Storybook
npm run storybook    # Start Storybook development server
npm run build-storybook # Build Storybook for production
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **PixiJS Team** - For the amazing 2D rendering engine and ecosystem
- **Esoteric Software** - For the professional Spine animation system
- **Vercel** - For Next.js and deployment platform
- **shadcn** - For the beautiful UI component system
- **Open Source Community** - For all the incredible tools and libraries

## 📞 Support

- **Documentation**: [/docs](docs/)
- **Issues**: [GitHub Issues](https://github.com/sage-designs/vibe-kraft/issues)
- **Discussions**: [GitHub Discussions](https://github.com/sage-designs/vibe-kraft/discussions)

---

**Built with ❤️ using Next.js 15, React 19, and the complete PixiJS ecosystem.**
