import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Shield } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const validate = () => {
    const e = {}
    if (!email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email'
    if (!password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      await signIn(email, password)
      toast.success('Signed in successfully')
      // Navigation handled by App.jsx based on role
    } catch (err) {
      toast.error(err.message || 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="bg-card rounded-[1.5rem] p-8" style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}>
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Shield size={32} className="text-primary" />
            </div>
            <h1 className="font-heading font-extrabold text-2xl text-text-primary">Village Home Care</h1>
            <p className="text-sm text-text-secondary mt-1">Children's Care Management</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-section text-text-primary placeholder:text-text-muted text-sm font-body border-b-2 border-transparent focus:border-primary transition-colors"
              />
              {errors.email && <p className="text-danger text-xs mt-1 ml-2">{errors.email}</p>}
            </div>
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl bg-section text-text-primary placeholder:text-text-muted text-sm font-body border-b-2 border-transparent focus:border-primary transition-colors"
              />
              {errors.password && <p className="text-danger text-xs mt-1 ml-2">{errors.password}</p>}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl text-white font-heading font-bold text-sm mt-2 transition-opacity disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #ffa500, #e09000)' }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center mt-5">
            <button className="text-primary text-sm font-semibold hover:underline">
              Forgot password?
            </button>
          </p>
        </div>
        <p className="text-center text-xs text-text-muted mt-6">Village Home Care v1.0</p>
      </div>
    </div>
  )
}
