import { useEffect, useLayoutEffect, useState } from 'react'
import { readStorage, writeStorage } from '../../shared/services/storage'
import { type Theme, systemTheme } from '../../features/settings/Settings'

export function useThemePreferences() {
  const [deviceTheme, setDeviceTheme] = useState<Theme>(() =>
    window.matchMedia(systemTheme).matches ? 'dark' : 'light',
  )
  const [themeOverride, setThemeOverride] = useState<Theme | null>(() => {
    const saved = readStorage<Theme | null>('mao-de-vaca:theme:v1', null)
    return saved === 'light' || saved === 'dark' ? saved : null
  })
  const theme = themeOverride ?? deviceTheme
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  useEffect(() => {
    const media = window.matchMedia(systemTheme)
    const update = () => setDeviceTheme(media.matches ? 'dark' : 'light')
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const [hidden, setHidden] = useState(() => readStorage<boolean>('mao-de-vaca:hidden:v1', false))
  useEffect(() => {
    writeStorage('mao-de-vaca:theme:v1', themeOverride)
  }, [themeOverride])
  useEffect(() => {
    writeStorage('mao-de-vaca:hidden:v1', hidden)
  }, [hidden])
  return { theme, themeOverride, setThemeOverride, hidden, setHidden }
}
