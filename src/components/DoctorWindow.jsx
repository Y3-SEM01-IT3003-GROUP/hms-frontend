import { useEffect, useState } from 'react'
import axios from 'axios'
import { DOCTOR_STATUSES, statusToClass, statusLabel } from '../constants/statuses'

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

function DoctorWindow({ onNavigate }) {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ userId: '', licenseNumber: '', specialization: '', status: 'ACTIVE' })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/v1/doctors', getAuthHeaders())
      setDoctors(response.data)
    } catch (err) {
      setError('Unable to load doctor data from the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDoctors()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        user: { id: Number(form.userId) },
        licenseNumber: form.licenseNumber,
        specialization: form.specialization,
        status: form.status,
      }

      if (editingId) {
        await axios.put(`/api/v1/doctors/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Doctor updated successfully.')
      } else {
        await axios.post('/api/v1/doctors', payload, getAuthHeaders())
        setActionMessage('Doctor created successfully.')
      }

      setForm({ userId: '', licenseNumber: '', specialization: '', status: 'ACTIVE' })
      setEditingId(null)
      fetchDoctors()
    } catch (err) {
      setActionMessage('Unable to save doctor.')
    }
  }

  const handleEdit = (doctor) => {
    setEditingId(doctor.id)
    setForm({
      userId: doctor.user?.id || '',
      licenseNumber: doctor.licenseNumber || '',
      specialization: doctor.specialization || '',
      status: doctor.status || 'ACTIVE',
    })
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/v1/doctors/${id}`, getAuthHeaders())
      setActionMessage('Doctor deleted successfully.')
      fetchDoctors()
    } catch (err) {
      setActionMessage('Unable to delete doctor.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Doctor Window</h3>
          <p>Review doctor schedules and patient loads.</p>
        </div>
        <button type="button" className="secondary-button">Assign Shift</button>
        <button type="button" className="secondary-button" onClick={() => onNavigate && onNavigate('prescriptions')}>Prescriptions</button>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input placeholder="User ID" value={form.userId} onChange={(event) => setForm({ ...form, userId: event.target.value })} required />
        <input placeholder="License Number" value={form.licenseNumber} onChange={(event) => setForm({ ...form, licenseNumber: event.target.value })} required />
        <input placeholder="Specialization" value={form.specialization} onChange={(event) => setForm({ ...form, specialization: event.target.value })} required />
        <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} required>
          {DOCTOR_STATUSES.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
        <button type="submit" className="secondary-button">{editingId ? 'Update' : 'Create'}</button>
        {editingId ? <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setForm({ userId: '', licenseNumber: '', specialization: '', status: 'ACTIVE' }) }}>Cancel</button> : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading doctors...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Specialty</th>
                <th>License</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td>{doctor.id}</td>
                  <td>{doctor.user?.firstname} {doctor.user?.lastname}</td>
                  <td>{doctor.specialization}</td>
                  <td>{doctor.licenseNumber}</td>
                  <td>{doctor.status ? <span className={`status-badge ${statusToClass(doctor.status)}`}>{statusLabel(doctor.status)}</span> : '-'}</td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(doctor)}>Edit</button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(doctor.id)}>Delete</button>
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
