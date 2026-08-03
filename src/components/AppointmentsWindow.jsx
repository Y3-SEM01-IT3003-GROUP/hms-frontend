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

function AppointmentsWindow() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    patientId: '',
    patientFirstname: '',
    patientLastname: '',
    patientEmail: '',
    doctorId: '',
    doctorFirstname: '',
    doctorLastname: '',
    doctorEmail: '',
    timeSlot: '',
    status: 'BOOKED',
  })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/api/v1/appointments', getAuthHeaders())
      console.log('Fetched appointments:', response.data)
      setAppointments(response.data)
      setError('')
    } catch (err) {
      console.error('Fetch error:', err)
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

    if (!form.patientId || !form.doctorId || !form.timeSlot) {
      setActionMessage('Please fill in all required fields (Patient ID, Doctor ID, Time Slot).')
      return
    }

    try {
      // Convert datetime-local format to ISO 8601 with seconds
      const timeSlotDate = new Date(form.timeSlot)
      if (isNaN(timeSlotDate.getTime())) {
        setActionMessage('Invalid time slot format. Please select a valid date and time.')
        return
      }

      const payload = {
        patient: { id: Number(form.patientId) },
        doctor: { id: Number(form.doctorId) },
        timeSlot: timeSlotDate.toISOString(),
      }

      console.log('Sending payload:', payload)

      if (editingId) {
        const response = await axios.put(`/api/v1/appointments/${editingId}`, payload, getAuthHeaders())
        console.log('Update response:', response.data)
        setActionMessage('Appointment updated successfully.')
      } else {
        const response = await axios.post('/api/v1/appointments', payload, getAuthHeaders())
        console.log('Create response:', response.data)
        setActionMessage('Appointment created successfully.')
      }

      setForm({
        patientId: '',
        patientFirstname: '',
        patientLastname: '',
        patientEmail: '',
        doctorId: '',
        doctorFirstname: '',
        doctorLastname: '',
        doctorEmail: '',
        timeSlot: '',
        status: 'BOOKED',
      })
      setEditingId(null)
      fetchAppointments()
    } catch (err) {
      console.error('Full error:', err)
      console.error('Error response:', err.response)
      
      let errorMsg = 'Unable to save appointment.'
      
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message
      } else if (err.response?.data) {
        errorMsg = typeof err.response.data === 'string' ? err.response.data : JSON.stringify(err.response.data)
      } else if (err.message) {
        errorMsg = err.message
      }
      
      setActionMessage(`Error: ${errorMsg}`)
    }
  }

  const handleEdit = (appointment) => {
    setEditingId(appointment.id)
    setForm({
      patientId: appointment.patient?.id || '',
      patientFirstname: appointment.patient?.firstname || '',
      patientLastname: appointment.patient?.lastname || '',
      patientEmail: appointment.patient?.email || '',
      doctorId: appointment.doctor?.id || '',
      doctorFirstname: appointment.doctor?.firstname || '',
      doctorLastname: appointment.doctor?.lastname || '',
      doctorEmail: appointment.doctor?.email || '',
      timeSlot: appointment.timeSlot || '',
      status: appointment.status || 'BOOKED',
    })
  }

  const handleDelete = async (appointmentId) => {
    try {
      const response = await axios.delete(`/api/v1/appointments/${appointmentId}`, getAuthHeaders())
      console.log('Delete response:', response)
      setActionMessage('Appointment cancelled successfully.')
      fetchAppointments()
    } catch (err) {
      console.error('Delete error:', err)
      let errorMsg = 'Unable to cancel appointment.'
      
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message
      } else if (err.response?.data) {
        errorMsg = typeof err.response.data === 'string' ? err.response.data : JSON.stringify(err.response.data)
      }
      
      setActionMessage(`Error: ${errorMsg}`)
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
        <h4 style={{ gridColumn: '1 / -1', margin: '0 0 10px' }}>Patient Information</h4>
        <input
          type="number"
          placeholder="Patient ID (required)"
          value={form.patientId}
          onChange={(event) => {
            setForm({ ...form, patientId: event.target.value })
            setActionMessage('')
          }}
          required
        />
        <input
          type="text"
          placeholder="Patient First Name"
          value={form.patientFirstname}
          onChange={(event) => setForm({ ...form, patientFirstname: event.target.value })}
        />
        <input
          type="text"
          placeholder="Patient Last Name"
          value={form.patientLastname}
          onChange={(event) => setForm({ ...form, patientLastname: event.target.value })}
        />
        <input
          type="email"
          placeholder="Patient Email"
          value={form.patientEmail}
          onChange={(event) => setForm({ ...form, patientEmail: event.target.value })}
        />

        <h4 style={{ gridColumn: '1 / -1', margin: '10px 0 10px' }}>Doctor Information</h4>
        <input
          type="number"
          placeholder="Doctor ID (required)"
          value={form.doctorId}
          onChange={(event) => {
            setForm({ ...form, doctorId: event.target.value })
            setActionMessage('')
          }}
          required
        />
        <input
          type="text"
          placeholder="Doctor First Name"
          value={form.doctorFirstname}
          onChange={(event) => setForm({ ...form, doctorFirstname: event.target.value })}
        />
        <input
          type="text"
          placeholder="Doctor Last Name"
          value={form.doctorLastname}
          onChange={(event) => setForm({ ...form, doctorLastname: event.target.value })}
        />
        <input
          type="email"
          placeholder="Doctor Email"
          value={form.doctorEmail}
          onChange={(event) => setForm({ ...form, doctorEmail: event.target.value })}
        />

        <h4 style={{ gridColumn: '1 / -1', margin: '10px 0 10px' }}>Appointment Details</h4>
        <input
          type="datetime-local"
          value={form.timeSlot}
          onChange={(event) => {
            setForm({ ...form, timeSlot: event.target.value })
            setActionMessage('')
          }}
          placeholder="Time Slot (required)"
          required
        />

        <select
          value={form.status}
          onChange={(event) => setForm({ ...form, status: event.target.value })}
          required
        >
          <option value="BOOKED">BOOKED</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>

        <button type="submit" className="secondary-button">
          {editingId ? 'Update' : 'Create'}
        </button>
        {editingId ? (
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setEditingId(null)
              setActionMessage('')
              setForm({
                patientId: '',
                patientFirstname: '',
                patientLastname: '',
                patientEmail: '',
                doctorId: '',
                doctorFirstname: '',
                doctorLastname: '',
                doctorEmail: '',
                timeSlot: '',
                status: 'BOOKED',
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
                <th>Patient</th>
                <th>Doctor</th>
                <th>Time Slot</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{appointment.id}</td>
                  <td>
                    {appointment.patient?.firstname} {appointment.patient?.lastname}
                  </td>
                  <td>
                    Dr. {appointment.doctor?.firstname} {appointment.doctor?.lastname}
                  </td>
                  <td>{appointment.timeSlot || '-'}</td>
                  <td>
                    <span
                      className={`status-badge ${appointment.status?.toLowerCase() || 'unknown'}`}
                    >
                      {appointment.status || '-'}
                    </span>
                  </td>
                  <td>
                    <div className="action-cell">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => handleEdit(appointment)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => handleDelete(appointment.id)}
                      >
                        Cancel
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
