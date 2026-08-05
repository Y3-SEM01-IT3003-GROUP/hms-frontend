import { useEffect, useState } from 'react'
import axios from 'axios'
import { PATIENT_STATUSES, statusToClass, statusLabel } from '../constants/statuses'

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

function PatientWindow() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ id: '', userId: '', status: 'ACTIVE' })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchPatients = async () => {
    try {
      const response = await axios.get('/api/v1/patients', getAuthHeaders())
      setPatients(response.data)
    } catch (err) {
      setError('Unable to load patient data from the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      if (editingId) {
        await axios.put(`/api/v1/patients/${editingId}`, { user: { id: Number(form.userId) }, status: form.status }, getAuthHeaders())
        setActionMessage('Patient updated successfully.')
      } else {
        await axios.post('/api/v1/patients', { user: { id: Number(form.userId) }, status: form.status }, getAuthHeaders())
        setActionMessage('Patient created successfully.')
      }

      setForm({ id: '', userId: '', status: 'ACTIVE' })
      setEditingId(null)
      fetchPatients()
    } catch (err) {
      setActionMessage('Unable to save patient.')
    }
  }

  const handleEdit = (patient) => {
    setEditingId(patient.id)
    setForm({ id: patient.id, userId: patient.user?.id || '', status: patient.status || 'ACTIVE' })
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/v1/patients/${id}`, getAuthHeaders())
      setActionMessage('Patient deleted successfully.')
      fetchPatients()
    } catch (err) {
      setActionMessage('Unable to delete patient.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Patient Window</h3>
          <p>Monitor current admissions and patient status.</p>
        </div>
        <button type="button" className="secondary-button">Add Patient</button>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input
          placeholder="User ID"
          value={form.userId}
          onChange={(event) => setForm({ ...form, userId: event.target.value })}
          required
        />
        <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} required>
          {PATIENT_STATUSES.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
        <button type="submit" className="secondary-button">{editingId ? 'Update' : 'Create'}</button>
        {editingId ? <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setForm({ id: '', userId: '', status: 'ACTIVE' }) }}>Cancel</button> : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading patients...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>User</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td>{patient.id}</td>
                  <td>{patient.user?.firstname} {patient.user?.lastname}</td>
                  <td>{patient.user?.username}</td>
                  <td>{patient.status ? <span className={`status-badge ${statusToClass(patient.status)}`}>{statusLabel(patient.status)}</span> : '-'}</td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(patient)}>Edit</button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(patient.id)}>Delete</button>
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
