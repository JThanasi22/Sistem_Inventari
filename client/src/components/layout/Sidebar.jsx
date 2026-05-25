import { useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTranslation } from '../../i18n'
import Icon from '../ui/Icon'
import SystemShutdownModal from './SystemShutdownModal'

const PROFILE_CLICKS_REQUIRED = 4
const PROFILE_CLICK_WINDOW_MS = 2000

const navItems = [
  { to: '/', icon: 'dashboard', labelKey: 'nav.dashboard', end: true },
  { to: '/inventory', icon: 'inventory_2', labelKey: 'nav.inventory' },
  { to: '/production', icon: 'precision_manufacturing', labelKey: 'nav.production' },
  { to: '/import-export', icon: 'swap_vertical_circle', labelKey: 'nav.importExport' },
  { to: '/alerts', icon: 'warning', labelKey: 'nav.alerts' },
]

const footerItems = [
  { to: '/profile', icon: 'person', labelKey: 'nav.profile' },
  { to: '/settings', icon: 'settings', labelKey: 'nav.settings', adminOnly: true },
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
  const { t, language, setLanguage } = useTranslation()
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [shutdownModalOpen, setShutdownModalOpen] = useState(false)
  const profileClickCountRef = useRef(0)
  const profileClickTimerRef = useRef(null)

  const roleLabel = isAdmin ? t('settings.roleAdmin') : t('settings.roleManager')
  const displayName = user ? `${user.name} ${user.surname}` : ''

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleProfileClick = (e) => {
    if (!isAdmin) {
      return
    }

    profileClickCountRef.current += 1
    clearTimeout(profileClickTimerRef.current)
    profileClickTimerRef.current = setTimeout(() => {
      profileClickCountRef.current = 0
    }, PROFILE_CLICK_WINDOW_MS)

    if (profileClickCountRef.current >= PROFILE_CLICKS_REQUIRED) {
      e.preventDefault()
      profileClickCountRef.current = 0
      clearTimeout(profileClickTimerRef.current)
      setShutdownModalOpen(true)
    }
  }

  return (
    <aside className="w-[260px] h-screen fixed left-0 top-0 bg-primary border-r border-outline-variant flex flex-col justify-between py-6 z-50">
      <div>
        <div className="px-6 mb-8">
          <h1 className="font-headline-lg text-headline-lg font-bold text-on-primary">{t('sidebar.brandTitle')}</h1>
          <p className="font-label-sm text-label-sm text-on-primary/60">IJ Technologies</p>
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
              <Icon name={item.icon} className="mr-3" />
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="space-y-1">
        <div className="px-6 mb-3">
          <p className="font-label-sm text-label-sm text-on-primary/60 mb-2">{t('language.switchLabel')}</p>
          <div className="flex gap-1 p-1 bg-primary-fixed-variant/20 rounded-lg">
            <button
              type="button"
              onClick={() => setLanguage('sq')}
              className={`flex-1 py-1.5 rounded font-label-md text-label-md transition-all ${language === 'sq' ? 'bg-on-primary text-primary' : 'text-on-primary/70 hover:text-on-primary'}`}
            >
              {t('language.sq')}
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`flex-1 py-1.5 rounded font-label-md text-label-md transition-all ${language === 'en' ? 'bg-on-primary text-primary' : 'text-on-primary/70 hover:text-on-primary'}`}
            >
              {t('language.en')}
            </button>
          </div>
        </div>
        {footerItems
          .filter((item) => !item.adminOnly || isAdmin)
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={footerNavClass}
              onClick={item.to === '/profile' ? handleProfileClick : undefined}
            >
              <Icon name={item.icon} className="mr-3" />
              {t(item.labelKey)}
            </NavLink>
          ))}
        <div className="px-6 mt-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden">
            <Icon name="person" className="text-on-secondary-container text-[20px]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-label-md text-label-md text-on-primary truncate">{displayName}</p>
            <p className="font-label-sm text-label-sm text-on-primary/60">{roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title={t('auth.logout')}
            className="p-1.5 rounded-lg text-on-primary/70 hover:text-on-primary hover:bg-primary-fixed-variant/20 transition-all shrink-0"
          >
            <Icon name="logout" className="text-[20px]" />
          </button>
        </div>
      </div>
      <SystemShutdownModal open={shutdownModalOpen} onClose={() => setShutdownModalOpen(false)} />
    </aside>
  )
}
