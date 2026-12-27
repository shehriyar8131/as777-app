import { useState, useEffect } from 'react'

const STORAGE_KEY = 'as777_pwa_installed'

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.startsWith('android-app://')
  )
}

export default function useInstallPrompt() {
  const [prompt, setPrompt]       = useState(null)
  const [installed, setInstalled] = useState(
    // Hide banner immediately if currently running as PWA
    // OR if localStorage says it was installed (and beforeinstallprompt
    // has not fired yet this session — meaning it's still installed)
    () => isStandalone() || localStorage.getItem(STORAGE_KEY) === '1'
  )

  useEffect(() => {
    // Already running as standalone — nothing to do
    if (isStandalone()) return

    const handlePrompt = (e) => {
      // Browser fires this only when app is NOT installed.
      // If user had installed before and then uninstalled, this fires again.
      e.preventDefault()
      // Clear the installed flag — app is not installed anymore
      localStorage.removeItem(STORAGE_KEY)
      setInstalled(false)
      setPrompt(e)
    }

    const handleInstalled = () => {
      // Fired right after user accepts the install prompt
      localStorage.setItem(STORAGE_KEY, '1')
      setInstalled(true)
      setPrompt(null)
    }

    // display-mode changes to standalone the moment Chrome opens the PWA window
    const mql = window.matchMedia('(display-mode: standalone)')
    const handleMql = (e) => {
      if (e.matches) {
        localStorage.setItem(STORAGE_KEY, '1')
        setInstalled(true)
        setPrompt(null)
      }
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
      localStorage.setItem(STORAGE_KEY, '1')
      setInstalled(true)
    }
    setPrompt(null)
  }

  return { prompt, installed, triggerInstall }
}
