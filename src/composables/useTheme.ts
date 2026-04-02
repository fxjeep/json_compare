import { ref, onMounted } from 'vue'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'json-compare-theme'

export function useTheme() {
  const theme = ref<Theme>('light')

  function setTheme(newTheme: Theme) {
    theme.value = newTheme
    document.documentElement.setAttribute('data-theme', newTheme)
    localStorage.setItem(STORAGE_KEY, newTheme)
  }

  function toggleTheme() {
    setTheme(theme.value === 'light' ? 'dark' : 'light')
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initial = saved || (prefersDark ? 'dark' : 'light')
    setTheme(initial)
  }

  onMounted(() => {
    initTheme()
  })

  return { theme, setTheme, toggleTheme }
}
