import { useEffect, useState } from 'react'
import axios from 'axios'
import { statusToClass, statusLabel } from '../constants/statuses'

const BILL_TYPES = ['APPOINTMENT', 'PHARMACY']
const BILL_STATUSES = ['PENDING', 'PAID'] // VOIDED is set via Delete only
const billingEndpointCandidates = ['/api/v1/bills', '/api/v1/billing', '/api/v1/transactions']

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
        <select
          value={form.type}
          onChange={(event) => setForm({ ...form, type: event.target.value })}
          required
          disabled={!!editingId}
          title={editingId ? 'Bill type cannot be changed after create' : 'Bill type'}
        >
          {BILL_TYPES.map((type) => (
            <option key={type} value={type}>
              {statusLabel(type)}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Reference ID"
          value={form.referenceId}
          onChange={(event) => setForm({ ...form, referenceId: event.target.value })}
          required
          disabled={!!editingId}
        />
        <input
          type="number"
          placeholder="Patient ID"
          value={form.patientId}
          onChange={(event) => setForm({ ...form, patientId: event.target.value })}
          required
          disabled={!!editingId}
        />
        <input
          placeholder="Description"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          required
          disabled={!!editingId}
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Consultation Fee"
          value={form.consultationFee}
          onChange={(event) => setForm({ ...form, consultationFee: event.target.value })}
          required
          disabled={!!editingId}
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Pharmacy Fee"
          value={form.pharmacyFee}
          onChange={(event) => setForm({ ...form, pharmacyFee: event.target.value })}
          required
          disabled={!!editingId}
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Other Fee"
          value={form.otherFee}
          onChange={(event) => setForm({ ...form, otherFee: event.target.value })}
          required
          disabled={!!editingId}
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Total Amount"
          value={form.totalAmount}
          onChange={(event) => setForm({ ...form, totalAmount: event.target.value })}
          required
          disabled={!!editingId}
        />
        {editingId ? (
          <select
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}
            required
          >
            {BILL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>
        ) : (
          <select value="PENDING" disabled title="New bills always start as Pending">
            <option value="PENDING">{statusLabel('PENDING')}</option>
          </select>
        )}
        <button type="submit" className="secondary-button">
          {editingId ? 'Update Status' : 'Create'}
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
                  <td>
                    {invoice.type ? (
                      <span className={`status-badge ${statusToClass(invoice.type)}`}>
                        {statusLabel(invoice.type)}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td>{invoice.referenceId ?? '-'}</td>
                  <td>{invoice.patientId ?? '-'}</td>
                  <td>{invoice.description || '-'}</td>
                  <td>{formatCurrency(invoice.consultationFee)}</td>
                  <td>{formatCurrency(invoice.pharmacyFee)}</td>
                  <td>{formatCurrency(invoice.otherFee)}</td>
                  <td>{formatCurrency(invoice.totalAmount)}</td>
                  <td>
                    {invoice.status ? (
                      <span className={`status-badge ${statusToClass(invoice.status)}`}>
                        {statusLabel(invoice.status)}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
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
