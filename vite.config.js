import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const fnv1aHex = (str, seed) => {
  let h = seed >>> 0
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

const clientIdFingerprint = (value) =>
  fnv1aHex(value, 0x811c9dc5) + fnv1aHex(value, 0x9e3779b9)

// Irreversible fingerprints of retired/deleted/typo OAuth Client IDs (no raw Client IDs in source)
const RETIRED_GOOGLE_CLIENT_ID_FINGERPRINTS = new Set([
  '0c066aced9b31e7a',
  '3ec9e17971a3549d',
  '2dcb0bb6af99789a',
])

function resolvePublicGoogleClientId(...candidates) {
  const envRetired = new Set(
    String(process.env.RETIRED_GOOGLE_CLIENT_IDS || '')
      .split(',')
      .map((v) => v.trim().replace(/^["']+|["']+$/g, '').trim())
      .filter(Boolean)
  )
  for (const raw of candidates) {
    const cleaned = String(raw || '').trim().replace(/^["']+|["']+$/g, '').trim()
    if (
      cleaned &&
      !cleaned.includes('your_google_client_id') &&
      !cleaned.includes('your_google_oauth') &&
      !cleaned.includes('replace-with-new-google') &&
      !cleaned.includes('<') &&
      !cleaned.includes('>') &&
      !RETIRED_GOOGLE_CLIENT_ID_FINGERPRINTS.has(clientIdFingerprint(cleaned)) &&
      !envRetired.has(cleaned) &&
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
