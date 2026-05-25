import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function devShutdownPlugin() {
  return {
    name: 'dev-shutdown',
    configureServer(server) {
      server.middlewares.use('/__dev/shutdown', (req, res, next) => {
        if (req.method !== 'POST') {
          next()
          return
        }
        res.statusCode = 200
        res.end('ok')
        setTimeout(() => {
          server.close()
          process.exit(0)
        }, 100)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), devShutdownPlugin()],
})
