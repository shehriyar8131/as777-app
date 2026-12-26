import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

export default function PageLoader() {
  const { pathname } = useLocation()
  const [loading, setLoading] = useState(false)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    // start loader on route change
    setLoading(true)
    setWidth(0)

    // quickly animate to 90%
    const t1 = setTimeout(() => setWidth(90), 50)
    // complete to 100% then hide
    const t2 = setTimeout(() => setWidth(100), 400)
    const t3 = setTimeout(() => setLoading(false), 600)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [pathname])

  if (!loading) return null

  return (
    <div className="page-loader-bar" style={{ width: `${width}%` }} aria-hidden="true" />
  )
}
