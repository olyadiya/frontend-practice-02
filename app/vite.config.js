import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, mode }) => {
  const { TAILSCALE_HOST } = loadEnv(mode, process.cwd(), 'TAILSCALE_')
  return {
    plugins: [react()],
    base: command === 'build' ? '/frontend-practice-02/' : '/',
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      allowedHosts: TAILSCALE_HOST ? [TAILSCALE_HOST] : [],
      proxy: {
        '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      },
    },
  }
})
