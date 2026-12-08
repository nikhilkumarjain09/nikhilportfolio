import path from "path"
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Serves POST /api/contact during `npm run dev`, using the same handler as the Netlify Function. */
function devContactApi(env: Record<string, string>): Plugin {
  return {
    name: 'dev-contact-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/contact', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        let raw = ''
        req.on('data', (chunk) => {
          raw += chunk
          if (raw.length > 20_000) req.destroy()
        })
        req.on('end', async () => {
          const { sendContact } = await import('./server/sendContact.mjs')
          let body: Record<string, unknown> = {}
          try {
            body = JSON.parse(raw || '{}')
          } catch {
            /* handled by validation */
          }
          const result = await sendContact(body, env)
          res.statusCode = result.status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result.body))
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix loads non-VITE_ vars too (server-side only, never exposed to the client bundle)
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), devContactApi(env)],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          advancedChunks: {
            groups: [
              { name: 'three', test: /node_modules[\\/](three|@react-three)/ },
              { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)/ },
            ],
          },
        },
      },
    },
  }
})
