import { useCallback, useEffect, useState } from 'react'
import Icon from '../components/ui/Icon'
import { useAuth } from '../context/AuthContext'
import { usersApi } from '../services/api'
import { useTranslation } from '../i18n'

function formatLastLogin(dateStr, locale) {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  return date.toLocaleString(locale === 'sq' ? 'sq-AL' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function UserStatusBadge({ status }) {
  const { t } = useTranslation()
  const isActive = status === 'active'

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded font-label-sm text-label-sm border ${
        isActive
          ? 'bg-on-primary-fixed-variant/10 text-on-primary-fixed-variant border-on-primary-fixed-variant/20'
          : 'bg-surface-container-high text-on-surface-variant border-outline-variant'
      }`}
    >
      {isActive ? t('settings.statusActive') : t('settings.statusInactive')}
    </span>
  )
}

function RoleBadge({ role }) {
  const { t } = useTranslation()
  const isAdmin = role === 'admin'

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded font-label-sm text-label-sm border ${
        isAdmin
          ? 'bg-primary-container/30 text-primary border-primary/20'
          : 'bg-secondary-container/30 text-on-secondary-container border-outline-variant'
      }`}
    >
      {isAdmin ? t('settings.roleAdmin') : t('settings.roleManager')}
    </span>
  )
}

function AccessDenied() {
  const { t } = useTranslation()

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="max-w-lg mx-auto text-center mt-20 animate-fade-in-up">
        <div className="w-16 h-16 rounded-full bg-error-container/30 text-error flex items-center justify-center mx-auto mb-4">
          <Icon name="lock" className="text-[32px]" />
        </div>
        <h2 className="font-headline-md text-headline-md text-on-surface mb-2">{t('settings.accessDeniedTitle')}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">{t('settings.accessDeniedDescription')}</p>
      </div>
    </main>
  )
}

function getErrorMessage(code, t) {
  const key = `auth.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

const emptyForm = {
  name: '',
  surname: '',
  email: '',
  password: '',
  role: 'manager',
  status: 'active',
}

function UserFormModal({ mode, initial, onClose, onSaved }) {
  const { t } = useTranslation()
  const isCreate = mode === 'create'
  const [form, setForm] = useState(initial || emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    const payload = {
      name: form.name.trim(),
      surname: form.surname.trim(),
      email: form.email.trim(),
      role: form.role,
      status: form.status,
    }
    if (form.password) {
      payload.password = form.password
    }

    try {
      if (isCreate) {
        if (!form.password) {
          setError(t('auth.errors.validation_error'))
          setSubmitting(false)
          return
        }
        await usersApi.create(payload)
      } else {
        await usersApi.update(initial.id, payload)
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-margin bg-scrim/40">
      <div className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg animate-fade-in-up">
        <div className="p-gutter border-b border-outline-variant flex justify-between items-center">
          <h3 className="font-headline-sm text-headline-sm text-on-surface">
            {isCreate ? t('settings.createUserTitle') : t('settings.editUserTitle')}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container-low">
            <Icon name="close" className="text-[24px]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-error-container/20 border border-error/20 text-error font-body-md text-body-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label>
              <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('profile.name')}</span>
              <input
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                required
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </label>
            <label>
              <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('profile.surname')}</span>
              <input
                type="text"
                value={form.surname}
                onChange={handleChange('surname')}
                required
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </label>
          </div>

          <label>
            <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('profile.email')}</span>
            <input
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              required
              className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </label>

          <label>
            <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">
              {isCreate ? t('auth.password') : t('profile.newPassword')}
            </span>
            <input
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              required={isCreate}
              placeholder={isCreate ? '' : t('profile.passwordHint')}
              className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label>
              <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('settings.colRole')}</span>
              <select
                value={form.role}
                onChange={handleChange('role')}
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="admin">{t('settings.roleAdmin')}</option>
                <option value="manager">{t('settings.roleManager')}</option>
              </select>
            </label>
            <label>
              <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('settings.colStatus')}</span>
              <select
                value={form.status}
                onChange={handleChange('status')}
                className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="active">{t('settings.statusActive')}</option>
                <option value="inactive">{t('settings.statusInactive')}</option>
              </select>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-outline-variant font-label-md text-label-md text-on-surface-variant hover:bg-surface-container-low"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 disabled:opacity-50"
            >
              {submitting ? t('profile.saving') : t('common.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const { t, language } = useTranslation()
  const { isAdmin } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { users: list } = await usersApi.list()
      setUsers(list)
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    if (isAdmin) {
      loadUsers()
    }
  }, [isAdmin, loadUsers])

  if (!isAdmin) {
    return <AccessDenied />
  }

  const openEdit = (user) => {
    setModal({
      mode: 'edit',
      initial: {
        id: user.id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        role: user.role,
        status: user.status,
        password: '',
      },
    })
  }

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6 animate-fade-in-up flex flex-wrap justify-between items-start gap-4">
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface">{t('settings.title')}</h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">{t('settings.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => setModal({ mode: 'create' })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors"
        >
          <Icon name="person_add" className="text-[20px]" />
          {t('settings.addUser')}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-error-container/20 border border-error/20 text-error font-body-md text-body-md">
          {error}
        </div>
      )}

      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden animate-fade-in-up stagger-2">
        <div className="p-gutter border-b border-outline-variant flex justify-between items-center">
          <h3 className="font-headline-sm text-headline-sm">{t('settings.usersTitle')}</h3>
          <span className="font-label-sm text-label-sm text-on-surface-variant">
            {t('settings.usersCount', { count: users.length })}
          </span>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          {loading ? (
            <div className="p-gutter font-body-md text-body-md text-on-surface-variant">{t('settings.loadingUsers')}</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="px-gutter py-3 font-label-md text-label-md text-on-surface-variant">{t('settings.colName')}</th>
                  <th className="px-gutter py-3 font-label-md text-label-md text-on-surface-variant">{t('settings.colSurname')}</th>
                  <th className="px-gutter py-3 font-label-md text-label-md text-on-surface-variant">{t('settings.colEmail')}</th>
                  <th className="px-gutter py-3 font-label-md text-label-md text-on-surface-variant">{t('settings.colRole')}</th>
                  <th className="px-gutter py-3 font-label-md text-label-md text-on-surface-variant">{t('settings.colStatus')}</th>
                  <th className="px-gutter py-3 font-label-md text-label-md text-on-surface-variant">{t('settings.colLastLogin')}</th>
                  <th className="px-gutter py-3 font-label-md text-label-md text-on-surface-variant">{t('settings.colActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((user, index) => (
                  <tr
                    key={user.id}
                    className="hover:bg-surface-container-low transition-colors animate-fade-in-up"
                    style={{ animationDelay: `${120 + index * 50}ms` }}
                  >
                    <td className="px-gutter py-3 font-label-md text-label-md text-on-surface">{user.name}</td>
                    <td className="px-gutter py-3 font-label-md text-label-md text-on-surface">{user.surname}</td>
                    <td className="px-gutter py-3 font-body-md text-body-md text-on-surface-variant">{user.email}</td>
                    <td className="px-gutter py-3">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-gutter py-3">
                      <UserStatusBadge status={user.status} />
                    </td>
                    <td className="px-gutter py-3 font-label-sm text-label-sm text-on-surface-variant">
                      {formatLastLogin(user.lastLogin, language)}
                    </td>
                    <td className="px-gutter py-3">
                      <button
                        type="button"
                        onClick={() => openEdit(user)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-primary hover:bg-primary-container/20 font-label-sm text-label-sm transition-colors"
                      >
                        <Icon name="edit" className="text-[18px]" />
                        {t('settings.editUser')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <UserFormModal
          mode={modal.mode}
          initial={modal.initial}
          onClose={() => setModal(null)}
          onSaved={loadUsers}
        />
      )}
    </main>
  )
}
