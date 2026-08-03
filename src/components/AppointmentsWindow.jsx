import { useEffect, useState } from 'react'
import axios from 'axios'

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

const formatDateValue = (value) => {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString()
}

const toInputValue = (value) => {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toISOString().slice(0, 16)
}

function AppointmentsWindow() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    appointmentId: '',
    patientId: '',
    doctorId: '',
    appointmentDate: '',
    status: 'SCHEDULED',
  })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/v1/appointments', getAuthHeaders())
      setAppointments(response.data)
    } catch (err) {
      setError('Unable to load appointments from the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        ...(form.appointmentId ? { appointmentId: form.appointmentId } : {}),
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId),
        appointmentDate: form.appointmentDate ? new Date(form.appointmentDate).toISOString() : null,
        status: form.status,
      }

      if (editingId) {
        await axios.put(`/api/v1/appointments/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Appointment updated successfully.')
      } else {
        await axios.post('/api/v1/appointments', payload, getAuthHeaders())
        setActionMessage('Appointment created successfully.')
      }

      setForm({
        appointmentId: '',
        patientId: '',
        doctorId: '',
        appointmentDate: '',
        status: 'SCHEDULED',
      })
      setEditingId(null)
      fetchAppointments()
    } catch (err) {
      setActionMessage('Unable to save appointment.')
    }
  }

  const handleEdit = (appointment) => {
    setEditingId(appointment.id)
    setForm({
      appointmentId: appointment.appointmentId || '',
      patientId: appointment.patientId ?? '',
      doctorId: appointment.doctorId ?? '',
      appointmentDate: toInputValue(appointment.appointmentDate),
      status: appointment.status || 'SCHEDULED',
    })
  }

  const handleDelete = async (appointmentId) => {
    try {
      await axios.delete(`/api/v1/appointments/${appointmentId}`, getAuthHeaders())
      setActionMessage('Appointment deleted successfully.')
      fetchAppointments()
    } catch (err) {
      setActionMessage('Unable to delete appointment.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Appointment Window</h3>
          <p>Schedule and manage patient appointments with doctors.</p>
        </div>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input
          placeholder="Appointment ID"
          value={form.appointmentId}
          onChange={(event) => setForm({ ...form, appointmentId: event.target.value })}
        />
        <input
          type="number"
          placeholder="Patient ID"
          value={form.patientId}
          onChange={(event) => setForm({ ...form, patientId: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Doctor ID"
          value={form.doctorId}
          onChange={(event) => setForm({ ...form, doctorId: event.target.value })}
          required
        />
        <label className="field">
          <span>Appointment Date</span>
          <input
            type="datetime-local"
            value={form.appointmentDate}
            onChange={(event) => setForm({ ...form, appointmentDate: event.target.value })}
            required
          />
        </label>
        <input
          placeholder="Status"
          value={form.status}
          onChange={(event) => setForm({ ...form, status: event.target.value })}
          required
        />
        <button type="submit" className="secondary-button">
          {editingId ? 'Update' : 'Create'}
        </button>
        {editingId ? (
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setEditingId(null)
              setForm({
                appointmentId: '',
                patientId: '',
                doctorId: '',
                appointmentDate: '',
                status: 'SCHEDULED',
              })
            }}
          >
            Cancel
          </button>
        ) : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading appointments...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Appointment ID</th>
                <th>Patient ID</th>
                <th>Doctor ID</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{appointment.id}</td>
                  <td>{appointment.appointmentId || '-'}</td>
                  <td>{appointment.patientId ?? '-'}</td>
                  <td>{appointment.doctorId ?? '-'}</td>
                  <td>{formatDateValue(appointment.appointmentDate)}</td>
                  <td>{appointment.status || '-'}</td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(appointment)}>
                        Edit
                      </button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(appointment.id)}>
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

export default AppointmentsWindow
