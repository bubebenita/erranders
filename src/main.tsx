import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'

const isAdminBuild = import.meta.env.VITE_APP_MODE === 'admin'

if (isAdminBuild) {
  document.title = 'Errandas Admin'

  const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (favicon) favicon.href = '/admin-shield.png'

  const manifest = document.createElement('link')
  manifest.rel = 'manifest'
  manifest.href = '/admin.webmanifest'
  document.head.appendChild(manifest)

  const appleIcon = document.createElement('link')
  appleIcon.rel = 'apple-touch-icon'
  appleIcon.href = '/admin-shield.png'
  appleIcon.sizes = '180x180'
  document.head.appendChild(appleIcon)

  const themeColor = document.createElement('meta')
  themeColor.name = 'theme-color'
  themeColor.content = '#102A56'
  document.head.appendChild(themeColor)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
