import { Moon, Sun } from 'lucide-react'
import useIsDark from '../hooks/useIsDark'
import { secondary } from './ui/styles'

// Dark is the default. The saved choice is applied before the app draws.
function apply(dark) {
  document.documentElement.classList.toggle('dark', dark)
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    // Not important if it cannot be saved.
  }
}

function startsDark() {
  try {
    return localStorage.getItem('theme') !== 'light'
  } catch {
    return true
  }
}

document.documentElement.classList.toggle('dark', startsDark())

export default function ThemeToggle() {
  const dark = useIsDark()

  return (
    <button
      type="button"
      onClick={() => apply(!dark)}
      className={secondary}
      aria-label={dark ? 'Light mode' : 'Dark mode'}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
