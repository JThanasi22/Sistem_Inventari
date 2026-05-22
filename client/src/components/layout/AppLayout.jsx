import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

const customHeaderPaths = ['/import-export']

function hasCustomHeader(pathname) {
  if (customHeaderPaths.includes(pathname)) return true
  return /^\/inventory\/.+\/edit$/.test(pathname)
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const showTopBar = !hasCustomHeader(pathname)

  return (
    <div className="bg-background text-on-surface min-h-screen">
      <Sidebar />
      {showTopBar && <TopBar />}
      <Outlet />
    </div>
  )
}
