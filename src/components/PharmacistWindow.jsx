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

function PharmacistWindow() {
  const [pharmacists, setPharmacists] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ userId: '', licenseNumber: '', status: 'ACTIVE' })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchPharmacists = async () => {
    try {
      const response = await axios.get('/api/v1/pharmacists', getAuthHeaders())
      setPharmacists(response.data)
    } catch (err) {
      setError('Unable to load pharmacist data from the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPharmacists()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        user: { id: Number(form.userId) },
        licenseNumber: form.licenseNumber,
        status: form.status,
      }

      if (editingId) {
        await axios.put(`/api/v1/pharmacists/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Pharmacist updated successfully.')
      } else {
        await axios.post('/api/v1/pharmacists', payload, getAuthHeaders())
        setActionMessage('Pharmacist created successfully.')
      }

      setForm({ userId: '', licenseNumber: '', status: 'ACTIVE' })
      setEditingId(null)
      fetchPharmacists()
    } catch (err) {
      setActionMessage('Unable to save pharmacist.')
    }
  }

  const handleEdit = (pharmacist) => {
    setEditingId(pharmacist.id)
    setForm({
      userId: pharmacist.user?.id || '',
      licenseNumber: pharmacist.licenseNumber || '',
      status: pharmacist.status || 'ACTIVE',
    })
  }

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/v1/pharmacists/${id}`, getAuthHeaders())
      setActionMessage('Pharmacist deleted successfully.')
      fetchPharmacists()
    } catch (err) {
      setActionMessage('Unable to delete pharmacist.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Pharmacist Window</h3>
          <p>Track pharmacy records and fulfillment status.</p>
        </div>
        <button type="button" className="secondary-button">Restock</button>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input placeholder="User ID" value={form.userId} onChange={(event) => setForm({ ...form, userId: event.target.value })} required />
        <input placeholder="License Number" value={form.licenseNumber} onChange={(event) => setForm({ ...form, licenseNumber: event.target.value })} required />
        <input placeholder="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} required />
        <button type="submit" className="secondary-button">{editingId ? 'Update' : 'Create'}</button>
        {editingId ? <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setForm({ userId: '', licenseNumber: '', status: 'ACTIVE' }) }}>Cancel</button> : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading pharmacists...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>License</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pharmacists.map((pharmacist) => (
                <tr key={pharmacist.id}>
                  <td>{pharmacist.id}</td>
                  <td>{pharmacist.user?.firstname} {pharmacist.user?.lastname}</td>
                  <td>{pharmacist.licenseNumber}</td>
                  <td>{pharmacist.status}</td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(pharmacist)}>Edit</button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(pharmacist.id)}>Delete</button>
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

export default PharmacistWindow
