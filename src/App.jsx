import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

// Import components
import Home from './components/Home'
import PrescriptionEHR from './components/PrescriptionEHR'
import Room from './components/DepartmentRooms' 
import DoctorManagement from './components/DoctorManagement'
import PatientManagement from './components/PatientManagement'
import PharmacyManagement from './components/PharmacyManagement'
import AppointmentManagement from './components/Appointment'
import BillingManagement from './components/Billing' // Import Billing component

function App() {
  const [count, setCount] = useState(0)
  // Track active tab: 'home', 'ehr', 'rooms', 'doctors', 'patients', 'pharmacy', 'appointments', or 'billing'
  const [activeTab, setActiveTab] = useState('home')

  return (
    <>
      {/* Navigation Bar to Switch Views */}
      <nav style={{
        display: 'flex',
        gap: '1rem',
        padding: '1rem',
        backgroundColor: '#ffffff',
        borderBottom: '2px solid #ddd',
        justifyContent: 'center',
        fontFamily: 'Segoe UI, sans-serif',
        flexWrap: 'wrap'
      }}>
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'home' ? '#0284c7' : '#e2e8f0',
            color: activeTab === 'home' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          🏠 Home Dashboard
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ehr')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'ehr' ? '#16a34a' : '#e2e8f0',
            color: activeTab === 'ehr' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          🩺 EHR & Prescriptions
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('rooms')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'rooms' ? '#9333ea' : '#e2e8f0',
            color: activeTab === 'rooms' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          🏥 Departments & Rooms
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('doctors')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'doctors' ? '#0284c7' : '#e2e8f0',
            color: activeTab === 'doctors' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          👨‍⚕️ Doctor Management
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('patients')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'patients' ? '#0284c7' : '#e2e8f0',
            color: activeTab === 'patients' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          👤 Patient Directory
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pharmacy')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'pharmacy' ? '#0284c7' : '#e2e8f0',
            color: activeTab === 'pharmacy' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          💊 Pharmacy Inventory
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('appointments')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'appointments' ? '#0284c7' : '#e2e8f0',
            color: activeTab === 'appointments' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          📅 Patient Appointments
        </button>

        {/* Navigation Tab for Billing & Invoices */}
        <button
          type="button"
          onClick={() => setActiveTab('billing')}
          style={{
            padding: '0.6rem 1.2rem',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: activeTab === 'billing' ? '#0284c7' : '#e2e8f0',
            color: activeTab === 'billing' ? '#ffffff' : '#334155',
            fontWeight: '700',
            fontSize: '0.95rem',
            cursor: 'pointer'
          }}
        >
          💳 Billing & Invoices
        </button>
      </nav>

      {/* Conditionally Display Active Dashboard */}
      <section id="main-module" style={{ padding: '1rem', borderBottom: '2px solid #ddd' }}>
        {activeTab === 'home' && <Home />}
        {activeTab === 'ehr' && <PrescriptionEHR />}
        {activeTab === 'rooms' && <Room />}
        {activeTab === 'doctors' && <DoctorManagement />}
        {activeTab === 'patients' && <PatientManagement />}
        {activeTab === 'pharmacy' && <PharmacyManagement />}
        {activeTab === 'appointments' && <AppointmentManagement />}
        {activeTab === 'billing' && <BillingManagement />}
      </section>

      {/* Default Template Sections Below */}
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank" rel="noreferrer">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank" rel="noreferrer">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank" rel="noreferrer">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank" rel="noreferrer">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank" rel="noreferrer">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank" rel="noreferrer">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App