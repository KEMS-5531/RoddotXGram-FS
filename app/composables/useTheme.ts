export type PaletteId = 'ardoise' | 'ocean' | 'foret' | 'prune'
export type ThemeMode = 'light' | 'dark'

export interface Palette {
  id: PaletteId
  name: string
  colors: [string, string, string]
}

export const PALETTES: Palette[] = [
  { id: 'ardoise', name: 'Encre', colors: ['#BF3B2B', '#24408E', '#D99A2B'] },
  { id: 'ocean', name: 'Cobalt', colors: ['#1F4BB8', '#B24A3A', '#D99A2B'] },
  { id: 'foret', name: 'Sauge', colors: ['#3F6B4A', '#A8552F', '#C9A227'] },
  { id: 'prune', name: 'Prune', colors: ['#7A3B5E', '#2F5D6E', '#C98A2E'] }
]

const STORAGE_KEY = 'roddo-theme'

export function useTheme() {
  const palette = useState<PaletteId>('theme:palette', () => 'ardoise')
  const mode = useState<ThemeMode>('theme:mode', () => 'light')
  const initialized = useState<boolean>('theme:initialized', () => false)

  const themeName = computed(() => `roddo-${palette.value}-${mode.value}`)

  function apply() {
    if (!import.meta.client) return
    document.documentElement.setAttribute('data-theme', themeName.value)
    document.documentElement.style.colorScheme = mode.value
  }

  function persist() {
    if (!import.meta.client) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ palette: palette.value, mode: mode.value }))
    } catch {
      // localStorage indisponible : le thème reste appliqué pour la session
    }
  }

  function init() {
    if (!import.meta.client || initialized.value) return
    initialized.value = true
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as
        | { palette?: string; mode?: string }
        | null
      if (saved?.palette && PALETTES.some((p) => p.id === saved.palette)) {
        palette.value = saved.palette as PaletteId
      }
      if (saved?.mode === 'light' || saved?.mode === 'dark') {
        mode.value = saved.mode
      } else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
        mode.value = 'dark'
      }
    } catch {
      // valeurs par défaut
    }
    apply()
    watch(
      [palette, mode],
      () => {
        apply()
        persist()
      },
      { flush: 'sync' }
    )
  }

  function toggleMode() {
    mode.value = mode.value === 'light' ? 'dark' : 'light'
  }

  function setMode(next: ThemeMode) {
    if (next === 'light' || next === 'dark') mode.value = next
  }

  function setPalette(next: PaletteId) {
    if (PALETTES.some((p) => p.id === next)) palette.value = next
  }

  return { palette, mode, themeName, PALETTES, init, toggleMode, setMode, setPalette }
}
