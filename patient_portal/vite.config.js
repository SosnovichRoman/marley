import fs from 'fs'
import path from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import frappeui from 'frappe-ui/vite'

// The app on the host is not inside a bench, so socket.js cannot see sites/common_site_config.json.
function benchSiteConfig() {
  return {
    name: 'bench-site-config',
    resolveId(source, importer) {
      if (!importer || !source.endsWith('common_site_config.json')) return null
      const target = path.resolve(path.dirname(importer), source)
      if (fs.existsSync(target)) return target
      return '\0common_site_config.json'
    },
    load(id) {
      if (id !== '\0common_site_config.json') return null
      return JSON.stringify({ socketio_port: 9000 })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    frappeui({
      frappeProxy: true,
      lucideIcons: true,
      jinjaBootData: true,
      buildConfig: {
        indexHtmlPath: '../healthcare/www/patient_portal.html',
        emptyOutDir: true,
        sourcemap: true,
      },
    }),
    benchSiteConfig(),
    vue(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    manifest: true,
    outDir: path.resolve(__dirname, "../healthcare/public/patient_portal/assets"),
		emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, "src/patient_portal.js"),
    },
		target: "es2015",
		sourcemap: true,
  },
  optimizeDeps: {
    include: [
      'frappe-ui > feather-icons',
      "tailwind.config.js",
      'engine.io-client',
    ],
  },
})