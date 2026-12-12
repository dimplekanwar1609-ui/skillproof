import { useCallback, useEffect, useState } from 'react'

function readRoute() {
  const raw = window.location.hash.replace(/^#/, '')
  const path = raw.startsWith('/') ? raw : `/${raw}`
  const segments = path.split('/').filter(Boolean)
  return { path, segments }
}

export function useRouter() {
  const [route, setRoute] = useState(readRoute)

  useEffect(() => {
    const handleChange = () => {
      setRoute(readRoute())
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
    window.addEventListener('hashchange', handleChange)
    return () => window.removeEventListener('hashchange', handleChange)
  }, [])

  const navigate = useCallback((to) => {
    const next = to.startsWith('/') ? to : `/${to}`
    if (window.location.hash === `#${next}`) {
      setRoute(readRoute())
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      return
    }
    window.location.hash = next
  }, [])

  return { ...route, navigate }
}
