import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { PATIENT_STATUSES, statusToClass, statusLabel } from '../constants/statuses'

const EMPTY_FORM = {
  firstname: '',
  lastname: '',
  username: '',
  email: '',
  password: '',
  status: 'HOSPITALIZE',
}

const getAuthHeaders = () => {
  const token =
    localStorage.getItem('accessToken') ||
    sessionStorage.getItem('accessToken') ||
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token')

  return token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {}
}

const getErrorMessage = (err, fallback) => {
  const data = err?.response?.data
  if (!data) return fallback
  if (typeof data === 'string') return data
  if (data.message) return data.message
  if (data.error) return data.error
  return fallback
}

function PatientWindow() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [editingPatient, setEditingPatient] = useState(null)
  const [actionMessage, setActionMessage] = useState('')
  const formRef = useRef(null)

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setEditingPatient(null)
  }

  const fetchPatients = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/v1/patients', getAuthHeaders())
      setPatients(Array.isArray(response.data) ? response.data : [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load patient data from the backend.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [])

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setActionMessage('')

    try {
      if (editingId) {
        // Backend update only applies status
        await axios.put(
          `/api/v1/patients/${editingId}`,
          { status: form.status },
          getAuthHeaders(),
        )
        setActionMessage('Patient status updated successfully.')
      } else {
        if (!form.firstname.trim() || !form.lastname.trim() || !form.username.trim() || !form.email.trim() || !form.password) {
          setActionMessage('Please fill in all patient account fields (name, username, email, password) and status.')
          return
        }

        // Backend create registers a new User with role PATIENT and links a Patient
        await axios.post(
          '/api/v1/patients',
          {
            user: {
              firstname: form.firstname.trim(),
              lastname: form.lastname.trim(),
              username: form.username.trim(),
              email: form.email.trim(),
              password: form.password,
            },
            status: form.status,
          },
          getAuthHeaders(),
        )
        setActionMessage('Patient created successfully.')
      }

      resetForm()
      await fetchPatients()
    } catch (err) {
      setActionMessage(
        getErrorMessage(err, editingId ? 'Unable to update patient status.' : 'Unable to create patient.'),
      )
    }
  }

  const handleEdit = (patient) => {
    setEditingId(patient.id)
    setEditingPatient(patient)
    setForm({
      ...EMPTY_FORM,
      status: patient.status || 'HOSPITALIZE',
    })
    setActionMessage('')
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient record? Their login user account will remain in the system.')) {
      return
    }

    try {
      await axios.delete(`/api/v1/patients/${id}`, getAuthHeaders())
      setActionMessage('Patient deleted successfully.')
      if (editingId === id) {
        resetForm()
      }
      await fetchPatients()
    } catch (err) {
      setActionMessage(getErrorMessage(err, 'Unable to delete patient.'))
    }
  }

  const handleAddPatient = () => {
    resetForm()
    setActionMessage('')
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const patientDisplayName = (patient) => {
    const first = patient?.user?.firstname || ''
    const last = patient?.user?.lastname || ''
    const name = `${first} ${last}`.trim()
    return name || '—'
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Patient Window</h3>
          <p>Register patients, track admissions, and update discharge status.</p>
        </div>
        <button type="button" className="secondary-button" onClick={handleAddPatient}>
          Add Patient
        </button>
      </div>

      <form className="crud-form" onSubmit={handleSubmit} ref={formRef}>
        <h4>{editingId ? `Update patient #${editingId}` : 'Register new patient'}</h4>

        {editingId ? (
          <p className="form-note">
            Updating status for {patientDisplayName(editingPatient)}
            {editingPatient?.user?.username ? ` (@${editingPatient.user.username})` : ''}.
            Account details cannot be changed here.
          </p>
        ) : (
          <>
            <input
              placeholder="First name"
              value={form.firstname}
              onChange={handleChange('firstname')}
              required
              autoComplete="off"
            />
            <input
              placeholder="Last name"
              value={form.lastname}
              onChange={handleChange('lastname')}
              required
              autoComplete="off"
            />
            <input
              placeholder="Username"
              value={form.username}
              onChange={handleChange('username')}
              required
              autoComplete="off"
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange('email')}
              required
              autoComplete="off"
            />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange('password')}
              required
              autoComplete="new-password"
            />
          </>
        )}

        <select value={form.status} onChange={handleChange('status')} required>
          {PATIENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>

        <button type="submit" className="secondary-button">
          {editingId ? 'Update Status' : 'Create Patient'}
        </button>
        {editingId ? (
          <button type="button" className="secondary-button" onClick={resetForm}>
            Cancel
          </button>
        ) : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading patients...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && patients.length === 0 && (
        <p className="table-state">No patients registered yet. Use the form above to add one.</p>
      )}

      {!loading && !error && patients.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>User ID</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.id}</td>
                  <td>{patientDisplayName(patient)}</td>
                  <td>{patient.user?.username || '—'}</td>
                  <td>{patient.user?.email || '—'}</td>
                  <td>{patient.user?.id ?? '—'}</td>
                  <td>
                    {patient.status ? (
                      <span className={`status-badge ${statusToClass(patient.status)}`}>
                        {statusLabel(patient.status)}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(patient)}>
                        Edit
                      </button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(patient.id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default PatientWindow
