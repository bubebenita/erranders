import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export default function ThemeToggle({ admin = false }: { admin?: boolean }) {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('erranders-theme') === 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    localStorage.setItem('erranders-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  return (
    <button
      type="button"
      onClick={() => setIsDark((current) => !current)}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${admin ? 'border-[#DCE5F2] text-[#315E9B] hover:bg-[#EDF3FB]' : 'border-[#DFE2D9] text-[#31545A] hover:bg-[#E8EBE2]'}`}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}
