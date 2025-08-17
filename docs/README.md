# PixiJS Ecosystem Documentation

This directory contains comprehensive LLM-optimized documentation for the PixiJS ecosystem libraries used in the vibe-kraft project. The documentation is structured for optimal AI assistant consumption and code generation scenarios.

## Project Context

vibe-kraft is an AI-powered PixiJS interactive designer system that can automatically generate and edit games, React components, and interactive experiences. The system features code editors, image/video tools, and game engine capabilities, all integrated within an AI assistant interface/workspace. This is a Next.js 15 project using shadcn/ui components and PixiJS with React integration.

## Documentation Structure

### Core Libraries
- **[React PixiJS](./react-pixijs/)** - React integration for PixiJS applications
- **[PixiJS Sound](./pixijs-sound/)** - WebAudio API playback library with filters
- **[PixiJS Layout](./pixijs-layout/)** - Flexbox-style layout system for PixiJS
- **[PixiJS UI](./pixijs-ui/)** - UI component library for interactive elements
- **[PixiJS Filters](./pixijs-filters/)** - Visual effects and rendering enhancements
- **[Spine PixiJS](./spine-pixijs/)** - Skeletal animation system integration

### Reference Materials
- **[Research Summary](./research-summary.md)** - Key findings and capabilities overview
- **[Integration Guide](./integration-guide.md)** - Cross-library integration patterns
- **[API Quick Reference](./api-quick-reference.md)** - Essential APIs and methods

## Library Compatibility Matrix

| PixiJS Version | React PixiJS | Sound | Layout | UI | Filters | Spine |
|----------------|--------------|-------|--------|----|---------| ------|
| v8.x           | v8.x         | v6.x  | Latest | v2.x | v6.x   | v8    |
| v7.x           | v7.x         | v5.x  | Latest | v1.x | v5.x   | v7    |

## Usage Guidelines

### For AI Code Generation
- Each library documentation includes complete API signatures and parameter descriptions
- Code examples are preserved exactly as they appear in official documentation
- Common patterns and integration approaches are highlighted
- Use cases are categorized by functionality (games, React components, interactive experiences)

### For Human Reference
- Documentation is organized hierarchically by library and feature area
- Cross-references between libraries are clearly marked
- Best practices and common pitfalls are documented
- Version compatibility information is included throughout

## Key Features by Library

### React PixiJS
- Declarative React-style PixiJS development
- Component-based architecture with JSX support
- Hooks for application context, ticker, and extensions
- TypeScript support with custom component definitions

### PixiJS Sound
- WebAudio API with fallback to HTML5 Audio
- Dynamic audio filters (reverb, distortion, equalizer, etc.)
- Sound sprites and layered audio support
- Integration with PIXI.Assets system

### PixiJS Layout
- Flexbox-style layout system for PixiJS containers
- Responsive design capabilities
- CSS-like styling properties
- React integration support

### PixiJS UI
- Pre-built interactive components (buttons, sliders, inputs, etc.)
- Event handling and state management
- Customizable styling and theming
- Touch and mouse interaction support

### PixiJS Filters
- 40+ visual effects and post-processing filters
- Real-time shader-based rendering
- Customizable parameters and animations
- Performance-optimized implementations

### Spine PixiJS
- Professional skeletal animation system
- Bone-based character animation
- Skin swapping and mix-and-match systems
- Timeline-based animation control

## Installation and Setup

All libraries are available via NPM and support both ES modules and UMD builds:

```bash
# Core PixiJS (required)
npm install pixi.js

# React integration
npm install @pixi/react

# Additional libraries
npm install @pixi/sound @pixi/layout @pixi/ui pixi-filters
npm install @esotericsoftware/spine-pixi-v8
```

## Documentation Standards

- **Accuracy**: All technical information and code examples are preserved from official sources
- **Completeness**: Full API coverage for each library with detailed parameter descriptions
- **Consistency**: Uniform formatting and structure across all library documentation
- **Context**: Examples include both basic usage and advanced integration scenarios
- **Currency**: Version information and compatibility notes are maintained throughout

## Contributing

When updating this documentation:
1. Maintain the established structure and formatting
2. Preserve original code examples exactly as they appear in official docs
3. Include version compatibility information
4. Cross-reference related functionality between libraries
5. Update the integration guide when adding new patterns

## License

This documentation compiles information from official PixiJS ecosystem libraries. Each library maintains its own license:
- PixiJS: MIT License
- React PixiJS: MIT License  
- PixiJS Sound: MIT License
- PixiJS Layout: MIT License
- PixiJS UI: MIT License
- PixiJS Filters: MIT License
- Spine PixiJS: Spine Runtimes License
