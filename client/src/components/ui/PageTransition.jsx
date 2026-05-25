import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

export default function PageTransition({ children }) {
  const { pathname } = useLocation()
  const [phase, setPhase] = useState('enter')

  useEffect(() => {
    setPhase('loading')
    const timer = window.setTimeout(() => setPhase('enter'), 80)
    return () => window.clearTimeout(timer)
  }, [pathname])

  if (phase === 'loading') {
    return (
      <div className="page-transition-loading" aria-hidden="true">
        {children}
      </div>
    )
  }

  return (
    <div key={pathname} className="page-transition-enter">
      {children}
    </div>
  )
}
