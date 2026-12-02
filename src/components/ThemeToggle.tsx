import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const THEME_KEY = 'erranders-theme'
const THEME_EVENT = 'errandas-theme-change'

function readTheme() {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'dark'
  } catch {
    return document.documentElement.dataset.theme === 'dark'
  }
}

export default function ThemeToggle({ admin = false }: { admin?: boolean }) {
  const [isDark, setIsDark] = useState(readTheme)

  useEffect(() => {
    const syncTheme = () => setIsDark(document.documentElement.dataset.theme === 'dark')
    window.addEventListener('storage', syncTheme)
    window.addEventListener(THEME_EVENT, syncTheme)
    return () => {
      window.removeEventListener('storage', syncTheme)
      window.removeEventListener(THEME_EVENT, syncTheme)
    }
  }, [])

  const toggleTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark'
    document.documentElement.dataset.theme = nextTheme
    try {
      window.localStorage.setItem(THEME_KEY, nextTheme)
    } catch {
      // The selected theme remains active for this session if storage is unavailable.
    }
    setIsDark(nextTheme === 'dark')
    window.dispatchEvent(new Event(THEME_EVENT))
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${admin ? 'border-[#DCE5F2] text-[#315E9B] hover:bg-[#EDF3FB]' : 'border-[#DFE2D9] text-[#31545A] hover:bg-[#E8EBE2]'}`}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  )
}
