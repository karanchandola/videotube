import { useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Button } from '@/components/ui/button'
import { login } from '../store/authSlice'
import { useForm } from 'react-hook-form'
import { api, getErrorMessage, storeAccessToken, unwrap } from '@/lib/api'
import { fetchCurrentUser } from '@/lib/auth'

export function Auth({ mode }) {
  const signup = mode === 'signup'
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({ mode: 'onTouched' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const redirectTo = location.state?.from || '/'

  async function handleAuth(values) {
    setError('')
    try {
      if (signup) {
        await api.post('/auth/signup', {
          username: values.username,
          email: values.email,
          password: values.password,
        })
      }

      const loginResult = unwrap(await api.post('/auth/login', {
        email: values.email,
        password: values.password,
      }))
      storeAccessToken(loginResult?.token)

      const user = loginResult?.user || await fetchCurrentUser()
      if (!user) throw new Error('Sign-in succeeded, but the authenticated user could not be loaded.')

      dispatch(login(user))
      navigate(redirectTo, { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError, signup ? 'Could not create your account.' : 'Could not sign you in.'))
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-decoration"><span className="auth-orbit orbit-one" /><span className="auth-orbit orbit-two" /><span className="auth-ball">VT</span></div>
      <div className="auth-card">
        <Link className="back-link" to="/"><ArrowLeft size={15} /> Back to VideoTube</Link>
        <div className="auth-card-heading">
          <span className="auth-icon"><Sparkles size={20} /></span>
          <p className="eyebrow">{signup ? 'YOUR SEAT IS WAITING' : 'WELCOME BACK'}</p>
          <h1>{signup ? 'Join the game.' : 'Good to have you back.'}</h1>
          <p>{signup ? 'Make every over yours. Create your KrikBuzzLive account.' : 'Sign in to pick your over, chat, and climb the leaderboard.'}</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit(handleAuth)}>
          {
            signup &&
            <label className="form-field"><span>username</span>
              <input
                autoComplete="name"
                {...register('username', { required: true, minLength: 2 })}
                placeholder="From what do you want to be called?" />
            </label>
          }
          <label className="form-field"><span>{signup ? 'Email address' : 'Email'}</span>
            <input
              type="email"
              autoComplete="email"
              {...register('email', signup ? {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              } : { required: 'Email is required' })}
              placeholder="you@example.com" />
          </label>
          <label className="form-field"><span>Password</span>
            <span className="password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete={signup ? 'new-password' : 'current-password'}
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters',
                  },
                })}
                placeholder="At least 8 characters"
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((value) => !value)}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          {error && <div className="notice notice-error" role="alert">{error}</div>}

          <Button
            className="auth-submit"
            disabled={isSubmitting}
            type="submit">
            {isSubmitting ? 'One moment…' : signup ? 'Create account' : 'Sign in'} {!isSubmitting && <ArrowRight size={16} />}
          </Button>
        </form>
        <p className="auth-switch">{signup ? 'Already in the huddle?' : 'New to KrikBuzzLive?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Sign in' : 'Create an account'}</Link></p>
        <div className="auth-secure-note"><ShieldCheck size={14} /> Your match picks stay yours.</div>
      </div>
    </div>
  )
}
