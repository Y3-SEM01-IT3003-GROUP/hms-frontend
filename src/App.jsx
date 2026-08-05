import { useState } from 'react'
import axios from 'axios'
import './App.css'
import PatientWindow from './components/PatientWindow'
import DoctorWindow from './components/DoctorWindow'
import PrescriptionWindow from './components/PrescriptionWindow'
import PharmacistWindow from './components/PharmacistWindow'
import MedicineWindow from './components/MedicineWindow'
import AppointmentsWindow from './components/AppointmentsWindow'
import DepartmentRoomsWindow from './components/DepartmentRoomsWindow'
import BillingWindow from './components/BillingWindow'

  const sections = [
    { key: 'patients', label: 'Patients', icon: '🧑‍⚕️' },
    { key: 'doctors', label: 'Doctors', icon: '🩺' },
    { key: 'prescriptions', label: 'Prescriptions', icon: '📝' },
    { key: 'pharmacists', label: 'Pharmacists', icon: '💊' },
    { key: 'medicine', label: 'Medicine Inventory', icon: '💉' },
    { key: 'appointments', label: 'Appointments', icon: '📅' },
    { key: 'rooms', label: 'Rooms in Departments', icon: '🛏️' },
    { key: 'billing', label: 'Billing & Invoice', icon: '💳' },
  ]

function App() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    remember: false,
  })
  const [status, setStatus] = useState(
    'Enter your credentials to access the hospital portal.',
  )
  const [statusTone, setStatusTone] = useState('neutral')
  const [isLoading, setIsLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeView, setActiveView] = useState('patients')

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.username || !formData.password) {
      setStatusTone('error')
      setStatus('Please enter both your username and password.')
      return
    }

    try {
      setIsLoading(true)
      setStatusTone('neutral')
      setStatus('Signing you in...')

      const response = await axios.post('/api/v1/auth/authenticate', {
        username: formData.username,
        password: formData.password,
      })

      const accessToken = response.data.accessToken ?? response.data.access_token
      const refreshToken = response.data.refreshToken ?? response.data.refresh_token
      const storage = formData.remember ? localStorage : sessionStorage

      storage.setItem('accessToken', accessToken)
      storage.setItem('access_token', accessToken)
      storage.setItem('refreshToken', refreshToken)
      storage.setItem('refresh_token', refreshToken)

      setIsAuthenticated(true)
      setStatusTone('success')
      setStatus(`Welcome back, ${formData.username}! You are signed in.`)
    } catch (error) {
      setStatusTone('error')
      setStatus(
        error.response?.data?.message ||
          'Unable to sign in. Please check your credentials and try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  const renderView = () => {
    if (activeView === 'doctors') {
      return <DoctorWindow onNavigate={setActiveView} />
    }

    if (activeView === 'prescriptions') {
      return <PrescriptionWindow />
    }

    if (activeView === 'pharmacists') {
      return <PharmacistWindow />
    }

    if (activeView === 'appointments') {
      return <AppointmentsWindow />
    }

    if (activeView === 'rooms') {
      return <DepartmentRoomsWindow />
    }

    if (activeView === 'billing') {
      return <BillingWindow />
    }

    if (activeView === 'medicine') {
      return <MedicineWindow />
    }

    return <PatientWindow />
  }

  if (!isAuthenticated) {
    return (
      <div className="auth-shell">
        <section className="auth-card">
          <div className="brand-panel">
            <div className="brand-icon">+</div>
            <p className="brand-eyebrow">Healthcare Portal</p>
            <h1>Hospital Service System</h1>
            <p>
              Secure access for doctors, nurses, and administrative staff.
            </p>
            <ul>
              <li>Real-time patient updates</li>
              <li>Appointment coordination</li>
              <li>Protected medical records</li>
            </ul>
          </div>

          <div className="form-panel">
            <div className="form-header">
              <p className="form-label">Sign in</p>
              <h2>Welcome back</h2>
              <p>Access your dashboard with your hospital credentials.</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <label className="field">
                <span>Username</span>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="doctor"
                />
              </label>

              <label className="field">
                <span>Password</span>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
              </label>

              <div className="form-row">
                <label className="checkbox">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={formData.remember}
                    onChange={handleChange}
                  />
                  <span>Keep me signed in</span>
                </label>
                <a href="#">Forgot password?</a>
              </div>

              <button type="submit" disabled={isLoading}>
                {isLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <p className={`status-message ${statusTone}`}>{status}</p>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">HMS</div>
          <p className="sidebar-title">Hospital System</p>
        </div>

        <nav className="sidebar-nav">
          {sections.map((section) => (
            <button
              key={section.key}
              className={`nav-item ${activeView === section.key ? 'active' : ''}`}
              onClick={() => setActiveView(section.key)}
            >
              <span>{section.icon}</span>
              {section.label}
            </button>
          ))}
        </nav>

        <button
          className="logout-button"
          onClick={() => {
            setIsAuthenticated(false)
            setStatus('You have been signed out.')
            setStatusTone('neutral')
          }}
        >
          Sign out
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Operations Center</p>
            <h2>{sections.find((section) => section.key === activeView)?.label} Window</h2>
          </div>
          <div className="header-badge">Live</div>
        </header>

        {renderView()}
      </main>
    </div>
  )
}

export default App
