import { useEffect, useState } from 'react'
import axios from 'axios'
import { PHARMACIST_STATUSES, statusToClass, statusLabel } from '../constants/statuses'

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
  const [form, setForm] = useState({
    firstname: '',
    lastname: '',
    username: '',
    email: '',
    password: '',
    licenseNumber: '',
    status: 'ACTIVE',
  })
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
        user: editingId
          ? {
              firstname: form.firstname,
              lastname: form.lastname,
              email: form.email,
              ...(form.password ? { password: form.password } : {}),
            }
          : {
              firstname: form.firstname,
              lastname: form.lastname,
              username: form.username,
              email: form.email,
              ...(form.password ? { password: form.password } : {}),
              role: 'PHARMACIST',
            },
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

      setForm({
        firstname: '',
        lastname: '',
        username: '',
        email: '',
        password: '',
        licenseNumber: '',
        status: 'ACTIVE',
      })
      setEditingId(null)
      fetchPharmacists()
    } catch (err) {
      setActionMessage('Unable to save pharmacist.')
    }
  }

  const handleEdit = (pharmacist) => {
    setEditingId(pharmacist.id)
    setForm({
      firstname: pharmacist.user?.firstname || '',
      lastname: pharmacist.user?.lastname || '',
      email: pharmacist.user?.email || '',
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
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input placeholder="First Name" value={form.firstname} onChange={(event) => setForm({ ...form, firstname: event.target.value })} required />
        <input placeholder="Last Name" value={form.lastname} onChange={(event) => setForm({ ...form, lastname: event.target.value })} required />
        <input placeholder="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} required={!editingId} />
        <input type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required={!editingId} />
        <input placeholder="License Number" value={form.licenseNumber} onChange={(event) => setForm({ ...form, licenseNumber: event.target.value })} required />
        <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} required>
          {PHARMACIST_STATUSES.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
        <button type="submit" className="secondary-button">{editingId ? 'Update' : 'Create'}</button>
        {editingId ? <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setForm({ firstname: '', lastname: '', username: '', email: '', password: '', licenseNumber: '', status: 'ACTIVE' }) }}>Cancel</button> : null}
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
                <th>First Name</th>
                <th>Last Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>License Number</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pharmacists.map((pharmacist) => (
                <tr key={pharmacist.id}>
                  <td>{pharmacist.id}</td>
                  <td>{pharmacist.user?.firstname || '-'}</td>
                  <td>{pharmacist.user?.lastname || '-'}</td>
                  <td>{pharmacist.user?.username || '-'}</td>
                  <td>{pharmacist.user?.email || '-'}</td>
                  <td>{pharmacist.licenseNumber || '-'}</td>
                  <td>{pharmacist.status ? <span className={`status-badge ${statusToClass(pharmacist.status)}`}>{statusLabel(pharmacist.status)}</span> : '-'}</td>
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
