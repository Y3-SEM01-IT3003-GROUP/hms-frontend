import { useEffect, useState } from 'react'
import axios from 'axios'

const billingEndpointCandidates = ['/api/v1/billing', '/api/v1/bills', '/api/v1/transactions']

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

const formatCurrency = (value) => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '-'

  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
  }).format(amount)
}

const toInputValue = (value) => {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toISOString().slice(0, 16)
}

function BillingWindow() {
  const [billingRecords, setBillingRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [apiBasePath, setApiBasePath] = useState('/api/v1/billing')
  const [form, setForm] = useState({
    type: 'APPOINTMENT',
    referenceId: '',
    patientId: '',
    description: '',
    consultationFee: '',
    pharmacyFee: '',
    otherFee: '',
    totalAmount: '',
    status: 'PENDING',
    createdAt: '',
    paidAt: '',
  })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchBilling = async () => {
    let lastError = null

    for (const endpoint of billingEndpointCandidates) {
      try {
        const response = await axios.get(endpoint, getAuthHeaders())
        setBillingRecords(response.data)
        setApiBasePath(endpoint)
        setError('')
        return
      } catch (err) {
        lastError = err
      }
    }

    setError('Unable to load billing records from the backend.')
    console.error(lastError)
  }

  useEffect(() => {
    const loadBilling = async () => {
      setLoading(true)
      await fetchBilling()
      setLoading(false)
    }

    loadBilling()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        type: form.type,
        referenceId: Number(form.referenceId),
        patientId: Number(form.patientId),
        description: form.description,
        consultationFee: Number(form.consultationFee),
        pharmacyFee: Number(form.pharmacyFee),
        otherFee: Number(form.otherFee),
        totalAmount: Number(form.totalAmount),
        status: form.status,
        createdAt: form.createdAt ? new Date(form.createdAt).toISOString() : null,
        paidAt: form.paidAt ? new Date(form.paidAt).toISOString() : null,
      }

      if (editingId) {
        await axios.put(`${apiBasePath}/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Billing record updated successfully.')
      } else {
        await axios.post(apiBasePath, payload, getAuthHeaders())
        setActionMessage('Billing record created successfully.')
      }

      setForm({
        type: 'APPOINTMENT',
        referenceId: '',
        patientId: '',
        description: '',
        consultationFee: '',
        pharmacyFee: '',
        otherFee: '',
        totalAmount: '',
        status: 'PENDING',
        createdAt: '',
        paidAt: '',
      })
      setEditingId(null)
      fetchBilling()
    } catch (err) {
      setActionMessage('Unable to save billing record.')
    }
  }

  const handleEdit = (invoice) => {
    setEditingId(invoice.id)
    setForm({
      type: invoice.type || 'APPOINTMENT',
      referenceId: invoice.referenceId ?? '',
      patientId: invoice.patientId ?? '',
      description: invoice.description || '',
      consultationFee: invoice.consultationFee ?? '',
      pharmacyFee: invoice.pharmacyFee ?? '',
      otherFee: invoice.otherFee ?? '',
      totalAmount: invoice.totalAmount ?? '',
      status: invoice.status || 'PENDING',
      createdAt: toInputValue(invoice.createdAt),
      paidAt: toInputValue(invoice.paidAt),
    })
  }

  const handleDelete = async (billingId) => {
    try {
      await axios.delete(`${apiBasePath}/${billingId}`, getAuthHeaders())
      setActionMessage('Billing record deleted successfully.')
      fetchBilling()
    } catch (err) {
      setActionMessage('Unable to delete billing record.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Billing & Invoice</h3>
          <p>Create, review, and manage invoices and payment status.</p>
        </div>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input
          placeholder="Type"
          value={form.type}
          onChange={(event) => setForm({ ...form, type: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Reference ID"
          value={form.referenceId}
          onChange={(event) => setForm({ ...form, referenceId: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Patient ID"
          value={form.patientId}
          onChange={(event) => setForm({ ...form, patientId: event.target.value })}
          required
        />
        <input
          placeholder="Description"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Consultation Fee"
          value={form.consultationFee}
          onChange={(event) => setForm({ ...form, consultationFee: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Pharmacy Fee"
          value={form.pharmacyFee}
          onChange={(event) => setForm({ ...form, pharmacyFee: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Other Fee"
          value={form.otherFee}
          onChange={(event) => setForm({ ...form, otherFee: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Total Amount"
          value={form.totalAmount}
          onChange={(event) => setForm({ ...form, totalAmount: event.target.value })}
          required
        />
        <input
          placeholder="Status"
          value={form.status}
          onChange={(event) => setForm({ ...form, status: event.target.value })}
          required
        />
        <label className="field">
          <span>Created At</span>
          <input
            type="datetime-local"
            value={form.createdAt}
            onChange={(event) => setForm({ ...form, createdAt: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Paid At</span>
          <input
            type="datetime-local"
            value={form.paidAt}
            onChange={(event) => setForm({ ...form, paidAt: event.target.value })}
          />
        </label>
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
                type: 'APPOINTMENT',
                referenceId: '',
                patientId: '',
                description: '',
                consultationFee: '',
                pharmacyFee: '',
                otherFee: '',
                totalAmount: '',
                status: 'PENDING',
                createdAt: '',
                paidAt: '',
              })
            }}
          >
            Cancel
          </button>
        ) : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading billing records...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Type</th>
                <th>Reference ID</th>
                <th>Patient ID</th>
                <th>Description</th>
                <th>Consultation</th>
                <th>Pharmacy</th>
                <th>Other</th>
                <th>Total</th>
                <th>Status</th>
                <th>Created</th>
                <th>Paid</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {billingRecords.map((invoice) => (
                <tr key={invoice.id}>
                  <td>{invoice.id}</td>
                  <td>{invoice.type || '-'}</td>
                  <td>{invoice.referenceId ?? '-'}</td>
                  <td>{invoice.patientId ?? '-'}</td>
                  <td>{invoice.description || '-'}</td>
                  <td>{formatCurrency(invoice.consultationFee)}</td>
                  <td>{formatCurrency(invoice.pharmacyFee)}</td>
                  <td>{formatCurrency(invoice.otherFee)}</td>
                  <td>{formatCurrency(invoice.totalAmount)}</td>
                  <td>{invoice.status || '-'}</td>
                  <td>{formatDateValue(invoice.createdAt)}</td>
                  <td>{formatDateValue(invoice.paidAt)}</td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(invoice)}>
                        Edit
                      </button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(invoice.id)}>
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

export default BillingWindow
