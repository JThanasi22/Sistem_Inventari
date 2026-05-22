import { NavLink } from 'react-router-dom'
import Icon from '../ui/Icon'

const navItems = [
  { to: '/', icon: 'dashboard', label: 'Dashboard', end: true },
  { to: '/inventory', icon: 'inventory_2', label: 'Inventory' },
  { to: '/import-export', icon: 'swap_vertical_circle', label: 'Import/Export' },
  { to: '/alerts', icon: 'warning', label: 'Alerts' },
]

const footerItems = [
  { to: '/settings', icon: 'settings', label: 'Settings' },
  { to: '/support', icon: 'help', label: 'Support' },
]

function navClass({ isActive }) {
  if (isActive) {
    return 'flex items-center px-6 py-3 bg-primary-container text-on-primary-container border-l-4 border-surface-container-lowest font-label-md text-label-md transition-colors'
  }
  return 'flex items-center px-6 py-3 text-on-primary/70 hover:text-on-primary hover:bg-primary-fixed-variant/20 transition-colors font-label-md text-label-md'
}

function footerNavClass({ isActive }) {
  if (isActive) {
    return 'flex items-center px-6 py-3 text-on-primary bg-primary-fixed-variant/20 font-label-md text-label-md transition-colors'
  }
  return 'flex items-center px-6 py-3 text-on-primary/70 hover:text-on-primary hover:bg-primary-fixed-variant/20 transition-colors font-label-md text-label-md'
}

export default function Sidebar() {
  return (
    <aside className="w-[260px] h-screen fixed left-0 top-0 bg-primary border-r border-outline-variant flex flex-col justify-between py-6 z-50">
      <div>
        <div className="px-6 mb-8">
          <h1 className="font-headline-lg text-headline-lg font-bold text-on-primary">MetalFlow Pro</h1>
          <p className="font-label-sm text-label-sm text-on-primary/60">Industrial Inventory</p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
              <Icon name={item.icon} className="mr-3" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-6 mt-10">
          <button
            type="button"
            className="w-full bg-on-primary text-primary font-label-md text-label-md py-2 px-4 rounded-lg hover:bg-surface-container-low transition-all flex items-center justify-center gap-2"
          >
            <Icon name="upload_file" />
            Quick Export
          </button>
        </div>
      </div>
      <div className="space-y-1">
        {footerItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={footerNavClass}>
            <Icon name={item.icon} className="mr-3" />
            {item.label}
          </NavLink>
        ))}
        <div className="px-6 mt-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden">
            <Icon name="person" className="text-on-secondary-container text-[20px]" />
          </div>
          <div>
            <p className="font-label-md text-label-md text-on-primary">Admin</p>
            <p className="font-label-sm text-label-sm text-on-primary/60">Manager</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
