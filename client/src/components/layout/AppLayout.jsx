import { Outlet } from 'react-router-dom'
import PageTransition from '../ui/PageTransition'
import Sidebar from './Sidebar'

export default function AppLayout() {
  return (
    <div className="bg-background text-on-surface min-h-screen">
      <Sidebar />
      <div className="app-main">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </div>
    </div>
  )
}
