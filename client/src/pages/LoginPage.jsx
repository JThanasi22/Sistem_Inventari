import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import Icon from '../components/ui/Icon'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

function getErrorMessage(code, t) {
  const key = `auth.errors.${code}`
  const translated = t(key)
  return translated === key ? t('auth.errors.request_failed') : translated
}

function LoginLoader({ message }) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-margin gap-5 animate-fade-in">
      <div className="relative">
        <span className="login-loader-ring" aria-hidden="true" />
        <div className="w-16 h-16 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
          <Icon name="inventory_2" className="text-[32px]" />
        </div>
        <div
          className="absolute -inset-1 rounded-full border-2 border-primary border-t-transparent animate-spin"
          aria-hidden="true"
        />
      </div>
      <p className="font-label-md text-label-md text-on-surface-variant">{message}</p>
    </div>
  )
}

export default function LoginPage() {
  const { t } = useTranslation()
  const { user, loading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return <LoginLoader message={t('auth.checkingSession')} />
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setError(getErrorMessage(err.code, t))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-margin">
      <div className="w-full max-w-md animate-fade-in-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center mx-auto mb-4">
            <Icon name="inventory_2" className="text-[32px]" />
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">{t('sidebar.brandTitle')}</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">{t('auth.loginSubtitle')}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest border border-outline-variant rounded-xl p-margin shadow-sm relative"
        >
          {submitting && (
            <div
              className="absolute inset-0 rounded-xl bg-surface-container-lowest/80 flex flex-col items-center justify-center gap-3 z-10 animate-fade-in"
              aria-live="polite"
              aria-busy="true"
            >
              <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="font-label-md text-label-md text-on-surface">{t('auth.signingIn')}</p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-error-container/20 border border-error/20 text-error font-body-md text-body-md">
              {error}
            </div>
          )}

          <label className="block mb-4">
            <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('auth.email')}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              disabled={submitting}
              className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary disabled:opacity-60"
            />
          </label>

          <label className="block mb-6">
            <span className="font-label-md text-label-md text-on-surface-variant mb-1 block">{t('auth.password')}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              disabled={submitting}
              className="w-full px-3 py-2.5 rounded-lg border border-outline-variant bg-surface-container-low font-body-md text-body-md text-on-surface focus:outline-none focus:border-primary disabled:opacity-60"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting && (
              <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin shrink-0" />
            )}
            {submitting ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>
      </div>
    </div>
  )
}
