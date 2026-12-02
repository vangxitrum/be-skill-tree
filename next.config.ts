import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Keep production builds from replacing a running dev server's client manifests.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  webpack(config) {
    // Ensure .ts/.tsx are resolved before .js/.jsx so that bare extension-less
    // imports (e.g. `../data/data`) prefer the TypeScript modules over the
    // legacy data/*.js global-scope files (which call CATS.push() on an
    // undefined global and cannot work as ES modules).
    if (Array.isArray(config.resolve?.extensions)) {
      const exts: string[] = config.resolve.extensions
      // Build a new list with .ts/.tsx placed before .js/.jsx
      const priority = ['.ts', '.tsx']
      const rest = exts.filter((e: string) => !priority.includes(e))
      // Insert .ts and .tsx right before .js in the list
      const jsIdx = rest.indexOf('.js')
      const insertAt = jsIdx !== -1 ? jsIdx : 0
      rest.splice(insertAt, 0, ...priority)
      config.resolve.extensions = rest
    }
    return config
  },
}
export default nextConfig
