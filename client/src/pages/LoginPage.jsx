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

function BrandLogo({ className }) {
  return <img src="/favicon.svg" alt="" className={className} />
}

function LoginLoader({ message }) {
  return (
    <div className="login-page min-h-screen login-split-panel flex flex-col items-center justify-center p-margin gap-5">
      <div className="relative z-10">
        <span className="login-loader-ring" aria-hidden="true" />
        <div className="w-20 h-20 flex items-center justify-center">
          <BrandLogo className="w-full h-full object-contain" />
        </div>
        <div
          className="absolute -inset-1 rounded-full border-2 border-[#c9a227] border-t-transparent animate-spin"
          aria-hidden="true"
        />
      </div>
      <p className="text-sm text-white/90 relative z-10">{message}</p>
    </div>
  )
}

function LoginInput({ icon, type, value, onChange, placeholder, disabled, autoComplete }) {
  return (
    <div className="relative">
      <Icon
        name={icon}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#515f74] text-[22px] pointer-events-none"
      />
      <input
        type={type}
        value={value}
        onChange={onChange}
        required
        disabled={disabled}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="login-input w-full pl-12 pr-4 py-3 rounded-xl border text-[15px] text-[#121c2c] placeholder:text-[#74777f] focus:outline-none disabled:opacity-60"
      />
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
    <div className="login-page min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="login-split-art relative flex items-center justify-center px-8 py-12 lg:py-0 min-h-[260px] lg:min-h-screen order-2 lg:order-1">
        <img
          src="/login-illustration.svg"
          alt=""
          className="relative z-10 w-full max-w-[400px] h-auto object-contain drop-shadow-lg"
        />
      </div>

      <div className="login-split-panel relative flex items-center justify-center px-6 py-10 sm:px-10 lg:px-14 min-h-[min(100vh,640px)] lg:min-h-screen order-1 lg:order-2">
        <svg
          className="login-decor-arcs pointer-events-none absolute bottom-0 right-0"
          width="220"
          height="220"
          viewBox="0 0 220 220"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="200" cy="200" r="80" stroke="currentColor" strokeWidth="2" />
          <circle cx="200" cy="200" r="120" stroke="currentColor" strokeWidth="2" />
          <circle cx="200" cy="200" r="160" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
        </svg>

        <div className="login-card w-full max-w-[400px] relative z-10">
          {submitting && (
            <div
              className="absolute inset-0 rounded-[20px] bg-white/92 flex flex-col items-center justify-center gap-3 z-20"
              aria-live="polite"
              aria-busy="true"
            >
              <div className="w-10 h-10 border-2 border-[#8b6914] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-[#002045]">{t('auth.signingIn')}</p>
            </div>
          )}

          <div className="flex justify-center mb-5">
            <BrandLogo className="w-24 h-24 object-contain" />
          </div>

          <h1 className="login-card-title text-[26px] font-bold text-center leading-tight">
            {t('auth.brandName')}
          </h1>
          <p className="login-card-subtitle text-[15px] text-center mt-1 mb-8">{t('auth.loginHeading')}</p>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-error-container/30 border border-error/30 text-error text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <LoginInput
              icon="mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              disabled={submitting}
              autoComplete="email"
            />
            <LoginInput
              icon="lock"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.passwordPlaceholder')}
              disabled={submitting}
              autoComplete="current-password"
            />
            <button type="submit" disabled={submitting} className="login-submit">
              {submitting && (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0 mr-2" />
              )}
              {submitting ? t('auth.signingIn') : t('auth.signIn')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
