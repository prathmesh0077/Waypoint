import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backend = process.env.WAYPOINT_API_ORIGIN ?? 'http://127.0.0.1:8080'
const proxy = Object.fromEntries(
  ['/api', '/media', '/actuator/health'].map((path) => [path, backend]),
)

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/\/node_modules\/(?:@material\/web|@lit\/|lit(?:-html|-element)?\/)/.test(id)) {
            return 'material'
          }
        },
      },
    },
  },
  define: { __WAYPOINT_SUPPORT_CONTACT__: JSON.stringify(process.env.SUPPORT_CONTACT ?? '') },
  server: { host: 'localhost', port: 5173, strictPort: true, proxy },
})
