import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function appMetadataPlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '')
  const isAdminBuild = env.VITE_APP_MODE === 'admin'

  return {
    name: 'errandas-app-metadata',
    transformIndexHtml(html) {
      if (!isAdminBuild) {
        return html.replace('<title>erranders</title>', '<title>Errandas</title>')
      }

      return html
        .replace(
          '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />',
          [
            '<link rel="icon" type="image/png" href="/admin-shield.png" />',
            '<link rel="apple-touch-icon" sizes="180x180" href="/admin-shield.png" />',
            '<link rel="manifest" href="/admin.webmanifest" />',
            '<meta name="theme-color" content="#102A56" />',
            '<meta name="apple-mobile-web-app-capable" content="yes" />',
            '<meta name="apple-mobile-web-app-title" content="Errandas Admin" />',
          ].join('\n    '),
        )
        .replace('<title>erranders</title>', '<title>Errandas Admin</title>')
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), appMetadataPlugin(mode)],
}))
