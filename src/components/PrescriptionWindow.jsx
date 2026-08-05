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

function PrescriptionWindow() {
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ patientName: '', doctorName: '', medicinesAndDosage: '', notes: '' })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchPrescriptions = async () => {
    try {
      const response = await axios.get('/api/v1/prescriptions', getAuthHeaders())
      setPrescriptions(response.data)
    } catch (err) {
      setError('Unable to load prescriptions from the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPrescriptions()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        patientName: form.patientName,
        doctorName: form.doctorName,
        medicinesAndDosage: form.medicinesAndDosage,
        notes: form.notes,
      }

      if (editingId) {
        await axios.put(`/api/v1/prescriptions/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Prescription updated successfully.')
      } else {
        await axios.post('/api/v1/prescriptions', payload, getAuthHeaders())
        setActionMessage('Prescription created successfully.')
      }

      setForm({ patientName: '', doctorName: '', medicinesAndDosage: '', notes: '' })
      setEditingId(null)
      fetchPrescriptions()
    } catch (err) {
      setActionMessage('Unable to save prescription.')
    }
  }

  const handleEdit = (prescription) => {
    setEditingId(prescription.id)
    setForm({
      patientName: prescription.patientName || '',
      doctorName: prescription.doctorName || '',
      medicinesAndDosage: prescription.medicinesAndDosage || '',
      notes: prescription.notes || '',
    })
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/v1/prescriptions/${id}`, getAuthHeaders())
      setActionMessage('Prescription deleted successfully.')
      fetchPrescriptions()
    } catch (err) {
      setActionMessage('Unable to delete prescription.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Prescriptions</h3>
          <p>Create and manage patient prescriptions.</p>
        </div>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input placeholder="Patient Name" value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} required />
        <input placeholder="Doctor Name" value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })} required />
        <label className="field">
          <span>Medicines & Dosage</span>
          <textarea value={form.medicinesAndDosage} onChange={(e) => setForm({ ...form, medicinesAndDosage: e.target.value })} required />
        </label>
        <label className="field">
          <span>Notes</span>
          <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </label>

        <button type="submit" className="secondary-button">{editingId ? 'Update' : 'Create'}</button>
        {editingId ? (
          <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setForm({ patientName: '', doctorName: '', medicinesAndDosage: '', notes: '' }) }}>
            Cancel
          </button>
        ) : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading prescriptions...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Medicines & Dosage</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.patientName || '-'}</td>
                  <td>{p.doctorName || '-'}</td>
                  <td><pre style={{whiteSpace: 'pre-wrap', margin: 0}}>{p.medicinesAndDosage || '-'}</pre></td>
                  <td><pre style={{whiteSpace: 'pre-wrap', margin: 0}}>{p.notes || '-'}</pre></td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(p)}>Edit</button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(p.id)}>Delete</button>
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

export default PrescriptionWindow
