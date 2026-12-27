import { useState, useEffect } from 'react'

// Key stored in localStorage so the banner stays hidden after install
const STORAGE_KEY = 'as777_pwa_installed'

function isRunningAsStandalone() {
  // Covers: Android Chrome TWA/standalone, iOS Safari "Add to Home Screen",
  // desktop PWA window, and Samsung Internet standalone mode
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.startsWith('android-app://')
  )
}

export default function useInstallPrompt() {
  const [prompt, setPrompt] = useState(null)

  // If already installed (standalone) OR previously installed in this session,
  // start as hidden immediately — no flash
  const [installed, setInstalled] = useState(
    () => isRunningAsStandalone() || localStorage.getItem(STORAGE_KEY) === '1'
  )

  useEffect(() => {
    // Re-check on mount in case user reopened from home screen
    if (isRunningAsStandalone()) {
      setInstalled(true)
      localStorage.setItem(STORAGE_KEY, '1')
      return
    }

    const handlePrompt = (e) => {
      e.preventDefault()
      setPrompt(e)
    }

    const handleInstalled = () => {
      setInstalled(true)
      setPrompt(null)
      localStorage.setItem(STORAGE_KEY, '1')
    }

    // Also listen to display-mode change — covers the moment Chrome switches
    // the tab into standalone after install without a full page reload
    const mql = window.matchMedia('(display-mode: standalone)')
    const handleMql = (e) => {
      if (e.matches) handleInstalled()
    }

    window.addEventListener('beforeinstallprompt', handlePrompt)
    window.addEventListener('appinstalled', handleInstalled)
    mql.addEventListener('change', handleMql)

    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt)
      window.removeEventListener('appinstalled', handleInstalled)
      mql.removeEventListener('change', handleMql)
    }
  }, [])

  const triggerInstall = async () => {
    if (!prompt) return
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') {
      setInstalled(true)
      localStorage.setItem(STORAGE_KEY, '1')
    }
    setPrompt(null)
  }

  return { prompt, installed, triggerInstall }
}
