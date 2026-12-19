import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const RETIRED_OR_TYPO_GOOGLE_CLIENT_IDS = new Set([
  '540959878402-4c2pda5555glmat0aj11f1lc43ueedk.apps.googleusercontent.com',
  '540959878402-dm79psv3n2jtungji4cvm4s8j9eoes3o.apps.googleusercontent.com',
  '540959878402-4c2pda5555glmat0ajj11filc43ueedk.apps.googleusercontent.com',
])

function resolvePublicGoogleClientId(...candidates) {
  for (const raw of candidates) {
    const cleaned = String(raw || '').trim().replace(/^["']+|["']+$/g, '').trim()
    if (
      cleaned &&
      !cleaned.includes('your_google_client_id') &&
      !cleaned.includes('replace-with-new-google') &&
      !RETIRED_OR_TYPO_GOOGLE_CLIENT_IDS.has(cleaned) &&
      cleaned.endsWith('.apps.googleusercontent.com')
    ) {
      return cleaned
    }
  }
  return ''
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '')
  const publicGoogleClientId = resolvePublicGoogleClientId(
    env.VITE_GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_ID,
    process.env.VITE_GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_ID
  )

  return {
    plugins: [react()],
    define: publicGoogleClientId
      ? {
          'import.meta.env.VITE_GOOGLE_CLIENT_ID': JSON.stringify(publicGoogleClientId),
        }
      : {},
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      commonjsOptions: {
        include: [/node_modules/, /api[\\/]_data[\\/]/],
      },
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/react-router-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/motion/')) {
              return 'vendor-motion';
            }
          }
        }
      }
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:3000',
          changeOrigin: true,
          secure: false,
          configure: (proxy) => {
            proxy.on('error', (err, _req, res) => {
              console.warn('[Vite Proxy Warning] Could not connect to backend on port 3000:', err.message);
              if (!res.headersSent) {
                res.writeHead(503, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Backend server is connecting or offline on port 3000. Please start the backend server.' }));
              }
            });
          }
        },
      },
    },
  }
})
