import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'vibe-kraft | AI-Powered PixiJS Interactive Designer',
  description: 'Create stunning interactive experiences with AI-powered PixiJS components, games, and multimedia applications.',
  keywords: [
    'PixiJS',
    'AI',
    'Interactive Design',
    'Game Development',
    'React',
    'TypeScript',
    'WebGL',
    'Animation',
    'Visual Effects',
    'Sound Design'
  ],
  authors: [{ name: 'vibe-kraft Team' }],
  creator: 'vibe-kraft',
  publisher: 'vibe-kraft',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://vibe-kraft.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://vibe-kraft.com',
    title: 'vibe-kraft | AI-Powered PixiJS Interactive Designer',
    description: 'Create stunning interactive experiences with AI-powered PixiJS components, games, and multimedia applications.',
    siteName: 'vibe-kraft',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'vibe-kraft - AI-Powered PixiJS Interactive Designer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'vibe-kraft | AI-Powered PixiJS Interactive Designer',
    description: 'Create stunning interactive experiences with AI-powered PixiJS components, games, and multimedia applications.',
    images: ['/og-image.png'],
    creator: '@vibekraft',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
    yandex: 'your-yandex-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0ea5e9" />
        <meta name="color-scheme" content="light dark" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        
        {/* Preload critical fonts */}
        <link
          rel="preload"
          href="/fonts/inter-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/jetbrains-mono-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* DNS prefetch for performance */}
        <link rel="dns-prefetch" href="https://api.openai.com" />
        <link rel="dns-prefetch" href="https://cdn.jsdelivr.net" />
      </head>
      <body 
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative flex min-h-screen flex-col">
            <div className="flex-1">
              {children}
            </div>
          </div>
        </ThemeProvider>
        
        {/* Performance monitoring script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Basic performance monitoring
              if (typeof window !== 'undefined') {
                window.addEventListener('load', function() {
                  // Log performance metrics
                  const perfData = performance.getEntriesByType('navigation')[0];
                  if (perfData) {
                    console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
                  }
                  
                  // Monitor WebGL context loss
                  const canvas = document.querySelector('canvas');
                  if (canvas) {
                    canvas.addEventListener('webglcontextlost', function(e) {
                      console.warn('WebGL context lost:', e);
                      e.preventDefault();
                    });
                    
                    canvas.addEventListener('webglcontextrestored', function(e) {
                      console.log('WebGL context restored:', e);
                    });
                  }
                });
                
                // Monitor memory usage
                if (performance.memory) {
                  setInterval(() => {
                    const memory = performance.memory;
                    if (memory.usedJSHeapSize > memory.jsHeapSizeLimit * 0.9) {
                      console.warn('High memory usage detected:', {
                        used: Math.round(memory.usedJSHeapSize / 1048576) + 'MB',
                        limit: Math.round(memory.jsHeapSizeLimit / 1048576) + 'MB'
                      });
                    }
                  }, 30000); // Check every 30 seconds
                }
              }
            `,
          }}
        />
      </body>
    </html>
  )
}
