// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from "@tailwindcss/vite";

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [
//     react(), 
//     tailwindcss()
//   ],
// })


import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Core React
          react: ['react', 'react-dom', 'react-router-dom'],

          // State management
          redux: ['@reduxjs/toolkit', 'react-redux'],

          // Editors (heavy)
          ckeditor: ['@ckeditor/ckeditor5-build-classic', '@ckeditor/ckeditor5-react'],
          monaco: ['@monaco-editor/react'],
          suneditor: ['suneditor', 'suneditor-react'],

          // UI + Animations
          framer: ['framer-motion'],
          icons: ['react-icons'],
          swiper: ['swiper'],
          toast: ['react-toastify', 'sweetalert2'],

          // Math
          math: ['katex', 'react-katex'],

          // Utilities
          utils: [
            'date-fns',
            'uuid',
            'html-react-parser',
            'html-to-text',
            'html2canvas'
          ],

          // Tailwind plugins
          tailwind: ['tw-elements']
        }
      }
    }
  }
})

