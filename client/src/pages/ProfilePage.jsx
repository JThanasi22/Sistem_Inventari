import { useEffect, useState } from 'react'
import Icon from '../components/ui/Icon'
import { useAuth } from '../context/AuthContext'
import { usersApi } from '../services/api'
import { useTranslation } from '../i18n'

function getErrorMessage(code, t) {
  const key = `auth.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

export default function ProfilePage() {
  const { t } = useTranslation()
  const { user, refreshUser } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '',
    surname: user?.surname || '',
    email: user?.email || '',
    password: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        surname: user.surname || '',
        email: user.email || '',
        password: '',
      })
    }
  }, [user])

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    setSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)
    setSubmitting(true)

    const payload = {
      name: form.name.trim(),
      surname: form.surname.trim(),
      email: form.email.trim(),
    }
    if (form.password) {
      payload.password = form.password
    }

    try {
      await usersApi.updateMe(payload)
      await refreshUser()
      setForm((prev) => ({ ...prev, password: '' }))
      setSuccess(true)
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-background p-margin">
      <div className="mb-6 animate-fade-in-up">
        <h2 className="font-headline-md text-headline-md text-on-surface">{t('profile.title')}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-1">{t('profile.subtitle')}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-xl bg-surface-container-lowest border border-outline-variant rounded-xl p-margin animate-fade-in-up stagger-2"
      >
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-error-container/20 border border-error/20 text-error font-body-md text-body-md">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-lg bg-on-primary-fixed-variant/10 border border-on-primary-fixed-variant/20 text-on-primary-fixed-variant font-body-md text-body-md flex items-center gap-2">
            <Icon name="check_circle" className="text-[20px]" />
            {t('profile.saveSuccess')}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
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

        <label className="block mb-4">
          <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('profile.email')}</span>
          <input
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            required
            className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <label className="block mb-6">
          <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('profile.newPassword')}</span>
          <input
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            autoComplete="new-password"
            placeholder={t('profile.passwordHint')}
            className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {submitting ? t('profile.saving') : t('common.save')}
        </button>
      </form>
    </main>
  )
}
