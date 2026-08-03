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

function MedicineWindow() {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    medicineId: '',
    name: '',
    quantity: '',
    mfd: '',
    exp: '',
  })
  const [editingMedicineId, setEditingMedicineId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchMedicines = async () => {
    try {
      const response = await axios.get('/api/v1/medicine', getAuthHeaders())
      setMedicines(response.data)
    } catch (err) {
      setError('Unable to load medicine inventory from the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMedicines()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        ...(form.medicineId ? { medicineId: form.medicineId } : {}),
        name: form.name,
        quantity: Number(form.quantity),
        mfd: form.mfd ? new Date(form.mfd).toISOString() : null,
        exp: form.exp ? new Date(form.exp).toISOString() : null,
      }

      if (editingMedicineId) {
        await axios.put(`/api/v1/medicine/${editingMedicineId}`, payload, getAuthHeaders())
        setActionMessage('Medicine updated successfully.')
      } else {
        await axios.post('/api/v1/medicine', payload, getAuthHeaders())
        setActionMessage('Medicine created successfully.')
      }

      setForm({ medicineId: '', name: '', quantity: '', mfd: '', exp: '' })
      setEditingMedicineId(null)
      fetchMedicines()
    } catch (err) {
      setActionMessage('Unable to save medicine.')
    }
  }

  const handleEdit = (medicine) => {
    setEditingMedicineId(medicine.medicineId)
    setForm({
      medicineId: medicine.medicineId || '',
      name: medicine.name || '',
      quantity: medicine.quantity ?? '',
      mfd: toInputValue(medicine.mfd),
      exp: toInputValue(medicine.exp),
    })
  }

  const handleDelete = async (medicineId) => {
    try {
      await axios.delete(`/api/v1/medicine/${medicineId}`, getAuthHeaders())
      setActionMessage('Medicine deleted successfully.')
      fetchMedicines()
    } catch (err) {
      setActionMessage('Unable to delete medicine.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Medicine Inventory</h3>
          <p>Manage medicine stock, manufacture dates, and expiry dates.</p>
        </div>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <input type="number" placeholder="Quantity" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required />
        <label className="field">
          <span>Manufacture Date</span>
          <input type="datetime-local" value={form.mfd} onChange={(event) => setForm({ ...form, mfd: event.target.value })} required />
        </label>
        <label className="field">
          <span>Expiry Date</span>
          <input type="datetime-local" value={form.exp} onChange={(event) => setForm({ ...form, exp: event.target.value })} required />
        </label>
        <button type="submit" className="secondary-button">{editingMedicineId ? 'Update' : 'Create'}</button>
        {editingMedicineId ? (
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setEditingMedicineId(null)
              setForm({ medicineId: '', name: '', quantity: '', mfd: '', exp: '' })
            }}
          >
            Cancel
          </button>
        ) : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading medicine inventory...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Medicine ID</th>
                <th>Name</th>
                <th>Quantity</th>
                <th>MFD</th>
                <th>EXP</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((medicine) => (
                <tr key={medicine.id}>
                  <td>{medicine.id}</td>
                  <td>{medicine.medicineId || '-'}</td>
                  <td>{medicine.name || '-'}</td>
                  <td>{medicine.quantity ?? '-'}</td>
                  <td>{formatDateValue(medicine.mfd)}</td>
                  <td>{formatDateValue(medicine.exp)}</td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(medicine)}>Edit</button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(medicine.medicineId)}>Delete</button>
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

export default MedicineWindow
