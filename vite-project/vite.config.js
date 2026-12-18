import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const westerosBannerPlugin = () => ({
  name: 'westeros-banner',
  configureServer(server) {
    server.httpServer?.once('listening', () => {
      const address = server.httpServer?.address()
      const port = typeof address === 'object' && address ? address.port : 5173
      const base = server.config.base || '/'
      setTimeout(() => {
        console.log('')
        console.log('╔══════════════════════════════════╗')
        console.log('║       THE REALM OF WESTEROS      ║')
        console.log('╚══════════════════════════════════╝')
        console.log('')
        console.log('The ravens are ready.')
        console.log('')
        console.log('Local:')
        console.log(`http://localhost:${port}${base}`)
        console.log('')
        console.log('The Seven Kingdoms await.')
        console.log('')
      }, 150)
    })
  },
})

// Generates dist/404.html from dist/index.html and dist/.nojekyll so GitHub Pages
// serves the React SPA on deep routes (e.g. /GOT/houses/stark) while preserving
// the custom in-app NotFound page for genuinely unknown routes.
const githubPagesSpaFallbackPlugin = () => {
  let outDir = 'dist'
  return {
    name: 'github-pages-spa-fallback',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const indexFile = path.join(outDir, 'index.html')
      const fallbackFile = path.join(outDir, '404.html')
      const nojekyllFile = path.join(outDir, '.nojekyll')
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, fallbackFile)
      }
      if (fs.existsSync(outDir)) {
        fs.writeFileSync(nojekyllFile, '')
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), westerosBannerPlugin(), githubPagesSpaFallbackPlugin()],
  base: '/GOT/',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router)/ },
            { name: 'vendor-gsap', test: /node_modules[\\/]gsap/ },
            { name: 'vendor-three', test: /node_modules[\\/]three/ },
          ],
        },
      },
    },
  },
})
