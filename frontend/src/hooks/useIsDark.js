import { useSyncExternalStore } from 'react'

// Follows the "dark" class that ThemeToggle puts on <html>.
function subscribe(onChange) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['class'] })
  return () => observer.disconnect()
}

export default function useIsDark() {
  return useSyncExternalStore(subscribe, () => document.documentElement.classList.contains('dark'))
}
