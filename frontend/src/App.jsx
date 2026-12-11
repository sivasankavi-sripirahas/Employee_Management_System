
import { useState } from 'react'
import './App.css'
import Dashboard from './components/Dashboard'

function App() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return Boolean(
      localStorage.getItem('employeeToken') ||
      sessionStorage.getItem('employeeToken')
    )
  })

  const handleLogin = async (e) => {
    e.preventDefault()

    if (!email.trim() || !password.trim()) {
      setMessage('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)
      setMessage('')

      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.')
      }

      if (data.user.role !== 'admin') {
        throw new Error('Access denied. Admin only.')
      }

      localStorage.removeItem('employeeToken')
      localStorage.removeItem('employeeUser')
      sessionStorage.removeItem('employeeToken')
      sessionStorage.removeItem('employeeUser')

      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('employeeToken', data.token)
      storage.setItem('employeeUser', JSON.stringify(data.user))

      setIsLoggedIn(true)

    } catch (error) {
      setMessage(error.message || 'Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  if (isLoggedIn) {
    return <Dashboard />
  }

  return (
    <div className="login-container">

      <div className="login-left">

        <div className="brand"></div>

        <div className="welcome-content">

          <div className="welcome-tag">
            EMPLOYEE MANAGEMENT SYSTEM
          </div>

          <h1>
            Manage your team.
            <br />
            <span>Empower your people.</span>
          </h1>

          <p>
            A smarter way to manage employees, organize your workforce
            and keep your organization moving forward.
          </p>

          <div className="feature-list">
            <div>✓ &nbsp; Simple employee management</div>
            <div>✓ &nbsp; Organized team information</div>
            <div>✓ &nbsp; Secure account access</div>
          </div>

        </div>

      </div>

      <div className="login-right">

        <div className="login-card">

          <div className="mobile-brand">
            <div className="brand-icon">E</div>
            <span>Employee Management</span>
          </div>

          <div className="login-heading">
            <h2>Welcome back!</h2>
            <p>Please enter your details to sign in.</p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>
            </div>

            <div className="form-options">

              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            {message && (
              <p className="login-message" role="status">
                {message}
              </p>
            )}

          </form>

        </div>

      </div>

    </div>
  )
}

export default App
