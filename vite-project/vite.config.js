import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const westerosBannerPlugin = () => ({
  name: 'westeros-banner',
  configureServer(server) {
    server.httpServer?.once('listening', () => {
      const address = server.httpServer?.address()
      const port = typeof address === 'object' && address ? address.port : 5173
      setTimeout(() => {
        console.log('')
        console.log('╔══════════════════════════════════╗')
        console.log('║       THE REALM OF WESTEROS      ║')
        console.log('╚══════════════════════════════════╝')
        console.log('')
        console.log('The ravens are ready.')
        console.log('')
        console.log('Local:')
        console.log(`http://localhost:${port}`)
        console.log('')
        console.log('The Seven Kingdoms await.')
        console.log('')
      }, 150)
    })
  },
})

export default defineConfig({
  plugins: [react(), westerosBannerPlugin()],
  base: '/GOT/',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router)/ },
            { name: 'vendor-gsap', test: /node_modules[\\/]gsap/ },
          ],
        },
      },
    },
  },
})
