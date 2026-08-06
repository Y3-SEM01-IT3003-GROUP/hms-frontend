import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { DOCTOR_STATUSES, statusToClass, statusLabel } from '../constants/statuses'

const EMPTY_FORM = {
  firstname: '',
  lastname: '',
  username: '',
  email: '',
  password: '',
  licenseNumber: '',
  specialization: '',
  workingHours: '',
  consultationFee: '',
  status: 'ACTIVE',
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

function DoctorWindow({ onNavigate }) {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [actionMessage, setActionMessage] = useState('')
  const formRef = useRef(null)

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setEditingDoctor(null)
  }

  const fetchDoctors = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/v1/doctors', getAuthHeaders())
      setDoctors(Array.isArray(response.data) ? response.data : [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load doctor data from the backend.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setActionMessage('')

    try {
      if (editingId) {
        // Backend update applies specialization, status, working hours, and consultation fee only
        const payload = {
          specialization: form.specialization.trim(),
          status: form.status,
        }

        if (form.workingHours.trim()) {
          payload.workingHours = form.workingHours.trim()
        }
        if (form.consultationFee !== '' && form.consultationFee != null) {
          payload.consultationFee = Number(form.consultationFee)
        }

        await axios.put(`/api/v1/doctors/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Doctor updated successfully.')
      } else {
        if (
          !form.firstname.trim() ||
          !form.lastname.trim() ||
          !form.username.trim() ||
          !form.email.trim() ||
          !form.password ||
          !form.licenseNumber.trim() ||
          !form.specialization.trim()
        ) {
          setActionMessage('Please fill in name, username, email, password, license number, and specialization.')
          return
        }

        // Backend create registers a new User with role DOCTOR
        const payload = {
          user: {
            firstname: form.firstname.trim(),
            lastname: form.lastname.trim(),
            username: form.username.trim(),
            email: form.email.trim(),
            password: form.password,
          },
          licenseNumber: form.licenseNumber.trim(),
          specialization: form.specialization.trim(),
          status: form.status,
        }

        if (form.workingHours.trim()) {
          payload.workingHours = form.workingHours.trim()
        }
        if (form.consultationFee !== '' && form.consultationFee != null) {
          payload.consultationFee = Number(form.consultationFee)
        }

        await axios.post('/api/v1/doctors', payload, getAuthHeaders())
        setActionMessage('Doctor created successfully.')
      }

      resetForm()
      await fetchDoctors()
    } catch (err) {
      setActionMessage(
        getErrorMessage(err, editingId ? 'Unable to update doctor.' : 'Unable to create doctor.'),
      )
    }
  }

  const handleEdit = (doctor) => {
    setEditingId(doctor.id)
    setEditingDoctor(doctor)
    setForm({
      ...EMPTY_FORM,
      licenseNumber: doctor.licenseNumber || '',
      specialization: doctor.specialization || '',
      workingHours: doctor.workingHours || '',
      consultationFee: doctor.consultationFee != null ? String(doctor.consultationFee) : '',
      status: doctor.status || 'ACTIVE',
    })
    setActionMessage('')
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this doctor? They will be marked as terminated.')) {
      return
    }

    try {
      await axios.delete(`/api/v1/doctors/${id}`, getAuthHeaders())
      setActionMessage('Doctor deactivated successfully.')
      if (editingId === id) {
        resetForm()
      }
      await fetchDoctors()
    } catch (err) {
      setActionMessage(getErrorMessage(err, 'Unable to deactivate doctor.'))
    }
  }

  const handleAddDoctor = () => {
    resetForm()
    setActionMessage('')
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const doctorDisplayName = (doctor) => {
    const first = doctor?.user?.firstname || ''
    const last = doctor?.user?.lastname || ''
    const name = `${first} ${last}`.trim()
    return name || '—'
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Doctor Window</h3>
          <p>Register doctors, manage specialties, and review status.</p>
        </div>
        <button type="button" className="secondary-button" onClick={handleAddDoctor}>
          Add Doctor
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => onNavigate && onNavigate('prescriptions')}
        >
          Prescriptions
        </button>
      </div>

      <form className="crud-form" onSubmit={handleSubmit} ref={formRef}>
        <h4>{editingId ? `Update doctor #${editingId}` : 'Register new doctor'}</h4>

        {editingId ? (
          <p className="form-note">
            Updating {doctorDisplayName(editingDoctor)}
            {editingDoctor?.user?.username ? ` (@${editingDoctor.user.username})` : ''}.
            Name and license cannot be changed here.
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
            <input
              placeholder="License number"
              value={form.licenseNumber}
              onChange={handleChange('licenseNumber')}
              required
            />
          </>
        )}

        <input
          placeholder="Specialization"
          value={form.specialization}
          onChange={handleChange('specialization')}
          required
        />
        <input
          placeholder="Working hours (optional)"
          value={form.workingHours}
          onChange={handleChange('workingHours')}
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Consultation fee (optional)"
          value={form.consultationFee}
          onChange={handleChange('consultationFee')}
        />
        <select value={form.status} onChange={handleChange('status')} required>
          {DOCTOR_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>

        <button type="submit" className="secondary-button">
          {editingId ? 'Update Doctor' : 'Create Doctor'}
        </button>
        {editingId ? (
          <button type="button" className="secondary-button" onClick={resetForm}>
            Cancel
          </button>
        ) : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading doctors...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && doctors.length === 0 && (
        <p className="table-state">No doctors registered yet. Use the form above to add one.</p>
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Doctor ID</th>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Specialty</th>
                <th>License</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr key={doctor.id}>
                  {/* Appointments expect the linked user id, not the doctor profile id */}
                  <td>{doctor.user?.id ?? '—'}</td>
                  <td>{doctorDisplayName(doctor)}</td>
                  <td>{doctor.user?.username || '—'}</td>
                  <td>{doctor.user?.email || '—'}</td>
                  <td>{doctor.specialization || '—'}</td>
                  <td>{doctor.licenseNumber || '—'}</td>
                  <td>{doctor.consultationFee != null ? doctor.consultationFee : '—'}</td>
                  <td>
                    {doctor.status ? (
                      <span className={`status-badge ${statusToClass(doctor.status)}`}>
                        {statusLabel(doctor.status)}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(doctor)}>
                        Edit
                      </button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(doctor.id)}>
                        Deactivate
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

export default DoctorWindow
