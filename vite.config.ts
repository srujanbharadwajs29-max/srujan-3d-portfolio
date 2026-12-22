import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Using relative base './' so the built portfolio runs cleanly
// both locally and when hosted on GitHub Pages under any repository path.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/gsap')) return 'motion'
          if (id.includes('node_modules/jspdf')) return 'pdf'
        },
      },
    },
  },
})
