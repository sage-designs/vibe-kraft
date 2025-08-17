/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Enable React 19 features
    reactCompiler: true,
    // Enable server components optimizations
    serverComponentsExternalPackages: ['pixi.js', '@pixi/react', '@pixi/sound', '@pixi/layout', '@pixi/ui', 'pixi-filters', '@esotericsoftware/spine-pixi-v8'],
  },
  
  // Webpack configuration for PixiJS ecosystem
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Handle PixiJS and related libraries
    config.resolve.alias = {
      ...config.resolve.alias,
      // Ensure proper resolution of PixiJS modules
      'pixi.js': require.resolve('pixi.js'),
    }

    // Add fallbacks for Node.js modules in browser
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    }

    // Handle WebGL and WebGPU contexts
    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      type: 'asset/source',
    })

    // Handle audio files for PixiJS Sound
    config.module.rules.push({
      test: /\.(mp3|wav|ogg|m4a|aac)$/,
      type: 'asset/resource',
      generator: {
        filename: 'static/audio/[name].[hash][ext]',
      },
    })

    // Handle Spine assets
    config.module.rules.push({
      test: /\.(skel|atlas)$/,
      type: 'asset/resource',
      generator: {
        filename: 'static/spine/[name].[hash][ext]',
      },
    })

    // Optimize for PixiJS bundle size
    if (!isServer) {
      config.optimization.splitChunks = {
        ...config.optimization.splitChunks,
        cacheGroups: {
          ...config.optimization.splitChunks.cacheGroups,
          pixi: {
            test: /[\\/]node_modules[\\/](pixi\.js|@pixi|pixi-filters|@esotericsoftware)[\\/]/,
            name: 'pixi',
            chunks: 'all',
            priority: 10,
          },
        },
      }
    }

    return config
  },

  // Image optimization configuration
  images: {
    domains: ['localhost'],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Headers for proper MIME types
  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*.skel',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/octet-stream',
          },
        ],
      },
      {
        source: '/:path*.atlas',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/octet-stream',
          },
        ],
      },
    ]
  },

  // Enable static exports if needed
  output: 'standalone',
  
  // Disable x-powered-by header
  poweredByHeader: false,
  
  // Enable compression
  compress: true,
  
  // TypeScript configuration
  typescript: {
    // Type checking is handled by separate script
    ignoreBuildErrors: false,
  },
  
  // ESLint configuration
  eslint: {
    // ESLint is handled by separate script
    ignoreDuringBuilds: false,
  },
}

module.exports = nextConfig
